use serde::{Deserialize, Serialize};
use std::path::PathBuf;

/// フレーム情報
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FrameInfo {
    pub frame_number: usize,
    pub timestamp: f64,        // 動画内のタイムスタンプ（秒）
    pub thumbnail_path: PathBuf,
}

/// セッションフレーム結果
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SessionFramesResult {
    pub video_path: PathBuf,
    pub frames: Vec<FrameInfo>,
}
