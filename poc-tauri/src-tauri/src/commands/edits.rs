use crate::core::session_manager::SessionManager;
use crate::models::edit::SessionEdits;
use crate::models::session::SessionId;
use tauri::State;
use std::sync::Mutex;

#[tauri::command]
pub async fn save_session_edits(
    session_id: String,
    edits: SessionEdits,
    state: State<'_, Mutex<SessionManager>>,
) -> Result<(), String> {
    let manager = state.lock().unwrap();
    let session_id = SessionId(session_id);
    
    manager
        .save_edits(&session_id, &edits)
        .map_err(|e| format!("Failed to save edits: {}", e))
}

#[tauri::command]
pub async fn load_session_edits(
    session_id: String,
    state: State<'_, Mutex<SessionManager>>,
) -> Result<Option<SessionEdits>, String> {
    let manager = state.lock().unwrap();
    let session_id = SessionId(session_id);
    
    manager
        .load_edits(&session_id)
        .map_err(|e| format!("Failed to load edits: {}", e))
}
