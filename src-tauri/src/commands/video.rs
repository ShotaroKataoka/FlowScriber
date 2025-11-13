use crate::core::video_processor::VideoProcessor;
use crate::models::{click::ClickEvent, edit::{FrameEdit, SessionEdits}, frame::SessionFramesResult};
use crate::AppState;
use std::path::PathBuf;
use tauri::{State, AppHandle};
use tauri_plugin_store::StoreExt;

#[tauri::command]
pub async fn process_session_frames(
    session_id: String,
    state: State<'_, AppState>,
    app: AppHandle,
) -> Result<SessionFramesResult, String> {
    println!("=== Starting process_session_frames ===");
    println!("Session ID: {}", session_id);
    
    let base_dir = state.base_dir.lock().unwrap().clone();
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
    let mut clicks: Vec<ClickEvent> = serde_json::from_str(&clicks_json)
        .map_err(|e| format!("Failed to parse clicks.json: {}", e))?;
    
    println!("Loaded {} clicks", clicks.len());

    // Load session.json to get recording display info
    let session_path = session_dir.join("flowscriber").join("session.json");
    let recording_display_id = if session_path.exists() {
        let session_json = std::fs::read_to_string(&session_path)
            .map_err(|e| format!("Failed to read session.json: {}", e))?;
        let session: serde_json::Value = serde_json::from_str(&session_json)
            .map_err(|e| format!("Failed to parse session.json: {}", e))?;
        session.get("recording_display_id")
            .and_then(|v| v.as_str())
            .map(|s| s.to_string())
    } else {
        None
    };

    // Filter clicks based on recording display (if setting is disabled)
    if let Some(ref rec_display_id) = recording_display_id {
        // Load includeExternalClicks setting from store
        let store = app.store("settings.json")
            .map_err(|e| format!("Failed to load store: {}", e))?;
        let include_external = store.get("includeExternalClicks")
            .and_then(|v| v.as_bool())
            .unwrap_or(false);
        
        if !include_external {
            let original_count = clicks.len();
            clicks.retain(|click| &click.display_id == rec_display_id);
            let filtered_count = original_count - clicks.len();
            if filtered_count > 0 {
                println!("Filtered out {} clicks from external displays (recording display: {})", 
                    filtered_count, rec_display_id);
            }
        }
    }

    // Generate frames from clicks
    let processor = VideoProcessor::new(session_dir.clone());
    let click_frames = processor
        .process_clicks(&video_path, &clicks)
        .map_err(|e| format!("Failed to process clicks: {}", e))?;
    
    // Load edits.json (if exists)
    let edits_path = session_dir.join("flowscriber").join("edits.json");
    let edits = if edits_path.exists() {
        println!("Loading edits.json");
        let edits_json = std::fs::read_to_string(&edits_path)
            .map_err(|e| format!("Failed to read edits.json: {}", e))?;
        let parsed_edits = serde_json::from_str::<SessionEdits>(&edits_json)
            .map_err(|e| format!("Failed to parse edits.json: {}", e))?;
        println!("Loaded {} edits", parsed_edits.frames.len());
        parsed_edits
    } else {
        // Create initial edits.json
        println!("Creating initial edits.json");
        let edits = SessionEdits {
            frames: click_frames.iter().enumerate().map(|(i, frame)| {
                FrameEdit {
                    frame_id: format!("frame-{}", i),
                    original_timestamp: Some(frame.timestamp),
                    adjusted_timestamp: frame.timestamp,
                    deleted: false,
                }
            }).collect(),
            marker_settings: None,
        };
        
        let edits_json = serde_json::to_string_pretty(&edits)
            .map_err(|e| format!("Failed to serialize edits: {}", e))?;
        std::fs::write(&edits_path, edits_json)
            .map_err(|e| format!("Failed to write edits.json: {}", e))?;
        println!("Created edits.json with {} frames", edits.frames.len());
        
        edits
    };
    
    // Merge frames
    let mut result_frames = Vec::new();
    
    // Add frames from clicks.json (if not deleted)
    for (i, click_frame) in click_frames.iter().enumerate() {
        let frame_id = format!("frame-{}", i);
        
        if let Some(edit) = edits.frames.iter().find(|e| e.frame_id == frame_id) {
            if !edit.deleted {
                // Check if timestamp was adjusted
                let thumbnail_path = if edit.adjusted_timestamp != edit.original_timestamp.unwrap_or(edit.adjusted_timestamp) {
                    // Timestamp adjusted - use new thumbnail (format with 3 decimal places)
                    session_dir
                        .join("flowscriber")
                        .join("thumbnails")
                        .join(format!("thumb_frame_{:.3}.png", edit.adjusted_timestamp))
                } else {
                    // No adjustment - try both naming conventions
                    let new_path = session_dir
                        .join("flowscriber")
                        .join("thumbnails")
                        .join(format!("thumb_frame_{:.3}.png", edit.adjusted_timestamp));
                    
                    if new_path.exists() {
                        new_path
                    } else {
                        // Fallback to old naming convention
                        PathBuf::from(&click_frame.thumbnail_path)
                    }
                };
                
                result_frames.push(crate::models::frame::FrameInfo {
                    frame_number: i,
                    timestamp: edit.adjusted_timestamp,
                    thumbnail_path,
                });
            }
        }
    }
    
    // Add manual frames (original_timestamp: null AND frame_id starts with "frame-manual-")
    let manual_frame_start = click_frames.len();
    for (idx, edit) in edits.frames.iter().enumerate() {
        if edit.original_timestamp.is_none() && edit.frame_id.starts_with("frame-manual-") && !edit.deleted {
            // Manual frame - find thumbnail (format with 3 decimal places)
            let thumbnail_path = session_dir
                .join("flowscriber")
                .join("thumbnails")
                .join(format!("thumb_frame_{:.3}.png", edit.adjusted_timestamp));
            
            if thumbnail_path.exists() {
                result_frames.push(crate::models::frame::FrameInfo {
                    frame_number: manual_frame_start + idx,
                    timestamp: edit.adjusted_timestamp,
                    thumbnail_path,
                });
            } else {
                println!("Warning: Manual frame thumbnail not found: {:?}", thumbnail_path);
            }
        }
    }
    
    // Sort by timestamp
    result_frames.sort_by(|a, b| a.timestamp.partial_cmp(&b.timestamp).unwrap());
    
    println!("=== Finished process_session_frames: {} frames ===", result_frames.len());
    
    // Debug: Print first and last frame timestamps
    if !result_frames.is_empty() {
        println!("First frame timestamp: {}", result_frames[0].timestamp);
        println!("First frame thumbnail: {:?}", result_frames[0].thumbnail_path);
        println!("Last frame timestamp: {}", result_frames[result_frames.len() - 1].timestamp);
    }
    
    let result = SessionFramesResult {
        video_path,
        frames: result_frames,
    };
    
    println!("Video path: {:?}", result.video_path);
    println!("Returning {} frames", result.frames.len());
    
    Ok(result)
}

#[tauri::command]
pub async fn extract_single_frame(
    session_id: String,
    timestamp: f64,
    state: State<'_, AppState>,
) -> Result<String, String> {
    println!("=== Extracting single frame ===");
    println!("Session ID: {}, Timestamp: {}", session_id, timestamp);
    
    let base_dir = state.base_dir.lock().unwrap().clone();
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
