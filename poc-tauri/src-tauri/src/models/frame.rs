use serde::{Deserialize, Serialize};

/// フレーム情報
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FrameInfo {
    pub frame_number: usize,
    pub timestamp: f64,        // 動画内のタイムスタンプ（秒）
    pub thumbnail_base64: String,  // Base64エンコードされたサムネイル
}
