use crate::core::pptx_generator::PowerPointGenerator;
use crate::models::edit::SessionEdits;
use crate::AppState;
use std::fs;
use std::path::PathBuf;
use tauri::{Manager, State};

#[tauri::command]
pub async fn export_to_powerpoint(
    app_handle: tauri::AppHandle,
    session_id: String,
    output_path: String,
    state: State<'_, AppState>,
) -> Result<String, String> {
    // 1. Get session directory
    let base_dir = state.base_dir.lock().unwrap().clone();
    let session_dir = base_dir.join(&session_id);

    if !session_dir.exists() {
        return Err(format!("Session not found: {}", session_id));
    }

    // 2. Read edits.json
    let edits_path = session_dir.join("flowscriber/edits.json");
    if !edits_path.exists() {
        return Err("edits.json not found".to_string());
    }

    let edits_content = fs::read_to_string(&edits_path)
        .map_err(|e| format!("Failed to read edits.json: {}", e))?;
    let edits: SessionEdits = serde_json::from_str(&edits_content)
        .map_err(|e| format!("Failed to parse edits.json: {}", e))?;

    // 3. Get non-deleted frame thumbnails
    let thumbnails: Vec<PathBuf> = edits
        .frames
        .iter()
        .filter(|f| !f.deleted)
        .map(|f| {
            // Use original_timestamp for thumbnail filename, fallback to adjusted_timestamp
            let timestamp = f.original_timestamp.unwrap_or(f.adjusted_timestamp);
            session_dir.join(format!(
                "flowscriber/thumbnails/thumb_frame_{:.3}.png",
                timestamp
            ))
        })
        .collect();

    if thumbnails.is_empty() {
        return Err("No frames to export".to_string());
    }

    // Verify all thumbnails exist
    for thumb in &thumbnails {
        if !thumb.exists() {
            return Err(format!("Thumbnail not found: {:?}", thumb));
        }
    }

    // 4. Resolve template path (Tauri 2.x API)
    let template_path = app_handle
        .path()
        .resolve("resources/template.pptx", tauri::path::BaseDirectory::Resource)
        .map_err(|e| format!("Failed to resolve template path: {}", e))?;

    if !template_path.exists() {
        return Err(format!("Template does not exist: {:?}", template_path));
    }

    // 5. Generate PowerPoint
    let generator = PowerPointGenerator::new(template_path);
    generator
        .generate(&session_id, &thumbnails, &edits, &PathBuf::from(&output_path))
        .map_err(|e| format!("Failed to generate PowerPoint: {}", e))?;

    Ok(format!(
        "PowerPoint exported successfully: {} ({} slides)",
        output_path,
        thumbnails.len()
    ))
}

#[tauri::command]
pub fn open_file(path: String) -> Result<(), String> {
    open::that(path).map_err(|e| e.to_string())
}
