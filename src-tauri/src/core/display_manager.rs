use serde::{Deserialize, Serialize};
use thiserror::Error;

#[cfg(target_os = "macos")]
use objc::class;

#[derive(Error, Debug)]
pub enum DisplayError {
    #[error("Failed to get displays: {0}")]
    GetDisplaysFailed(String),
    
    #[error("Failed to capture preview: {0}")]
    CapturePreviewFailed(String),
    
    #[error("Display not found: {0}")]
    DisplayNotFound(String),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Display {
    pub id: String,
    pub name: String,
    pub width: u32,
    pub height: u32,
    pub is_main: bool,
}

pub struct DisplayManager;

impl DisplayManager {
    pub fn new() -> Self {
        Self
    }
    
    /// Get all available displays
    pub fn list_displays() -> Result<Vec<Display>, DisplayError> {
        #[cfg(target_os = "macos")]
        {
            Self::list_displays_macos()
        }
        
        #[cfg(not(target_os = "macos"))]
        {
            Err(DisplayError::GetDisplaysFailed(
                "Display detection is only supported on macOS".to_string()
            ))
        }
    }
    
    #[cfg(target_os = "macos")]
    fn list_displays_macos() -> Result<Vec<Display>, DisplayError> {
        // Use Swift to get displays from ScreenCaptureKit for consistency
        use std::process::Command;
        
        // Create a temporary Swift script to get display info
        let script = r#"
import ScreenCaptureKit
import Foundation

@available(macOS 12.3, *)
func getDisplays() async throws {
    let content = try await SCShareableContent.current
    let displays = content.displays.map { display in
        [
            "id": String(display.displayID),
            "width": String(display.width),
            "height": String(display.height)
        ]
    }
    let jsonData = try JSONSerialization.data(withJSONObject: displays)
    print(String(data: jsonData, encoding: .utf8)!)
}

if #available(macOS 12.3, *) {
    Task {
        try await getDisplays()
        exit(0)
    }
    RunLoop.main.run()
}
"#;
        
        let temp_path = "/tmp/flowscriber_get_displays.swift";
        std::fs::write(temp_path, script)
            .map_err(|e| DisplayError::GetDisplaysFailed(e.to_string()))?;
        
        let output = Command::new("swift")
            .arg(temp_path)
            .output()
            .map_err(|e| DisplayError::GetDisplaysFailed(e.to_string()))?;
        
        if !output.status.success() {
            return Err(DisplayError::GetDisplaysFailed(
                String::from_utf8_lossy(&output.stderr).to_string()
            ));
        }
        
        let json_str = String::from_utf8_lossy(&output.stdout);
        let displays_json: Vec<serde_json::Value> = serde_json::from_str(&json_str)
            .map_err(|e| DisplayError::GetDisplaysFailed(e.to_string()))?;
        
        let mut displays = Vec::new();
        for (i, display_json) in displays_json.iter().enumerate() {
            let id = display_json["id"].as_str().unwrap_or("0").to_string();
            let width = display_json["width"].as_str().unwrap_or("1920").parse().unwrap_or(1920);
            let height = display_json["height"].as_str().unwrap_or("1080").parse().unwrap_or(1080);
            let is_main = i == 0; // First display is typically main
            
            displays.push(Display {
                id,
                name: if is_main {
                    format!("Display {} (Main)", i + 1)
                } else {
                    format!("Display {}", i + 1)
                },
                width,
                height,
                is_main,
            });
        }
        
        std::fs::remove_file(temp_path).ok();
        
        Ok(displays)
    }
    
    /// Capture display preview (low-res screenshot)
    pub fn capture_display_preview(&self, display_id: &str) -> Result<Vec<u8>, DisplayError> {
        #[cfg(target_os = "macos")]
        {
            self.capture_display_preview_macos(display_id)
        }
        
        #[cfg(not(target_os = "macos"))]
        {
            Err(DisplayError::CapturePreviewFailed(
                "Display preview is only supported on macOS".to_string()
            ))
        }
    }
    
    #[cfg(target_os = "macos")]
    fn capture_display_preview_macos(&self, display_id: &str) -> Result<Vec<u8>, DisplayError> {
        // Parse display ID (now just a number string)
        let display_num = display_id
            .parse::<u32>()
            .map_err(|_| DisplayError::DisplayNotFound(display_id.to_string()))?;
        
        use std::process::Command;
        
        // Use screencapture command to capture display
        let temp_path = format!("/tmp/flowscriber_preview_{}.png", display_num);
        
        let output = Command::new("screencapture")
            .arg("-D")
            .arg(display_num.to_string())
            .arg("-x") // No sound
            .arg(&temp_path)
            .output()
            .map_err(|e| DisplayError::CapturePreviewFailed(e.to_string()))?;
        
        if !output.status.success() {
            return Err(DisplayError::CapturePreviewFailed(
                String::from_utf8_lossy(&output.stderr).to_string()
            ));
        }
        
        // Read and resize image
        let img = image::open(&temp_path)
            .map_err(|e| DisplayError::CapturePreviewFailed(e.to_string()))?;
        
        // Resize to 160x90 (16:9)
        let resized = img.resize(160, 90, image::imageops::FilterType::Lanczos3);
        
        // Encode to PNG
        let mut buffer = Vec::new();
        resized
            .write_to(&mut std::io::Cursor::new(&mut buffer), image::ImageFormat::Png)
            .map_err(|e| DisplayError::CapturePreviewFailed(e.to_string()))?;
        
        // Cleanup temp file
        let _ = std::fs::remove_file(&temp_path);
        
        Ok(buffer)
    }
}
