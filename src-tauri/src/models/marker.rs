use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum MarkerShape {
    Circle,
    Rectangle,
    RoundedRectangle,
}

impl MarkerShape {
    pub fn to_pptx_shape(&self) -> &'static str {
        match self {
            MarkerShape::Circle => "ellipse",
            MarkerShape::Rectangle => "rect",
            MarkerShape::RoundedRectangle => "roundRect",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MarkerSettings {
    pub enabled: bool,
    pub shape: MarkerShape,
    pub color: String, // Hex color (e.g., "#FF3B30")
    pub line_width: i32, // 1-5
    pub size: i32, // 50-150
}

impl Default for MarkerSettings {
    fn default() -> Self {
        Self {
            enabled: true,
            shape: MarkerShape::Circle,
            color: "#FF3B30".to_string(),
            line_width: 3,
            size: 80,
        }
    }
}
