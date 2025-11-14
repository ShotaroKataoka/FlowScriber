use crate::models::edit::SessionEdits;
use crate::models::session::SessionId;
use crate::AppState;
use tauri::State;

#[tauri::command]
pub async fn save_session_edits(
    session_id: String,
    edits: SessionEdits,
    state: State<'_, AppState>,
) -> Result<(), String> {
    println!("=== Rust: save_session_edits ===");
    println!("Session ID: {}", session_id);
    println!("Edits: {}", serde_json::to_string_pretty(&edits).unwrap());
    
    let manager = state.session_manager.lock().unwrap();
    let session_id = SessionId(session_id);
    
    manager
        .save_edits(&session_id, &edits)
        .map_err(|e| format!("Failed to save edits: {}", e))
}

#[tauri::command]
pub async fn load_session_edits(
    session_id: String,
    state: State<'_, AppState>,
) -> Result<Option<SessionEdits>, String> {
    let manager = state.session_manager.lock().unwrap();
    let session_id = SessionId(session_id);
    
    manager
        .load_edits(&session_id)
        .map_err(|e| format!("Failed to load edits: {}", e))
}
