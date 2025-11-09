use serde::{Deserialize, Serialize};

/// フレーム編集情報
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FrameEdit {
    pub frame_id: String,
    pub original_timestamp: Option<f64>,  // None = manual addition
    pub adjusted_timestamp: f64,
    pub deleted: bool,
}

/// セッション編集情報
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SessionEdits {
    pub frames: Vec<FrameEdit>,
}

impl SessionEdits {
    pub fn new() -> Self {
        Self { frames: Vec::new() }
    }
}
