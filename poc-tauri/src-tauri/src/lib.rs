use std::path::PathBuf;
use std::sync::Mutex;
use tauri::State;

mod commands;
mod core;
mod models;

use core::click_detector::ClickDetector;
use core::recorder::ScreenRecorder;
use core::session_manager::SessionManager;
use models::click::ClickEvent;

pub struct AppState {
    pub session_manager: Mutex<SessionManager>,
    // Keep old ones for compatibility
    pub recorder: Mutex<ScreenRecorder>,
    pub click_detector: Mutex<ClickDetector>,
}

#[tauri::command]
fn start_recording(state: State<AppState>) -> Result<String, String> {
    // Start click detection
    state
        .click_detector
        .lock()
        .unwrap()
        .start()
        .map_err(|e| e.to_string())?;

    Ok("Recording started".to_string())
}

#[tauri::command]
fn stop_recording(state: State<AppState>) -> Result<Vec<ClickEvent>, String> {
    // Stop click detection and get clicks
    let clicks = state
        .click_detector
        .lock()
        .unwrap()
        .stop()
        .map_err(|e| e.to_string())?;

    // Save clicks to JSON
    let timestamp = chrono::Local::now().format("%Y%m%d_%H%M%S");
    let filename = format!("../recordings/clicks_{}.json", timestamp);
    let json = serde_json::to_string_pretty(&clicks).map_err(|e| e.to_string())?;
    std::fs::write(&filename, json).map_err(|e| e.to_string())?;

    Ok(clicks)
}

#[tauri::command]
fn get_click_count(state: State<AppState>) -> Result<usize, String> {
    let count = state.click_detector.lock().unwrap().get_click_count();
    Ok(count)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // 録画ファイルの保存先ディレクトリ（~/Movies/FlowScriber/）
    let home_dir = dirs::home_dir().expect("Failed to get home directory");
    let output_dir = home_dir.join("Movies").join("FlowScriber");
    std::fs::create_dir_all(&output_dir).unwrap();

    tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::new().build())
        .plugin(tauri_plugin_mic_recorder::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .manage(AppState {
            session_manager: Mutex::new(SessionManager::new(output_dir.clone())),
            recorder: Mutex::new(ScreenRecorder::new(output_dir.clone())),
            click_detector: Mutex::new(ClickDetector::new()),
        })
        .invoke_handler(tauri::generate_handler![
            start_recording,
            stop_recording,
            get_click_count,
            commands::recording::start_screen_recording,
            commands::recording::stop_screen_recording,
            commands::session::start_session,
            commands::session::stop_session,
            commands::session::get_session_status,
            commands::video::process_session_frames,
            commands::video::extract_single_frame,
            commands::export::export_to_powerpoint,
            commands::edits::save_session_edits,
            commands::edits::load_session_edits,
            commands::projects::list_projects,
            commands::projects::delete_project,
            commands::projects::rename_project,
            commands::permissions::open_accessibility_settings,
            commands::permissions::open_input_monitoring_settings,
            commands::permissions::open_screen_recording_settings,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
