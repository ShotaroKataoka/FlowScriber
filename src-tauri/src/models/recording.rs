use serde::{Serialize, Deserialize};
use std::path::PathBuf;

/// 録画状態
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum RecordingState {
    Idle,
    Recording { start_time: u64 },
}

/// 録画結果
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecordingResult {
    pub file_path: PathBuf,
    pub duration_ms: u64,
    pub display_id: Option<String>,
    pub display_width: Option<u32>,
    pub display_height: Option<u32>,
}
