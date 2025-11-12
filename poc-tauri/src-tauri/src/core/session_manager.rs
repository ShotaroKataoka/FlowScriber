use crate::core::{click_detector::ClickDetector, recorder::ScreenRecorder};
use crate::models::session::{SessionId, SessionResult};
use crate::models::edit::SessionEdits;
use anyhow::Result;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::AppHandle;

/// Get video duration in seconds using ffprobe
fn get_video_duration(video_path: &Path) -> Result<f64> {
    let output = Command::new("ffprobe")
        .args([
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            video_path.to_str().unwrap(),
        ])
        .output()?;

    let duration_str = String::from_utf8(output.stdout)?;
    let duration = duration_str.trim().parse::<f64>()?;
    Ok(duration)
}

pub struct SessionManager {
    recorder: ScreenRecorder,
    click_detector: ClickDetector,
    current_session: Option<SessionId>,
    base_dir: PathBuf,
    recording_start_time: Option<f64>,
}

impl SessionManager {
    pub fn new(base_dir: PathBuf, app_handle: AppHandle) -> Self {
        let mut click_detector = ClickDetector::new();
        click_detector.set_app_handle(app_handle);
        
        // Start global mouse hook once
        let _ = click_detector.start_global_hook();
        
        Self {
            recorder: ScreenRecorder::new(base_dir.clone()),
            click_detector,
            current_session: None,
            base_dir,
            recording_start_time: None,
        }
    }

    pub fn start(&mut self) -> Result<SessionId> {
        self.start_with_settings(60, "high")
    }

    pub fn start_with_settings(&mut self, frame_rate: u32, quality: &str) -> Result<SessionId> {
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

        // Start recording with settings
        self.recorder.start_with_settings(frame_rate, quality)?;

        // Start click recording
        self.click_detector.start_recording(start_time);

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
        let _recording_result = self.recorder.stop()?;

        // Stop click recording
        let mut clicks = self.click_detector.stop_recording()?;

        // TODO: Stop audio recording

        // Video is already in session directory as recording.mp4
        let session_path = self.base_dir.join(&session_id.0);
        let video_path = session_path.join("recording.mp4");

        // Get video duration and filter clicks
        if let Ok(duration) = get_video_duration(&video_path) {
            clicks.retain(|click| click.relative_time <= duration);
        }

        // Save clicks to flowscriber subdirectory
        let flowscriber_dir = session_path.join("flowscriber");
        let clicks_path = flowscriber_dir.join("clicks.json");
        let json = serde_json::to_string_pretty(&clicks)?;
        std::fs::write(&clicks_path, json)?;

        // Reset start time
        self.recording_start_time = None;

        Ok(SessionResult {
            session_id,
            video_path,
            clicks_path,
            audio_path: None, // TODO
            click_count: clicks.len(),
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

    /// セッションディレクトリを取得
    fn get_session_dir(session_id: &SessionId) -> PathBuf {
        let home_dir = dirs::home_dir().expect("Failed to get home directory");
        home_dir
            .join("Movies")
            .join("FlowScriber")
            .join(&session_id.0)
    }

    /// edits.jsonを保存
    pub fn save_edits(&self, session_id: &SessionId, edits: &SessionEdits) -> Result<()> {
        let session_dir = Self::get_session_dir(session_id);
        let flowscriber_dir = session_dir.join("flowscriber");
        std::fs::create_dir_all(&flowscriber_dir)?;
        
        let edits_path = flowscriber_dir.join("edits.json");
        let json = serde_json::to_string_pretty(edits)?;
        std::fs::write(&edits_path, json)?;
        
        Ok(())
    }

    /// edits.jsonを読み込み
    pub fn load_edits(&self, session_id: &SessionId) -> Result<Option<SessionEdits>> {
        let session_dir = Self::get_session_dir(session_id);
        let edits_path = session_dir.join("flowscriber").join("edits.json");
        
        if !edits_path.exists() {
            return Ok(None);
        }
        
        let json = std::fs::read_to_string(&edits_path)?;
        let edits: SessionEdits = serde_json::from_str(&json)?;
        
        Ok(Some(edits))
    }
}
