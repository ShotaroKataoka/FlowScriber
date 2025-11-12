use crate::AppState;
use std::path::PathBuf;
use tauri::{AppHandle, State};

#[tauri::command]
pub async fn update_base_dir(
    new_path: String,
    state: State<'_, AppState>,
    app_handle: AppHandle,
) -> Result<(), String> {
    let path = if new_path.starts_with("~/") {
        let home = dirs::home_dir().ok_or("Failed to get home directory")?;
        home.join(&new_path[2..])
    } else {
        PathBuf::from(new_path)
    };
    
    // Create directory if it doesn't exist
    std::fs::create_dir_all(&path)
        .map_err(|e| format!("Failed to create directory: {}", e))?;
    
    // Update base_dir
    *state.base_dir.lock().unwrap() = path.clone();
    
    // Update SessionManager (reuse existing ClickDetector)
    *state.session_manager.lock().unwrap() = 
        crate::core::session_manager::SessionManager::new(
            path,
            app_handle,
            state.click_detector.clone(),
        );
    
    Ok(())
}
