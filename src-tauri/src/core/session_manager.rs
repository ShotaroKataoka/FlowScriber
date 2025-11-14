use crate::core::{click_detector::ClickDetector, recorder::ScreenRecorder};
use crate::models::session::{SessionId, SessionResult};
use crate::models::edit::SessionEdits;
use anyhow::Result;
use std::path::PathBuf;
use std::sync::Arc;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::AppHandle;

pub struct SessionManager {
    recorder: ScreenRecorder,
    click_detector: Arc<ClickDetector>,
    current_session: Option<SessionId>,
    base_dir: PathBuf,
    recording_start_time: Option<f64>,
}

impl SessionManager {
    pub fn new(base_dir: PathBuf, _app_handle: AppHandle, click_detector: Arc<ClickDetector>) -> Self {
        Self {
            recorder: ScreenRecorder::new(base_dir.clone()),
            click_detector,
            current_session: None,
            base_dir,
            recording_start_time: None,
        }
    }

    pub fn start(&mut self) -> Result<SessionId> {
        self.start_with_settings(60, "high", None)
    }

    pub fn start_with_settings(&mut self, frame_rate: u32, quality: &str, display_id: Option<String>) -> Result<SessionId> {
        if self.current_session.is_some() {
            return Err(anyhow::anyhow!("Session already started"));
        }

        let session_id = SessionId::new();

        // Create session directory
        let session_path = self.base_dir.join(&session_id.0);
        std::fs::create_dir_all(&session_path)?;

        // Create flowscriber subdirectory for internal files
        let flowscriber_dir = session_path.join("flowscriber");
        std::fs::create_dir_all(&flowscriber_dir)?;

        // 録画開始時刻を記録
        let start_time = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_secs_f64();
        self.recording_start_time = Some(start_time);

        // Set recorder output path to session directory
        self.recorder.set_output_path(session_path.clone());

        // Start recording with settings and display_id
        let recording_display_id = display_id.clone().unwrap_or_else(|| "1".to_string());
        self.recorder.start_with_settings_and_display(frame_rate, quality, display_id)?;

        // Start click recording with display_id
        self.click_detector.start_recording(start_time, recording_display_id);

        // TODO: Start audio recording (tauri-plugin)

        self.current_session = Some(session_id.clone());
        Ok(session_id)
    }

    pub fn stop(&mut self) -> Result<SessionResult> {
        let session_id = self
            .current_session
            .take()
            .ok_or_else(|| anyhow::anyhow!("No active session"))?;

        // Stop recording
        let recording_result = self.recorder.stop()?;

        // Stop click recording
        let mut clicks = self.click_detector.stop_recording()?;

        // TODO: Stop audio recording

        // Video is already in session directory as recording.mp4
        let session_path = self.base_dir.join(&session_id.0);
        let video_path = session_path.join("recording.mp4");

        // Filter clicks by video duration
        let video_duration_sec = recording_result.duration_ms as f64 / 1000.0;
        clicks.retain(|click| click.relative_time <= video_duration_sec);

        // ✅ Adjust click timestamps using frame_timestamps.json
        let flowscriber_dir = session_path.join("flowscriber");
        let frame_timestamps_path = flowscriber_dir.join("frame_timestamps.json");
        
        if frame_timestamps_path.exists() {
            match self.adjust_click_timestamps(&mut clicks, &frame_timestamps_path) {
                Ok(offset) => {
                    println!("Adjusted click timestamps by offset: {}s", offset);
                }
                Err(e) => {
                    eprintln!("Warning: Failed to adjust click timestamps: {}", e);
                }
            }
        } else {
            eprintln!("Warning: frame_timestamps.json not found, skipping timestamp adjustment");
        }

        // Save clicks to flowscriber subdirectory
        let clicks_path = flowscriber_dir.join("clicks.json");
        let json = serde_json::to_string_pretty(&clicks)?;
        std::fs::write(&clicks_path, json)?;

        // Save session info
        let session_info = serde_json::json!({
            "session_id": session_id.0,
            "recording_display_id": recording_result.display_id,
            "recording_display_width": recording_result.display_width,
            "recording_display_height": recording_result.display_height,
        });
        let session_json_path = flowscriber_dir.join("session.json");
        let session_json = serde_json::to_string_pretty(&session_info)?;
        std::fs::write(&session_json_path, session_json)?;

        // Reset start time
        self.recording_start_time = None;

        Ok(SessionResult {
            session_id,
            video_path,
            clicks_path,
            audio_path: None, // TODO
            click_count: clicks.len(),
            display_id: recording_result.display_id.clone(),
            recording_display_id: recording_result.display_id,
            recording_display_width: recording_result.display_width,
            recording_display_height: recording_result.display_height,
        })
    }

    pub fn is_active(&self) -> bool {
        self.current_session.is_some()
    }

    pub fn get_session_id(&self) -> Option<SessionId> {
        self.current_session.clone()
    }

    pub fn get_click_count(&self) -> usize {
        self.click_detector.get_click_count()
    }

    /// edits.jsonを保存
    pub fn save_edits(&self, session_id: &SessionId, edits: &SessionEdits) -> Result<()> {
        let session_dir = self.base_dir.join(&session_id.0);
        let flowscriber_dir = session_dir.join("flowscriber");
        std::fs::create_dir_all(&flowscriber_dir)?;
        
        let edits_path = flowscriber_dir.join("edits.json");
        let json = serde_json::to_string_pretty(edits)?;
        std::fs::write(&edits_path, json)?;
        
        Ok(())
    }

    /// edits.jsonを読み込み
    pub fn load_edits(&self, session_id: &SessionId) -> Result<Option<SessionEdits>> {
        let session_dir = self.base_dir.join(&session_id.0);
        let edits_path = session_dir.join("flowscriber").join("edits.json");
        
        if !edits_path.exists() {
            return Ok(None);
        }
        
        let json = std::fs::read_to_string(&edits_path)?;
        let edits: SessionEdits = serde_json::from_str(&json)?;
        
        Ok(Some(edits))
    }

    /// クリックタイムスタンプを補正
    fn adjust_click_timestamps(
        &self,
        clicks: &mut [crate::models::click::ClickEvent],
        frame_timestamps_path: &PathBuf
    ) -> Result<f64> {
        use anyhow::Context;
        
        // frame_timestamps.jsonを読み込み
        let json = std::fs::read_to_string(frame_timestamps_path)
            .context("Failed to read frame_timestamps.json")?;
        
        let frame_timestamps: Vec<f64> = serde_json::from_str(&json)
            .context("Failed to parse frame_timestamps.json")?;
        
        if frame_timestamps.is_empty() {
            anyhow::bail!("frame_timestamps.json is empty");
        }
        
        // 最初のフレーム時刻 = 録画開始遅延
        let offset = frame_timestamps[0];
        
        // 異常値チェック
        if offset < 0.0 || offset > 1.0 {
            eprintln!("Warning: Unusual recording start delay: {}s", offset);
        }
        
        // 全クリックのrelative_timeを補正
        for click in clicks.iter_mut() {
            click.relative_time -= offset;
            
            // 負の値にならないようにクランプ
            if click.relative_time < 0.0 {
                eprintln!("Warning: Click timestamp became negative after adjustment, clamping to 0.0");
                click.relative_time = 0.0;
            }
        }
        
        Ok(offset)
    }
}
