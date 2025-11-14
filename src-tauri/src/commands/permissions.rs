use std::process::Command;

// Swift FFI declarations
#[cfg(target_os = "macos")]
extern "C" {
    fn swift_request_screen_recording_permission() -> bool;
    fn swift_request_accessibility_permission() -> bool;
    fn swift_request_input_monitoring_permission() -> bool;
}

// Permission request commands - trigger system permission dialogs
#[tauri::command]
pub fn request_screen_recording_permission() -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        unsafe {
            let result = swift_request_screen_recording_permission();
            if !result {
                return Err("Failed to request screen recording permission".to_string());
            }
        }
    }
    Ok(())
}

#[tauri::command]
pub fn request_accessibility_permission() -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        unsafe {
            let result = swift_request_accessibility_permission();
            if !result {
                return Err("Failed to request accessibility permission".to_string());
            }
        }
    }
    Ok(())
}

#[tauri::command]
pub fn request_input_monitoring_permission() -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        unsafe {
            let result = swift_request_input_monitoring_permission();
            if !result {
                return Err("Failed to request input monitoring permission".to_string());
            }
        }
    }
    Ok(())
}

// Settings opener commands
#[tauri::command]
pub fn open_accessibility_settings() -> Result<(), String> {
    Command::new("open")
        .arg("x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility")
        .spawn()
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn open_input_monitoring_settings() -> Result<(), String> {
    Command::new("open")
        .arg("x-apple.systempreferences:com.apple.preference.security?Privacy_ListenEvent")
        .spawn()
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn open_screen_recording_settings() -> Result<(), String> {
    Command::new("open")
        .arg("x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture")
        .spawn()
        .map_err(|e| e.to_string())?;
    Ok(())
}

