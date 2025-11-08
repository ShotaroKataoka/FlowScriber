use crate::core::pptx_generator::PowerPointGenerator;
use std::path::PathBuf;

#[tauri::command]
pub async fn export_to_powerpoint(
    session_id: String,
    output_path: String,
) -> Result<String, String> {
    // Get template path (relative to binary)
    let template_path = PathBuf::from("templates/dark_theme.pptx");
    
    if !template_path.exists() {
        return Err("Template file not found".to_string());
    }

    // Get frame paths from session
    // TODO: Get actual frame paths from session manager
    let recordings_dir = PathBuf::from("../recordings");
    let session_dir = recordings_dir.join(&session_id);
    
    if !session_dir.exists() {
        return Err(format!("Session not found: {}", session_id));
    }

    // Get all frame images
    let mut frame_paths = Vec::new();
    if let Ok(entries) = std::fs::read_dir(session_dir.join("frames")) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.extension().and_then(|s| s.to_str()) == Some("png") {
                frame_paths.push(path);
            }
        }
    }

    if frame_paths.is_empty() {
        return Err("No frames found in session".to_string());
    }

    // Sort by filename
    frame_paths.sort();

    // Generate PowerPoint
    let generator = PowerPointGenerator::new(template_path);
    generator
        .generate(&frame_paths, &PathBuf::from(&output_path))
        .map_err(|e| format!("Failed to generate PowerPoint: {}", e))?;

    Ok(format!("PowerPoint exported successfully: {}", output_path))
}
