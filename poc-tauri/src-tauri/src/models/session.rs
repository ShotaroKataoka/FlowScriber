use serde::{Deserialize, Serialize};
use std::path::PathBuf;

/// セッションID
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(transparent)]
pub struct SessionId(pub String);

impl SessionId {
    pub fn new() -> Self {
        let timestamp = chrono::Local::now().format("%Y%m%d_%H%M%S");
        Self(format!("session_{}", timestamp))
    }
}

/// セッション結果
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SessionResult {
    pub session_id: SessionId,
    pub video_path: PathBuf,
    pub clicks_path: PathBuf,
    pub audio_path: Option<PathBuf>,
    pub click_count: usize,
}
