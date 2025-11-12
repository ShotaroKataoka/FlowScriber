use crate::models::click::ClickEvent;
use crate::models::edit::SessionEdits;
use crate::models::project::{Project, ProjectMetadata, TrashMetadata, TrashedProject};
use chrono::{DateTime, Utc};
use std::fs;
use std::path::PathBuf;
use tauri::{command, AppHandle};
use tauri_plugin_store::StoreExt;

fn get_base_path_from_store(app: &AppHandle) -> PathBuf {
    let store = app.store("settings.json").ok();
    
    let save_location = store
        .and_then(|s| s.get("saveLocation"))
        .and_then(|v| v.as_str().map(|s| s.to_string()));
    
    if let Some(location) = save_location {
        // Expand ~ to home directory
        if location.starts_with("~/") {
            if let Some(home) = dirs::home_dir() {
                return home.join(&location[2..]);
            }
        }
        PathBuf::from(location)
    } else {
        // Default location
        let home = dirs::home_dir().expect("Failed to get home directory");
        home.join("Movies").join("FlowScriber")
    }
}

#[command]
pub async fn list_projects(app: AppHandle) -> Result<Vec<Project>, String> {
    let base_path = get_base_path_from_store(&app);
    eprintln!("list_projects: base_path = {:?}", base_path);

    if !base_path.exists() {
        return Ok(Vec::new());
    }

    let mut projects = Vec::new();

    let entries = fs::read_dir(&base_path).map_err(|e| format!("Failed to read directory: {}", e))?;

    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();

        if path.is_dir() {
            if let Some(dir_name) = path.file_name().and_then(|n| n.to_str()) {
                eprintln!("Checking directory: {}", dir_name);
                // Exclude trash directory
                if dir_name.starts_with("session_") && dir_name != "trash" {
                    eprintln!("  -> Including: {}", dir_name);
                    match extract_project_info(&path) {
                        Ok(project) => {
                            eprintln!("  -> Successfully extracted: {}", project.session_id);
                            projects.push(project);
                        },
                        Err(e) => eprintln!("  -> Failed to extract project info for {}: {}", dir_name, e),
                    }
                } else {
                    eprintln!("  -> Excluding: {}", dir_name);
                }
            }
        }
    }

    eprintln!("list_projects: found {} projects", projects.len());

    // Sort by created_at descending
    projects.sort_by(|a, b| b.created_at.cmp(&a.created_at));

    Ok(projects)
}

#[command(rename_all = "camelCase")]
pub async fn delete_project(session_id: String, app: AppHandle) -> Result<(), String> {
    // Call move_to_trash instead of deleting permanently
    move_to_trash(session_id, app).await
}

#[command(rename_all = "camelCase")]
pub async fn move_to_trash(session_id: String, app: AppHandle) -> Result<(), String> {
    let base_path = get_base_path_from_store(&app);
    let source_path = base_path.join(&session_id);
    let trash_path = base_path.join("trash");
    let dest_path = trash_path.join(&session_id);

    // Create trash directory if it doesn't exist
    if !trash_path.exists() {
        fs::create_dir(&trash_path)
            .map_err(|e| format!("Failed to create trash directory: {}", e))?;
    }

    // Check if project exists
    if !source_path.exists() {
        return Err(format!("Project not found: {}", session_id));
    }

    // Check if project already exists in trash
    if dest_path.exists() {
        return Err(format!("Project already exists in trash: {}", session_id));
    }

    // Move project to trash
    fs::rename(&source_path, &dest_path)
        .map_err(|e| format!("Failed to move to trash: {}", e))?;

    // Create metadata
    let metadata = TrashMetadata {
        deleted_at: Utc::now().to_rfc3339(),
        deleted_from: "unknown".to_string(),
        original_path: session_id.clone(),
    };

    let flowscriber_path = dest_path.join("flowscriber");
    fs::create_dir_all(&flowscriber_path)
        .map_err(|e| format!("Failed to create flowscriber directory: {}", e))?;

    let metadata_path = flowscriber_path.join(".trash_metadata.json");
    let json = serde_json::to_string_pretty(&metadata)
        .map_err(|e| format!("Failed to serialize metadata: {}", e))?;
    
    fs::write(&metadata_path, json)
        .map_err(|e| format!("Failed to write metadata: {}", e))?;

    Ok(())
}

#[command(rename_all = "camelCase")]
pub async fn restore_from_trash(session_id: String, app: AppHandle) -> Result<(), String> {
    let base_path = get_base_path_from_store(&app);
    let trash_path = base_path.join("trash");
    let source_path = trash_path.join(&session_id);
    let dest_path = base_path.join(&session_id);

    eprintln!("Restoring from trash: {}", session_id);
    eprintln!("Source: {:?}", source_path);
    eprintln!("Dest: {:?}", dest_path);

    // Check if project exists in trash
    if !source_path.exists() {
        eprintln!("Source does not exist!");
        return Err(format!("Project not found in trash: {}", session_id));
    }

    // Check if project already exists at destination
    if dest_path.exists() {
        eprintln!("Destination already exists!");
        return Err(format!("Project already exists: {}", session_id));
    }

    // Restore project
    eprintln!("Moving from trash to base...");
    fs::rename(&source_path, &dest_path)
        .map_err(|e| format!("Failed to restore from trash: {}", e))?;

    eprintln!("Restore successful!");

    // Delete metadata
    let metadata_path = dest_path.join("flowscriber").join(".trash_metadata.json");
    if metadata_path.exists() {
        fs::remove_file(&metadata_path).ok();
    }

    Ok(())
}

#[command(rename_all = "camelCase")]
pub async fn delete_permanently(session_id: String, app: AppHandle) -> Result<(), String> {
    let base_path = get_base_path_from_store(&app);
    let trash_path = base_path.join("trash");
    let project_path = trash_path.join(&session_id);

    // Check if project exists in trash
    if !project_path.exists() {
        return Err(format!("Project not found in trash: {}", session_id));
    }

    // Delete permanently
    fs::remove_dir_all(&project_path)
        .map_err(|e| format!("Failed to delete permanently: {}", e))?;

    Ok(())
}

#[command]
pub async fn list_trash(app: AppHandle) -> Result<Vec<TrashedProject>, String> {
    let base_path = get_base_path_from_store(&app);
    let trash_path = base_path.join("trash");

    if !trash_path.exists() {
        return Ok(Vec::new());
    }

    let mut projects = Vec::new();
    let entries = fs::read_dir(&trash_path)
        .map_err(|e| format!("Failed to read trash directory: {}", e))?;

    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();

        if path.is_dir() {
            if let Some(dir_name) = path.file_name().and_then(|n| n.to_str()) {
                if dir_name.starts_with("session_") {
                    match extract_trashed_project_info(&path) {
                        Ok(project) => projects.push(project),
                        Err(e) => eprintln!("Failed to extract trashed project info: {}", e),
                    }
                }
            }
        }
    }

    // Sort by deleted_at descending
    projects.sort_by(|a, b| b.deleted_at.cmp(&a.deleted_at));

    Ok(projects)
}

#[command]
pub async fn empty_trash(app: AppHandle) -> Result<(), String> {
    let base_path = get_base_path_from_store(&app);
    let trash_path = base_path.join("trash");

    if !trash_path.exists() {
        return Ok(());
    }

    let entries = fs::read_dir(&trash_path)
        .map_err(|e| format!("Failed to read trash directory: {}", e))?;

    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();

        if path.is_dir() {
            fs::remove_dir_all(&path)
                .map_err(|e| format!("Failed to delete project: {}", e))?;
        }
    }

    Ok(())
}

#[command(rename_all = "camelCase")]
pub async fn rename_project(session_id: String, new_name: String, app: AppHandle) -> Result<(), String> {
    let base_path = get_base_path_from_store(&app);
    let session_path = base_path.join(&session_id);

    if !session_path.exists() {
        return Err(format!("Project not found: {}", session_id));
    }

    let flowscriber_path = session_path.join("flowscriber");
    fs::create_dir_all(&flowscriber_path)
        .map_err(|e| format!("Failed to create flowscriber directory: {}", e))?;

    let project_json_path = flowscriber_path.join("project.json");
    let metadata = ProjectMetadata { name: new_name };

    let json = serde_json::to_string_pretty(&metadata)
        .map_err(|e| format!("Failed to serialize metadata: {}", e))?;

    fs::write(&project_json_path, json)
        .map_err(|e| format!("Failed to write project.json: {}", e))?;

    Ok(())
}

fn extract_project_info(session_path: &PathBuf) -> Result<Project, String> {
    let session_id = session_path
        .file_name()
        .and_then(|n| n.to_str())
        .ok_or("Invalid session directory name")?
        .to_string();

    // Load name from project.json or generate default
    let name = load_project_name(session_path, &session_id);

    // Get created_at
    let metadata = fs::metadata(session_path)
        .map_err(|e| format!("Failed to get metadata: {}", e))?;
    let created_at = metadata
        .created()
        .map_err(|e| format!("Failed to get created time: {}", e))?;
    let created_at: DateTime<Utc> = created_at.into();
    let created_at = created_at.to_rfc3339();

    // Get thumbnail path (optional)
    let thumbnail_path = find_first_thumbnail(session_path).unwrap_or_default();

    // Get frame count and duration
    let (frame_count, duration) = get_session_stats(session_path).unwrap_or((0, 0.0));

    Ok(Project {
        session_id,
        name,
        created_at,
        thumbnail_path,
        frame_count,
        duration,
    })
}

fn load_project_name(session_path: &PathBuf, session_id: &str) -> String {
    let project_json_path = session_path.join("flowscriber").join("project.json");

    if project_json_path.exists() {
        if let Ok(content) = fs::read_to_string(&project_json_path) {
            if let Ok(metadata) = serde_json::from_str::<ProjectMetadata>(&content) {
                return metadata.name;
            }
        }
    }

    // Generate default name from session_id
    format_session_name(session_id)
}

fn format_session_name(session_id: &str) -> String {
    // session_20251109_080417 → Recording 2025-11-09 08:04
    if let Some(date_time) = session_id.strip_prefix("session_") {
        if date_time.len() >= 15 {
            let date = &date_time[0..8];
            let time = &date_time[9..15];

            let year = &date[0..4];
            let month = &date[4..6];
            let day = &date[6..8];
            let hour = &time[0..2];
            let minute = &time[2..4];

            return format!("Recording {}-{}-{} {}:{}", year, month, day, hour, minute);
        }
    }

    format!("Recording {}", session_id)
}

fn find_first_thumbnail(session_path: &PathBuf) -> Result<String, String> {
    let thumbnail_dir = session_path.join("flowscriber").join("thumbnails");

    eprintln!("Looking for thumbnails in: {:?}", thumbnail_dir);

    if !thumbnail_dir.exists() {
        eprintln!("Thumbnail directory not found");
        return Err("Thumbnail directory not found".to_string());
    }

    let mut thumbnails: Vec<_> = fs::read_dir(&thumbnail_dir)
        .map_err(|e| e.to_string())?
        .filter_map(|e| e.ok())
        .filter(|e| {
            e.path()
                .extension()
                .and_then(|ext| ext.to_str())
                .map(|ext| ext == "png")
                .unwrap_or(false)
        })
        .collect();

    eprintln!("Found {} thumbnails", thumbnails.len());

    thumbnails.sort_by_key(|e| e.file_name());

    let result = thumbnails
        .first()
        .and_then(|e| e.path().to_str().map(|s| s.to_string()))
        .ok_or("No thumbnails found".to_string());

    eprintln!("First thumbnail: {:?}", result);
    result
}

fn get_session_stats(session_path: &PathBuf) -> Result<(usize, f64), String> {
    let edits_path = session_path.join("flowscriber").join("edits.json");

    if edits_path.exists() {
        let content = fs::read_to_string(&edits_path)
            .map_err(|e| format!("Failed to read edits.json: {}", e))?;
        let edits: SessionEdits = serde_json::from_str(&content)
            .map_err(|e| format!("Failed to parse edits.json: {}", e))?;

        let frame_count = edits.frames.iter().filter(|f| !f.deleted).count();
        let duration = edits
            .frames
            .iter()
            .filter(|f| !f.deleted)
            .map(|f| f.adjusted_timestamp)
            .max_by(|a, b| a.partial_cmp(b).unwrap())
            .unwrap_or(0.0);

        Ok((frame_count, duration))
    } else {
        // Fallback to clicks.json
        let clicks_path = session_path.join("flowscriber").join("clicks.json");

        if clicks_path.exists() {
            let content = fs::read_to_string(&clicks_path)
                .map_err(|e| format!("Failed to read clicks.json: {}", e))?;
            let clicks: Vec<ClickEvent> = serde_json::from_str(&content)
                .map_err(|e| format!("Failed to parse clicks.json: {}", e))?;

            let frame_count = clicks.len();
            let duration = clicks
                .iter()
                .map(|c| c.relative_time)
                .max_by(|a, b| a.partial_cmp(b).unwrap())
                .unwrap_or(0.0);

            Ok((frame_count, duration))
        } else {
            Ok((0, 0.0))
        }
    }
}

fn extract_trashed_project_info(session_path: &PathBuf) -> Result<TrashedProject, String> {
    let session_id = session_path
        .file_name()
        .and_then(|n| n.to_str())
        .ok_or("Invalid session directory name")?
        .to_string();

    // Load name
    let name = load_project_name(session_path, &session_id);

    // Load metadata
    let metadata_path = session_path.join("flowscriber").join(".trash_metadata.json");
    let deleted_at = if metadata_path.exists() {
        let content = fs::read_to_string(&metadata_path)
            .map_err(|e| format!("Failed to read metadata: {}", e))?;
        let metadata: TrashMetadata = serde_json::from_str(&content)
            .map_err(|e| format!("Failed to parse metadata: {}", e))?;
        metadata.deleted_at
    } else {
        // Fallback to directory modified time
        let metadata = fs::metadata(session_path)
            .map_err(|e| format!("Failed to get metadata: {}", e))?;
        let modified: DateTime<Utc> = metadata.modified()
            .map_err(|e| format!("Failed to get modified time: {}", e))?
            .into();
        modified.to_rfc3339()
    };

    // Get thumbnail, frame count, duration
    let thumbnail_path = find_first_thumbnail(session_path).unwrap_or_default();
    let (frame_count, duration) = get_session_stats(session_path).unwrap_or((0, 0.0));

    Ok(TrashedProject {
        session_id,
        name,
        deleted_at,
        thumbnail_path,
        frame_count,
        duration,
    })
}
