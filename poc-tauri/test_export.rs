use std::fs;
use std::path::PathBuf;

#[derive(serde::Deserialize)]
struct FrameEdit {
    frame_id: String,
    original_timestamp: Option<f64>,
    adjusted_timestamp: f64,
    deleted: bool,
}

#[derive(serde::Deserialize)]
struct SessionEdits {
    frames: Vec<FrameEdit>,
}

fn main() {
    let session_id = "session_20251110_132433";
    let home_dir = dirs::home_dir().unwrap();
    let session_dir = home_dir
        .join("Movies")
        .join("FlowScriber")
        .join(session_id);

    println!("Session dir: {:?}", session_dir);

    // Read edits.json
    let edits_path = session_dir.join("flowscriber/edits.json");
    let edits_content = fs::read_to_string(&edits_path).unwrap();
    let edits: SessionEdits = serde_json::from_str(&edits_content).unwrap();

    println!("Loaded {} frames", edits.frames.len());

    // Get thumbnails
    let thumbnails: Vec<PathBuf> = edits
        .frames
        .iter()
        .filter(|f| !f.deleted)
        .map(|f| {
            session_dir.join(format!(
                "flowscriber/thumbnails/thumb_frame_{:.3}.png",
                f.adjusted_timestamp
            ))
        })
        .collect();

    println!("Thumbnails:");
    for (i, thumb) in thumbnails.iter().enumerate() {
        println!("  {}: {:?} (exists: {})", i, thumb, thumb.exists());
    }

    println!("\nAll thumbnails exist: {}", thumbnails.iter().all(|t| t.exists()));
}
