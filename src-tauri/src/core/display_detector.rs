use anyhow::Result;
use serde::{Deserialize, Serialize};
use std::ffi::{CStr, CString};
use std::os::raw::c_char;
use std::sync::{Arc, Mutex};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DisplayInfo {
    pub id: String,
    pub width: u32,
    pub height: u32,
    pub x: f64,  // ディスプレイ内相対座標
    pub y: f64,  // ディスプレイ内相対座標
}

pub struct DisplayDetector;

impl DisplayDetector {
    /// グローバル座標からディスプレイ情報を取得
    #[cfg(target_os = "macos")]
    pub fn get_display_at_point(global_x: f64, global_y: f64) -> Result<DisplayInfo> {
        extern "C" {
            fn swift_get_display_at_point(
                x: f64,
                y: f64,
                callback: extern "C" fn(*const c_char),
            );
        }

        let result: Arc<Mutex<Option<String>>> = Arc::new(Mutex::new(None));
        let result_clone = Arc::clone(&result);

        extern "C" fn callback(json_ptr: *const c_char) {
            // This will be set by the closure below
        }

        // Use a different approach: synchronous call with return value
        // Since Swift callback is synchronous, we can use a simpler pattern
        
        let json_result = Arc::new(Mutex::new(String::new()));
        let json_clone = Arc::clone(&json_result);
        
        // Create a wrapper that captures the Arc
        let callback_wrapper = move |json_ptr: *const c_char| {
            unsafe {
                if !json_ptr.is_null() {
                    let c_str = CStr::from_ptr(json_ptr);
                    if let Ok(s) = c_str.to_str() {
                        *json_clone.lock().unwrap() = s.to_string();
                    }
                }
            }
        };
        
        // Call Swift function (synchronous)
        unsafe {
            // We need a different approach - use a static callback
            static mut CALLBACK_RESULT: Option<String> = None;
            
            extern "C" fn static_callback(json_ptr: *const c_char) {
                unsafe {
                    if !json_ptr.is_null() {
                        let c_str = CStr::from_ptr(json_ptr);
                        if let Ok(s) = c_str.to_str() {
                            CALLBACK_RESULT = Some(s.to_string());
                        }
                    }
                }
            }
            
            CALLBACK_RESULT = None;
            swift_get_display_at_point(global_x, global_y, static_callback);
            
            if let Some(json_str) = CALLBACK_RESULT.take() {
                let info: DisplayInfo = serde_json::from_str(&json_str)?;
                return Ok(info);
            }
        }
        
        anyhow::bail!("Failed to get display info")
    }
    
    #[cfg(not(target_os = "macos"))]
    pub fn get_display_at_point(_global_x: f64, _global_y: f64) -> Result<DisplayInfo> {
        anyhow::bail!("Display detection is only supported on macOS")
    }
}
