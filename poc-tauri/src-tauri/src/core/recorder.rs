use crate::core::{PlatformRecorder, ScreenRecorderTrait};
use crate::models::recording::{RecordingState, RecordingResult};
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

    pub fn stop(&mut self) -> Result<RecordingResult> {
        self.inner.stop()
    }

    pub fn is_recording(&self) -> bool {
        self.inner.is_recording()
    }
}
