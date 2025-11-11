use crate::models::recording::{RecordingResult};
use anyhow::Result;
use std::path::PathBuf;

pub trait ScreenRecorder {
    fn new(output_dir: PathBuf) -> Self;
    fn set_output_path(&mut self, path: PathBuf);
    fn start(&mut self) -> Result<()>;
    fn stop(&mut self) -> Result<RecordingResult>;
    fn is_recording(&self) -> bool;
}
