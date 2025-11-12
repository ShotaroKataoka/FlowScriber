use std::path::Path;
use anyhow::Result;

/// Platform-independent image metadata interface
pub trait ImageMetadata: Send + Sync {
    /// Get image/video dimensions
    /// 
    /// # Arguments
    /// * `path` - Path to image or video file
    /// 
    /// # Returns
    /// * `(width, height)` in pixels
    fn get_dimensions(&self, path: &Path) -> Result<(u32, u32)>;
}
