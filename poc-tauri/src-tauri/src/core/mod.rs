pub mod recorder;
pub mod click_detector;
pub mod session_manager;
pub mod video_processor;
pub mod pptx_generator;

// Platform abstraction
mod recorder_trait;

#[cfg(target_os = "macos")]
mod recorder_macos;

#[cfg(target_os = "macos")]
pub use recorder_macos::MacOSRecorder as PlatformRecorder;

// Re-export trait
pub use recorder_trait::ScreenRecorder as ScreenRecorderTrait;


