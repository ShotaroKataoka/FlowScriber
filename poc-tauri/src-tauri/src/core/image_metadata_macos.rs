use std::ffi::{CStr, CString};
use std::os::raw::c_char;
use std::path::Path;
use anyhow::{Context, Result};
use super::image_metadata_trait::ImageMetadata;

extern "C" {
    fn swift_get_dimensions(
        path: *const c_char,
        width_out: *mut i32,
        height_out: *mut i32,
        error_out: *mut *mut c_char,
    ) -> bool;
    
    fn swift_free_string(ptr: *mut c_char);
}

pub struct MacOSImageMetadata;

impl MacOSImageMetadata {
    pub fn new() -> Self {
        Self
    }
}

impl ImageMetadata for MacOSImageMetadata {
    fn get_dimensions(&self, path: &Path) -> Result<(u32, u32)> {
        let path_str = CString::new(path.to_string_lossy().as_ref())
            .context("Invalid path")?;
        
        let mut width: i32 = 0;
        let mut height: i32 = 0;
        let mut error_ptr: *mut c_char = std::ptr::null_mut();
        
        let success = unsafe {
            swift_get_dimensions(
                path_str.as_ptr(),
                &mut width,
                &mut height,
                &mut error_ptr,
            )
        };
        
        if success {
            Ok((width as u32, height as u32))
        } else {
            let error_msg = if !error_ptr.is_null() {
                let msg = unsafe { CStr::from_ptr(error_ptr).to_string_lossy().into_owned() };
                unsafe { swift_free_string(error_ptr) };
                msg
            } else {
                "Unknown error".to_string()
            };
            
            anyhow::bail!("Failed to get dimensions: {}", error_msg)
        }
    }
}

unsafe impl Send for MacOSImageMetadata {}
unsafe impl Sync for MacOSImageMetadata {}
