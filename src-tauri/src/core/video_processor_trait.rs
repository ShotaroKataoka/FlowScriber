use std::path::Path;
use anyhow::Result;

/// Platform-independent video processing interface
pub trait VideoProcessor: Send + Sync {
    /// Extract a frame from video at specified timestamp
    /// 
    /// # Arguments
    /// * `video_path` - Path to video file
    /// * `timestamp` - Time in seconds
    /// * `output_path` - Path to save extracted frame (PNG)
    fn extract_frame(
        &self,
        video_path: &Path,
        timestamp: f64,
        output_path: &Path
    ) -> Result<()>;
}
