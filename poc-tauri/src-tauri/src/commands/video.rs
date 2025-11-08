use crate::core::video_processor::VideoProcessor;
use crate::models::{click::ClickEvent, frame::FrameInfo};
use std::path::PathBuf;

#[tauri::command]
pub async fn test_video_path(session_id: String) -> Result<String, String> {
    // セッションディレクトリを取得（絶対パス）
    let base_dir = std::env::current_dir()
        .map_err(|e| e.to_string())?
        .parent()
        .ok_or("Failed to get parent directory")?
        .join("recordings");
    
    let session_dir = base_dir.join(&session_id);
    
    Ok(format!("Session dir: {:?}, exists: {}", session_dir, session_dir.exists()))
}

#[tauri::command]
pub async fn process_session_frames(session_id: String) -> Result<Vec<FrameInfo>, String> {
    println!("=== Starting process_session_frames ===");
    println!("Session ID: {}", session_id);
    
    // セッションディレクトリを取得（絶対パス）
    let base_dir = std::env::current_dir()
        .map_err(|e| e.to_string())?
        .parent()
        .ok_or("Failed to get parent directory")?
        .join("recordings");
    
    let session_dir = base_dir.join(&session_id);
    println!("Session dir: {:?}", session_dir);
    
    // セッションディレクトリが存在するか確認
    if !session_dir.exists() {
        return Err(format!("Session directory not found: {:?}", session_dir));
    }

    // 動画パス
    let video_path = session_dir.join("video.mp4");
    println!("Video path: {:?}", video_path);
    
    if !video_path.exists() {
        return Err(format!("Video file not found: {:?}", video_path));
    }

    // クリックデータを読み込み
    let clicks_path = session_dir.join("clicks.json");
    println!("Clicks path: {:?}", clicks_path);
    
    let clicks_json = std::fs::read_to_string(&clicks_path)
        .map_err(|e| format!("Failed to read clicks.json: {}", e))?;
    let clicks: Vec<ClickEvent> = serde_json::from_str(&clicks_json)
        .map_err(|e| format!("Failed to parse clicks.json: {}", e))?;
    
    println!("Loaded {} clicks", clicks.len());

    // フレーム処理
    println!("Creating VideoProcessor...");
    let processor = VideoProcessor::new(session_dir);
    
    println!("Processing clicks...");
    let result = processor
        .process_clicks(&video_path, &clicks)
        .map_err(|e| format!("Failed to process clicks: {}", e))?;
    
    println!("=== Finished process_session_frames ===");
    Ok(result)
}
