use crate::models::recording::{RecordingResult};
use anyhow::Result;
use std::path::PathBuf;

pub trait ScreenRecorder {
    fn new(output_dir: PathBuf) -> Self;
    fn set_output_path(&mut self, path: PathBuf);
    fn start(&mut self) -> Result<()>;
    fn start_with_settings(&mut self, frame_rate: u32, quality: &str) -> Result<()>;
    fn start_with_settings_and_display(&mut self, frame_rate: u32, quality: &str, display_id: Option<String>) -> Result<()>;
    fn stop(&mut self) -> Result<RecordingResult>;
    fn is_recording(&self) -> bool;
}
