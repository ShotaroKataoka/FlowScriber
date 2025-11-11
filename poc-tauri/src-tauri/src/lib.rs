use std::path::PathBuf;
use std::sync::Mutex;
use tauri::State;

mod commands;
mod core;
mod models;

use core::session_manager::SessionManager;

pub struct AppState {
    pub session_manager: Mutex<SessionManager>,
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
        })
        .invoke_handler(tauri::generate_handler![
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
