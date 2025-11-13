use crate::core::{PlatformRecorder, ScreenRecorderTrait};
use crate::models::recording::RecordingResult;
use anyhow::Result;
use std::path::PathBuf;

pub struct ScreenRecorder {
    inner: PlatformRecorder,
}

impl ScreenRecorder {
    pub fn new(output_dir: PathBuf) -> Self {
        Self {
            inner: PlatformRecorder::new(output_dir),
        }
    }

    pub fn set_output_path(&mut self, path: PathBuf) {
        self.inner.set_output_path(path);
    }

    pub fn start(&mut self) -> Result<()> {
        self.inner.start()
    }

    pub fn start_with_settings(&mut self, frame_rate: u32, quality: &str) -> Result<()> {
        self.inner.start_with_settings(frame_rate, quality)
    }

    pub fn start_with_settings_and_display(&mut self, frame_rate: u32, quality: &str, display_id: Option<String>) -> Result<()> {
        self.inner.start_with_settings_and_display(frame_rate, quality, display_id)
    }

    pub fn stop(&mut self) -> Result<RecordingResult> {
        self.inner.stop()
    }

    pub fn is_recording(&self) -> bool {
        self.inner.is_recording()
    }
}
