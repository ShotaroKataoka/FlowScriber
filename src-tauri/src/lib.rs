use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use tauri::Manager;
use std::io::{Read, Seek, SeekFrom};

mod commands;
mod core;
mod models;

use core::session_manager::SessionManager;

pub struct AppState {
    pub session_manager: Mutex<SessionManager>,
    pub base_dir: Mutex<PathBuf>,
    pub click_detector: Arc<core::click_detector::ClickDetector>,
}

fn handle_media_protocol(
    app: &tauri::AppHandle,
    request: tauri::http::Request<Vec<u8>>,
) -> Result<tauri::http::Response<Vec<u8>>, Box<dyn std::error::Error>> {
    use tauri::http::{header::*, response::Builder as ResponseBuilder, status::StatusCode};
    
    // Get base_dir from AppState
    let state = app.state::<AppState>();
    let base_dir = state.base_dir.lock().unwrap().clone();
    
    // Parse URL: flowscriber://media/{session_id}/video or flowscriber://media/{session_id}/thumbnail/{filename}
    // Note: "media" is the host, path starts with /{session_id}/...
    let path = request.uri().path();
    let parts: Vec<&str> = path.trim_start_matches('/').split('/').collect();
    
    // Path format: /{session_id}/video or /{session_id}/thumbnail/{filename}
    if parts.len() < 2 {
        return Ok(ResponseBuilder::new().status(400).body(Vec::new())?);
    }
    
    let session_id = parts[0];
    let media_type = parts[1];
    
    // Construct file path
    let file_path = match media_type {
        "video" => {
            base_dir.join(session_id).join("recording.mp4")
        }
        "thumbnail" => {
            if parts.len() < 3 {
                return Ok(ResponseBuilder::new().status(400).body(Vec::new())?);
            }
            let filename = parts[2];
            base_dir.join(session_id).join("flowscriber").join("thumbnails").join(filename)
        }
        _ => {
            return Ok(ResponseBuilder::new().status(400).body(Vec::new())?);
        }
    };
    
    // Security: Validate path is under base_dir
    let canonical_path = match file_path.canonicalize() {
        Ok(p) => p,
        Err(_) => return Ok(ResponseBuilder::new().status(404).body(Vec::new())?),
    };
    
    if !canonical_path.starts_with(&base_dir) {
        return Ok(ResponseBuilder::new().status(403).body(Vec::new())?);
    }
    
    // Open file
    let mut file = match std::fs::File::open(&canonical_path) {
        Ok(f) => f,
        Err(_) => return Ok(ResponseBuilder::new().status(404).body(Vec::new())?),
    };
    
    // Get file length
    let file_len = {
        let old_pos = file.stream_position()?;
        let len = file.seek(SeekFrom::End(0))?;
        file.seek(SeekFrom::Start(old_pos))?;
        len
    };
    
    // Determine MIME type
    let mime_type = if media_type == "video" {
        "video/mp4"
    } else {
        "image/png"
    };
    
    let mut resp = ResponseBuilder::new().header(CONTENT_TYPE, mime_type);
    
    // Handle Range requests
    if let Some(range_header) = request.headers().get("range") {
        let not_satisfiable = || {
            ResponseBuilder::new()
                .status(StatusCode::RANGE_NOT_SATISFIABLE)
                .header(CONTENT_RANGE, format!("bytes */{}", file_len))
                .body(vec![])
        };
        
        // Parse range header
        let ranges = match http_range::HttpRange::parse(range_header.to_str()?, file_len) {
            Ok(r) => r.iter()
                .map(|r| (r.start, r.start + r.length - 1))
                .collect::<Vec<_>>(),
            Err(_) => return Ok(not_satisfiable()?),
        };
        
        const MAX_LEN: u64 = 1000 * 1024; // 1MB
        
        if ranges.len() == 1 {
            let &(start, mut end) = ranges.first().unwrap();
            
            if start >= file_len || end >= file_len || end < start {
                return Ok(not_satisfiable()?);
            }
            
            // Adjust end for MAX_LEN
            end = start + (end - start).min(file_len - start).min(MAX_LEN - 1);
            
            let bytes_to_read = end + 1 - start;
            let mut buf = Vec::with_capacity(bytes_to_read as usize);
            
            file.seek(SeekFrom::Start(start))?;
            file.take(bytes_to_read).read_to_end(&mut buf)?;
            
            resp = resp.header(CONTENT_RANGE, format!("bytes {}-{}/{}", start, end, file_len));
            resp = resp.header(CONTENT_LENGTH, end + 1 - start);
            resp = resp.status(StatusCode::PARTIAL_CONTENT);
            Ok(resp.body(buf)?)
        } else {
            // Multiple ranges not supported
            Ok(not_satisfiable()?)
        }
    } else {
        // No range, return full file
        let mut buf = Vec::new();
        file.read_to_end(&mut buf)?;
        
        resp = resp.header(CONTENT_LENGTH, file_len);
        resp = resp.status(StatusCode::OK);
        Ok(resp.body(buf)?)
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::new().build())
        .plugin(tauri_plugin_mic_recorder::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .register_uri_scheme_protocol("flowscriber", |app_handle, request| {
            match handle_media_protocol(&app_handle.app_handle(), request) {
                Ok(response) => response,
                Err(e) => {
                    eprintln!("Media protocol error: {}", e);
                    tauri::http::Response::builder()
                        .status(500)
                        .body(Vec::new())
                        .unwrap()
                }
            }
        })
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
            
            // Initialize ClickDetector once
            let mut click_detector = core::click_detector::ClickDetector::new();
            click_detector.set_app_handle(app_handle.clone());
            click_detector.start_global_hook()
                .map_err(|e| format!("Failed to start click detector: {}", e))?;
            let click_detector = Arc::new(click_detector);
            
            app.manage(AppState {
                session_manager: Mutex::new(SessionManager::new(
                    output_dir.clone(),
                    app_handle,
                    Arc::clone(&click_detector),
                )),
                base_dir: Mutex::new(output_dir),
                click_detector,
            });
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::session::start_session,
            commands::session::start_session_with_settings,
            commands::session::stop_session,
            commands::session::get_session_status,
            commands::video::process_session_frames,
            commands::video::extract_single_frame,
            commands::export::export_to_powerpoint,
            commands::export::open_file,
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
            commands::permissions::request_screen_recording_permission,
            commands::permissions::request_accessibility_permission,
            commands::permissions::request_input_monitoring_permission,
            commands::permissions::open_accessibility_settings,
            commands::permissions::open_input_monitoring_settings,
            commands::permissions::open_screen_recording_settings,
            commands::settings::update_base_dir,
            commands::clipboard::copy_frame_to_clipboard,
            commands::displays::get_displays,
            commands::displays::get_display_preview,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
