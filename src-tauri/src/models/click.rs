use serde::{Deserialize, Serialize};

/// クリックイベント
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClickEvent {
    pub timestamp: u64,      // Unix timestamp (ミリ秒)
    pub relative_time: f64,  // 録画開始からの相対時刻（秒）
    pub x: f64,              // クリックしたディスプレイ内のx座標
    pub y: f64,              // クリックしたディスプレイ内のy座標
    
    // マルチディスプレイ対応
    #[serde(default = "default_display_id")]
    pub display_id: String,
    
    #[serde(default = "default_display_width")]
    pub display_width: u32,
    
    #[serde(default = "default_display_height")]
    pub display_height: u32,
}

fn default_display_id() -> String {
    "1".to_string()
}

fn default_display_width() -> u32 {
    1920
}

fn default_display_height() -> u32 {
    1080
}

impl ClickEvent {
    pub fn new(timestamp: u64, relative_time: f64, x: f64, y: f64) -> Self {
        Self {
            timestamp,
            relative_time,
            x,
            y,
            display_id: default_display_id(),
            display_width: default_display_width(),
            display_height: default_display_height(),
        }
    }
    
    pub fn new_with_display(
        timestamp: u64,
        relative_time: f64,
        x: f64,
        y: f64,
        display_id: String,
        display_width: u32,
        display_height: u32,
    ) -> Self {
        Self {
            timestamp,
            relative_time,
            x,
            y,
            display_id,
            display_width,
            display_height,
        }
    }
}
