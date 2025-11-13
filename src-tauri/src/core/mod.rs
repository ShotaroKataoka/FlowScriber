pub mod recorder;
pub mod click_detector;
pub mod display_detector;
pub mod session_manager;
pub mod video_processor;
pub mod pptx_generator;
pub mod display_manager;

// Platform abstraction - Recording
mod recorder_trait;

#[cfg(target_os = "macos")]
mod recorder_macos;

#[cfg(target_os = "macos")]
pub use recorder_macos::MacOSRecorder as PlatformRecorder;

pub use recorder_trait::ScreenRecorder as ScreenRecorderTrait;

// Platform abstraction - Video Processing
mod video_processor_trait;
mod image_metadata_trait;

#[cfg(target_os = "macos")]
mod video_processor_macos;
#[cfg(target_os = "macos")]
mod image_metadata_macos;

#[cfg(target_os = "macos")]
pub use video_processor_macos::MacOSVideoProcessor as PlatformVideoProcessor;
#[cfg(target_os = "macos")]
pub use image_metadata_macos::MacOSImageMetadata as PlatformImageMetadata;

pub use video_processor_trait::VideoProcessor as VideoProcessorTrait;
pub use image_metadata_trait::ImageMetadata as ImageMetadataTrait;


