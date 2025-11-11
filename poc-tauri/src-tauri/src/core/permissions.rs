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
    // Use tccutil to check screen recording permission
    // This is a more reliable method than querying TCC database
    let output = Command::new("sh")
        .arg("-c")
        .arg("tccutil list kTCCServiceScreenCapture 2>/dev/null | grep -q 'net.flowscriber.app'")
        .output();
    
    if let Ok(output) = output {
        return output.status.success();
    }
    
    // Fallback: assume not granted if we can't check
    false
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
    // Use tccutil to check input monitoring permission
    let output = Command::new("sh")
        .arg("-c")
        .arg("tccutil list kTCCServiceListenEvent 2>/dev/null | grep -q 'net.flowscriber.app'")
        .output();
    
    if let Ok(output) = output {
        return output.status.success();
    }
    
    // Fallback: assume not granted if we can't check
    false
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
