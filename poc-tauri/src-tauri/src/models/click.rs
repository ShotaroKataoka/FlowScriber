use serde::{Deserialize, Serialize};

/// クリックイベント
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClickEvent {
    pub timestamp: u64, // ミリ秒
    pub x: f64,
    pub y: f64,
}

impl ClickEvent {
    pub fn new(timestamp: u64, x: f64, y: f64) -> Self {
        Self { timestamp, x, y }
    }
}
