use crate::core::permissions::*;

#[tauri::command]
pub fn check_permissions() -> PermissionsStatus {
    crate::core::permissions::check_permissions()
}

#[tauri::command]
pub fn open_accessibility_settings() -> Result<(), String> {
    open_system_preferences("Privacy_Accessibility")
}

#[tauri::command]
pub fn open_input_monitoring_settings() -> Result<(), String> {
    open_system_preferences("Privacy_ListenEvent")
}

#[tauri::command]
pub fn open_screen_recording_settings() -> Result<(), String> {
    open_system_preferences("Privacy_ScreenCapture")
}
