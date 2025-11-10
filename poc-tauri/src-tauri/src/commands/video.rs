use crate::core::video_processor::VideoProcessor;
use crate::models::{click::ClickEvent, edit::{FrameEdit, SessionEdits}, frame::SessionFramesResult};
use std::path::PathBuf;

#[tauri::command]
pub async fn process_session_frames(session_id: String) -> Result<SessionFramesResult, String> {
    println!("=== Starting process_session_frames ===");
    println!("Session ID: {}", session_id);
    
    let base_dir = dirs::video_dir()
        .ok_or("Failed to get video directory")?
        .join("FlowScriber");
    
    let session_dir = base_dir.join(&session_id);
    println!("Session dir: {:?}", session_dir);
    
    if !session_dir.exists() {
        return Err(format!("Session directory not found: {:?}", session_dir));
    }

    let video_path = session_dir.join("recording.mp4");
    println!("Video path: {:?}", video_path);
    
    if !video_path.exists() {
        return Err(format!("Video file not found: {:?}", video_path));
    }

    let clicks_path = session_dir.join("flowscriber").join("clicks.json");
    println!("Clicks path: {:?}", clicks_path);
    
    let clicks_json = std::fs::read_to_string(&clicks_path)
        .map_err(|e| format!("Failed to read clicks.json: {}", e))?;
    let clicks: Vec<ClickEvent> = serde_json::from_str(&clicks_json)
        .map_err(|e| format!("Failed to parse clicks.json: {}", e))?;
    
    println!("Loaded {} clicks", clicks.len());

    let processor = VideoProcessor::new(session_dir.clone());
    
    let result = processor
        .process_clicks(&video_path, &clicks)
        .map_err(|e| format!("Failed to process clicks: {}", e))?;
    
    // Generate edits.json if it doesn't exist
    let edits_path = session_dir.join("flowscriber").join("edits.json");
    if !edits_path.exists() {
        println!("Creating initial edits.json");
        let edits = SessionEdits {
            frames: result.iter().enumerate().map(|(i, frame)| {
                FrameEdit {
                    frame_id: format!("frame-{}", i),
                    original_timestamp: Some(frame.timestamp),
                    adjusted_timestamp: frame.timestamp,
                    deleted: false,
                }
            }).collect(),
        };
        
        let edits_json = serde_json::to_string_pretty(&edits)
            .map_err(|e| format!("Failed to serialize edits: {}", e))?;
        std::fs::write(&edits_path, edits_json)
            .map_err(|e| format!("Failed to write edits.json: {}", e))?;
        println!("Created edits.json with {} frames", edits.frames.len());
    }
    
    println!("=== Finished process_session_frames ===");
    Ok(SessionFramesResult {
        video_path,
        frames: result,
    })
}

#[tauri::command]
pub async fn extract_single_frame(
    session_id: String,
    timestamp: f64,
) -> Result<String, String> {
    println!("=== Extracting single frame ===");
    println!("Session ID: {}, Timestamp: {}", session_id, timestamp);
    
    let base_dir = dirs::video_dir()
        .ok_or("Failed to get video directory")?
        .join("FlowScriber");
    
    let session_dir = base_dir.join(&session_id);
    let video_path = session_dir.join("recording.mp4");
    
    if !video_path.exists() {
        return Err(format!("Video file not found: {:?}", video_path));
    }
    
    let processor = VideoProcessor::new(session_dir.clone());
    let thumbnail_path = processor.extract_frame_at_timestamp(&video_path, timestamp)
        .map_err(|e| format!("Failed to extract frame: {}", e))?;
    
    println!("Frame extracted: {:?}", thumbnail_path);
    
    Ok(thumbnail_path.to_string_lossy().to_string())
}
