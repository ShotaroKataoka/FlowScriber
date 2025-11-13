use serde::{Deserialize, Serialize};
use std::fmt;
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

impl fmt::Display for SessionId {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.0)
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
    pub display_id: Option<String>,
    
    // 録画ディスプレイ情報
    #[serde(default)]
    pub recording_display_id: Option<String>,
    
    #[serde(default)]
    pub recording_display_width: Option<u32>,
    
    #[serde(default)]
    pub recording_display_height: Option<u32>,
}
