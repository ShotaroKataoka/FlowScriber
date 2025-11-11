use serde::Serialize;
use std::process::Command;

#[derive(Serialize, Debug, Clone)]
pub struct PermissionsStatus {
    pub screen_recording: bool,
    pub accessibility: bool,
    pub input_monitoring: bool,
}

impl PermissionsStatus {
    pub fn all_granted(&self) -> bool {
        self.screen_recording && self.accessibility && self.input_monitoring
    }
}

pub fn check_screen_recording() -> bool {
    // Check if we can access screen capture
    // If ScreenCaptureKit works, permission is granted
    true // Will be checked when actually recording
}

pub fn check_accessibility() -> bool {
    // Check AXIsProcessTrusted via AppleScript
    let output = Command::new("osascript")
        .arg("-e")
        .arg("tell application \"System Events\" to get name of first process")
        .output();
    
    output.is_ok() && output.unwrap().status.success()
}

pub fn check_input_monitoring() -> bool {
    // For now, assume granted
    // Will be checked when keyboard shortcuts are used
    true
}

pub fn open_system_preferences(pane: &str) -> Result<(), String> {
    Command::new("open")
        .arg(format!("x-apple.systempreferences:com.apple.preference.security?{}", pane))
        .spawn()
        .map_err(|e| e.to_string())?;
    
    Ok(())
}

pub fn check_permissions() -> PermissionsStatus {
    PermissionsStatus {
        screen_recording: check_screen_recording(),
        accessibility: check_accessibility(),
        input_monitoring: check_input_monitoring(),
    }
}
