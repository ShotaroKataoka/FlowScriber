use crate::models::session::{SessionId, SessionResult};
use crate::AppState;
use serde::Serialize;
use tauri::State;

#[derive(Serialize)]
pub struct SessionStatus {
    is_recording: bool,
    session_id: Option<String>,
    click_count: usize,
}

#[tauri::command]
pub async fn start_session(
    state: State<'_, AppState>
) -> Result<SessionId, String> {
    let mut manager = state.session_manager.lock().unwrap();
    manager.start()
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn start_session_with_settings(
    state: State<'_, AppState>,
    frame_rate: u32,
    quality: String,
    display_id: Option<String>
) -> Result<SessionId, String> {
    let mut manager = state.session_manager.lock().unwrap();
    manager.start_with_settings(frame_rate, &quality, display_id)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn stop_session(state: State<'_, AppState>) -> Result<SessionResult, String> {
    let mut manager = state.session_manager.lock().unwrap();
    manager.stop().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_session_status(state: State<'_, AppState>) -> Result<SessionStatus, String> {
    let manager = state.session_manager.lock().unwrap();
    Ok(SessionStatus {
        is_recording: manager.is_active(),
        session_id: manager.get_session_id().map(|id| id.to_string()),
        click_count: manager.get_click_count(),
    })
}
