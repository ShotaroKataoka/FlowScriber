use tauri::State;
use crate::AppState;

#[tauri::command]
pub async fn start_screen_recording(
    state: State<'_, AppState>
) -> Result<String, String> {
    let mut recorder = state.recorder.lock().unwrap();
    recorder.start()
        .map(|_| "Screen recording started".to_string())
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn stop_screen_recording(
    state: State<'_, AppState>
) -> Result<String, String> {
    let mut recorder = state.recorder.lock().unwrap();
    recorder.stop()
        .map(|result| format!("Recording saved to: {:?}", result.file_path))
        .map_err(|e| e.to_string())
}
