use crate::core::display_manager::{Display, DisplayManager};

#[tauri::command]
pub async fn get_displays() -> Result<Vec<Display>, String> {
    DisplayManager::list_displays().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_display_preview(display_id: String) -> Result<Vec<u8>, String> {
    let manager = DisplayManager::new();
    manager
        .capture_display_preview(&display_id)
        .map_err(|e| e.to_string())
}
