use std::path::PathBuf;
use std::sync::Mutex;
use tauri::Manager;

mod commands;
mod core;
mod models;

use core::session_manager::SessionManager;

pub struct AppState {
    pub session_manager: Mutex<SessionManager>,
    pub base_dir: PathBuf,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::new().build())
        .plugin(tauri_plugin_mic_recorder::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .setup(|app| {
            // Load save location from store
            use tauri_plugin_store::StoreExt;
            
            let store = app.store("settings.json")?;
            let save_location: Option<String> = store
                .get("saveLocation")
                .and_then(|v| v.as_str().map(|s| s.to_string()));
            
            let output_dir = if let Some(location) = save_location {
                // Expand ~ to home directory
                if location.starts_with("~/") {
                    let home = dirs::home_dir().expect("Failed to get home directory");
                    home.join(&location[2..])
                } else {
                    PathBuf::from(location)
                }
            } else {
                // Default location
                let home = dirs::home_dir().expect("Failed to get home directory");
                home.join("Movies").join("FlowScriber")
            };
            
            std::fs::create_dir_all(&output_dir)?;
            
            let app_handle = app.handle().clone();
            
            app.manage(AppState {
                session_manager: Mutex::new(SessionManager::new(output_dir.clone(), app_handle)),
                base_dir: output_dir,
            });
            
            Ok(())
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
            commands::projects::move_to_trash,
            commands::projects::restore_from_trash,
            commands::projects::delete_permanently,
            commands::projects::list_trash,
            commands::projects::empty_trash,
            commands::permissions::open_accessibility_settings,
            commands::permissions::open_input_monitoring_settings,
            commands::permissions::open_screen_recording_settings,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
