use std::ffi::{CStr, CString};
use std::os::raw::c_char;
use std::path::Path;
use anyhow::{Context, Result};
use super::video_processor_trait::VideoProcessor;

extern "C" {
    fn swift_extract_frame(
        video_path: *const c_char,
        timestamp: f64,
        output_path: *const c_char,
        error_out: *mut *mut c_char,
    ) -> bool;
    
    fn swift_free_string(ptr: *mut c_char);
}

pub struct MacOSVideoProcessor;

impl MacOSVideoProcessor {
    pub fn new() -> Self {
        Self
    }
}

impl VideoProcessor for MacOSVideoProcessor {
    fn extract_frame(
        &self,
        video_path: &Path,
        timestamp: f64,
        output_path: &Path
    ) -> Result<()> {
        let video_path_str = CString::new(video_path.to_string_lossy().as_ref())
            .context("Invalid video path")?;
        let output_path_str = CString::new(output_path.to_string_lossy().as_ref())
            .context("Invalid output path")?;
        
        let mut error_ptr: *mut c_char = std::ptr::null_mut();
        
        let success = unsafe {
            swift_extract_frame(
                video_path_str.as_ptr(),
                timestamp,
                output_path_str.as_ptr(),
                &mut error_ptr,
            )
        };
        
        if success {
            Ok(())
        } else {
            let error_msg = if !error_ptr.is_null() {
                let msg = unsafe { CStr::from_ptr(error_ptr).to_string_lossy().into_owned() };
                unsafe { swift_free_string(error_ptr) };
                msg
            } else {
                "Unknown error".to_string()
            };
            
            anyhow::bail!("Failed to extract frame: {}", error_msg)
        }
    }
}

unsafe impl Send for MacOSVideoProcessor {}
unsafe impl Sync for MacOSVideoProcessor {}
