use crate::models::session::{SessionId, SessionResult};
use crate::AppState;
use tauri::State;

#[tauri::command]
pub async fn start_session(state: State<'_, AppState>) -> Result<SessionId, String> {
    let mut manager = state.session_manager.lock().unwrap();
    manager.start().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn stop_session(state: State<'_, AppState>) -> Result<SessionResult, String> {
    let mut manager = state.session_manager.lock().unwrap();
    manager.stop().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_session_status(state: State<'_, AppState>) -> Result<bool, String> {
    let manager = state.session_manager.lock().unwrap();
    Ok(manager.is_active())
}
