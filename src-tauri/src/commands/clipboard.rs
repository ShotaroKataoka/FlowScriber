use tauri::command;
use tauri_plugin_clipboard_manager::ClipboardExt;
use base64::{Engine as _, engine::general_purpose};
use image::ImageReader;
use std::io::Cursor;

#[command]
pub async fn copy_frame_to_clipboard(
    app: tauri::AppHandle,
    image_data: String,
) -> Result<(), String> {
    // Decode base64 to bytes
    let png_bytes = general_purpose::STANDARD
        .decode(&image_data)
        .map_err(|e| format!("Failed to decode image: {}", e))?;
    
    // Decode PNG to RGBA
    let img = ImageReader::new(Cursor::new(png_bytes))
        .with_guessed_format()
        .map_err(|e| format!("Failed to guess image format: {}", e))?
        .decode()
        .map_err(|e| format!("Failed to decode PNG: {}", e))?;
    
    let rgba = img.to_rgba8();
    let (width, height) = rgba.dimensions();
    let bytes = rgba.into_raw();
    
    // Create tauri::image::Image
    let tauri_image = tauri::image::Image::new(&bytes, width, height);
    
    // Write to clipboard
    app.clipboard()
        .write_image(&tauri_image)
        .map_err(|e| format!("Failed to write to clipboard: {}", e))?;
    
    Ok(())
}
