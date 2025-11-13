use serde::{Deserialize, Serialize};
use thiserror::Error;

#[cfg(target_os = "macos")]
use objc::class;

#[derive(Error, Debug)]
pub enum DisplayError {
    #[error("Failed to get displays: {0}")]
    GetDisplaysFailed(String),
    
    #[error("Failed to capture preview: {0}")]
    CapturePreviewFailed(String),
    
    #[error("Display not found: {0}")]
    DisplayNotFound(String),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Display {
    pub id: String,
    pub name: String,
    pub width: u32,
    pub height: u32,
    pub is_main: bool,
}

pub struct DisplayManager;

impl DisplayManager {
    pub fn new() -> Self {
        Self
    }
    
    /// Get all available displays
    pub fn list_displays() -> Result<Vec<Display>, DisplayError> {
        #[cfg(target_os = "macos")]
        {
            Self::list_displays_macos()
        }
        
        #[cfg(not(target_os = "macos"))]
        {
            Err(DisplayError::GetDisplaysFailed(
                "Display detection is only supported on macOS".to_string()
            ))
        }
    }
    
    #[cfg(target_os = "macos")]
    fn list_displays_macos() -> Result<Vec<Display>, DisplayError> {
        use cocoa::appkit::NSScreen;
        use cocoa::base::{id, nil};
        use cocoa::foundation::{NSArray, NSString};
        use objc::{msg_send, sel, sel_impl};
        
        unsafe {
            let screens: id = msg_send![class!(NSScreen), screens];
            if screens == nil {
                return Err(DisplayError::GetDisplaysFailed(
                    "Failed to get NSScreen.screens".to_string()
                ));
            }
            
            let count: usize = msg_send![screens, count];
            let mut displays = Vec::new();
            
            // Get main screen for comparison
            let main_screen: id = msg_send![class!(NSScreen), mainScreen];
            
            for i in 0..count {
                let screen: id = msg_send![screens, objectAtIndex: i];
                
                // Get frame
                let frame: cocoa::foundation::NSRect = msg_send![screen, frame];
                
                // Get device description
                let device_desc: id = msg_send![screen, deviceDescription];
                let screen_number_key = NSString::alloc(nil).init_str("NSScreenNumber");
                let screen_number: id = msg_send![device_desc, objectForKey: screen_number_key];
                let display_id: u32 = msg_send![screen_number, unsignedIntValue];
                
                // Check if main screen
                let is_main = screen == main_screen;
                
                displays.push(Display {
                    id: display_id.to_string(),
                    name: if is_main {
                        format!("Display {} (Main)", i + 1)
                    } else {
                        format!("Display {}", i + 1)
                    },
                    width: frame.size.width as u32,
                    height: frame.size.height as u32,
                    is_main,
                });
            }
            
            Ok(displays)
        }
    }
    
    /// Capture display preview (low-res screenshot)
    pub fn capture_display_preview(&self, display_id: &str) -> Result<Vec<u8>, DisplayError> {
        #[cfg(target_os = "macos")]
        {
            self.capture_display_preview_macos(display_id)
        }
        
        #[cfg(not(target_os = "macos"))]
        {
            Err(DisplayError::CapturePreviewFailed(
                "Display preview is only supported on macOS".to_string()
            ))
        }
    }
    
    #[cfg(target_os = "macos")]
    fn capture_display_preview_macos(&self, display_id: &str) -> Result<Vec<u8>, DisplayError> {
        use std::ffi::CString;
        use std::os::raw::c_char;
        
        extern "C" {
            fn swift_capture_display_thumbnail(display_id: *const c_char, output_path: *const c_char) -> bool;
        }
        
        let temp_path = format!("/tmp/flowscriber_preview_{}.png", display_id);
        
        let display_id_cstr = CString::new(display_id)
            .map_err(|e| DisplayError::CapturePreviewFailed(e.to_string()))?;
        let path_cstr = CString::new(temp_path.as_str())
            .map_err(|e| DisplayError::CapturePreviewFailed(e.to_string()))?;
        
        let success = unsafe {
            swift_capture_display_thumbnail(display_id_cstr.as_ptr(), path_cstr.as_ptr())
        };
        
        if !success {
            return Err(DisplayError::CapturePreviewFailed(
                "Swift thumbnail capture failed".to_string()
            ));
        }
        
        // Read the thumbnail
        let buffer = std::fs::read(&temp_path)
            .map_err(|e| DisplayError::CapturePreviewFailed(e.to_string()))?;
        
        // Cleanup
        let _ = std::fs::remove_file(&temp_path);
        
        Ok(buffer)
    }
}
