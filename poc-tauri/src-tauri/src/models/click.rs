use serde::{Deserialize, Serialize};

/// クリックイベント
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClickEvent {
    pub timestamp: u64,      // Unix timestamp (ミリ秒)
    pub relative_time: f64,  // 録画開始からの相対時刻（秒）
    pub x: f64,
    pub y: f64,
}

impl ClickEvent {
    pub fn new(timestamp: u64, relative_time: f64, x: f64, y: f64) -> Self {
        Self {
            timestamp,
            relative_time,
            x,
            y,
        }
    }
}
