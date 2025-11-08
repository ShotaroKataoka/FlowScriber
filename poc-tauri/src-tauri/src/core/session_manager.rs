use crate::core::{click_detector::ClickDetector, recorder::ScreenRecorder};
use crate::models::session::{SessionId, SessionResult};
use anyhow::Result;
use std::path::PathBuf;

pub struct SessionManager {
    recorder: ScreenRecorder,
    click_detector: ClickDetector,
    current_session: Option<SessionId>,
    base_dir: PathBuf,
}

impl SessionManager {
    pub fn new(base_dir: PathBuf) -> Self {
        Self {
            recorder: ScreenRecorder::new(base_dir.clone()),
            click_detector: ClickDetector::new(),
            current_session: None,
            base_dir,
        }
    }

    pub fn start(&mut self) -> Result<SessionId> {
        if self.current_session.is_some() {
            return Err(anyhow::anyhow!("Session already started"));
        }

        let session_id = SessionId::new();

        // Create session directory
        let session_path = self.base_dir.join(&session_id.0);
        std::fs::create_dir_all(&session_path)?;

        // Start recording
        self.recorder.start()?;

        // Start click detection
        self.click_detector.start()?;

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

        // Stop click detection
        let clicks = self.click_detector.stop()?;

        // TODO: Stop audio recording

        // Save clicks to session directory
        let session_path = self.base_dir.join(&session_id.0);
        let clicks_path = session_path.join("clicks.json");
        let json = serde_json::to_string_pretty(&clicks)?;
        std::fs::write(&clicks_path, json)?;

        // Move video to session directory
        let video_path = session_path.join("video.mp4");
        std::fs::rename(&recording_result.file_path, &video_path)?;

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
}
