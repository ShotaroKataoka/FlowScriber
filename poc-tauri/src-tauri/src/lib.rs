use std::sync::Mutex;
use std::path::PathBuf;
use tauri::State;

mod models;
mod core;
mod commands;

use core::recorder::ScreenRecorder;

#[derive(Clone, serde::Serialize)]
struct ClickEvent {
    timestamp: f64,
    x: f64,
    y: f64,
}

struct RecordingState {
    is_recording: bool,
    clicks: Vec<ClickEvent>,
}

#[tauri::command]
fn start_recording(state: State<Mutex<RecordingState>>) -> Result<String, String> {
    let mut recording = state.lock().unwrap();
    
    if recording.is_recording {
        return Err("Already recording".to_string());
    }
    
    recording.is_recording = true;
    recording.clicks.clear();
    
    Ok("Recording started".to_string())
}

#[tauri::command]
fn stop_recording(state: State<Mutex<RecordingState>>) -> Result<Vec<ClickEvent>, String> {
    let mut recording = state.lock().unwrap();
    
    if !recording.is_recording {
        return Err("Not recording".to_string());
    }
    
    recording.is_recording = false;
    let clicks = recording.clicks.clone();
    
    Ok(clicks)
}

#[tauri::command]
fn get_click_count(state: State<Mutex<RecordingState>>) -> Result<usize, String> {
    let recording = state.lock().unwrap();
    let count = recording.clicks.len();
    Ok(count)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // 録画ファイルの保存先ディレクトリ（プロジェクトルート）
    let output_dir = PathBuf::from("../recordings");
    std::fs::create_dir_all(&output_dir).unwrap();

    tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::new().build())
        .plugin(tauri_plugin_mic_recorder::init())
        .manage(Mutex::new(RecordingState {
            is_recording: false,
            clicks: Vec::new(),
        }))
        .manage(Mutex::new(ScreenRecorder::new(output_dir)))
        .invoke_handler(tauri::generate_handler![
            start_recording,
            stop_recording,
            get_click_count,
            commands::recording::start_screen_recording,
            commands::recording::stop_screen_recording,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
