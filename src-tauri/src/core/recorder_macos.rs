use crate::core::recorder_trait::ScreenRecorder;
use crate::models::recording::{RecordingState, RecordingResult};
use anyhow::{Context, Result};
use std::ffi::CString;
use std::os::raw::c_void;
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};

extern "C" {
    fn swift_recorder_create(output_path: *const i8, width: i32, height: i32, fps: i32, bitrate: i32) -> *mut c_void;
    fn swift_recorder_create_with_display(output_path: *const i8, width: i32, height: i32, fps: i32, bitrate: i32, display_id: *const i8, start_time: f64) -> *mut c_void;
    fn swift_recorder_start(handle: *mut c_void) -> bool;
    fn swift_recorder_stop(handle: *mut c_void) -> bool;
    fn swift_recorder_destroy(handle: *mut c_void);
}

pub struct MacOSRecorder {
    swift_handle: *mut c_void,
    state: RecordingState,
    output_dir: PathBuf,
    start_time: Option<u64>,
    current_file: Option<PathBuf>,
    display_id: Option<String>,
    display_width: Option<u32>,
    display_height: Option<u32>,
}

// ✅ Swift handle is thread-safe (managed by Swift runtime)
unsafe impl Send for MacOSRecorder {}
unsafe impl Sync for MacOSRecorder {}

impl ScreenRecorder for MacOSRecorder {
    fn new(output_dir: PathBuf) -> Self {
        Self {
            swift_handle: std::ptr::null_mut(),
            state: RecordingState::Idle,
            output_dir,
            start_time: None,
            current_file: None,
            display_id: None,
            display_width: None,
            display_height: None,
        }
    }

    fn set_output_path(&mut self, path: PathBuf) {
        self.output_dir = path;
    }

    fn start(&mut self) -> Result<()> {
        self.start_with_settings(60, "high")
    }

    fn start_with_settings(&mut self, frame_rate: u32, quality: &str) -> Result<()> {
        self.start_with_settings_and_display(frame_rate, quality, None)
    }

    fn start_with_settings_and_display(&mut self, frame_rate: u32, quality: &str, display_id: Option<String>) -> Result<()> {
        if self.is_recording() {
            anyhow::bail!("Already recording");
        }

        std::fs::create_dir_all(&self.output_dir)
            .context("Failed to create output directory")?;

        let file_path = self.output_dir.join("recording.mp4");
        let path_cstr = CString::new(file_path.to_str().unwrap())
            .context("Failed to create CString")?;

        // Map quality to bitrate
        let bitrate = match quality {
            "high" => 10_000_000,
            "medium" => 5_000_000,
            "low" => 2_000_000,
            _ => 5_000_000,
        };

        // Store display_id for later use
        self.display_id = display_id.clone();
        
        // Get display dimensions
        if let Some(ref id) = display_id {
            use crate::core::display_manager::DisplayManager;
            if let Ok(displays) = DisplayManager::list_displays() {
                if let Some(display) = displays.iter().find(|d| &d.id == id) {
                    self.display_width = Some(display.width);
                    self.display_height = Some(display.height);
                }
            }
        }

        // Create display_id CString if provided
        let display_id_cstr = display_id.as_ref()
            .map(|id| CString::new(id.as_str()).ok())
            .flatten();
        let display_id_ptr = display_id_cstr.as_ref()
            .map(|s| s.as_ptr())
            .unwrap_or(std::ptr::null());

        // Get recording start time
        let start_time = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_secs_f64();

        unsafe {
            self.swift_handle = swift_recorder_create_with_display(
                path_cstr.as_ptr(),
                0,  // Auto-detect display width
                0,  // Auto-detect display height
                frame_rate as i32,
                bitrate,
                display_id_ptr,
                start_time
            );
            
            if self.swift_handle.is_null() {
                anyhow::bail!("Failed to create Swift recorder");
            }

            if !swift_recorder_start(self.swift_handle) {
                swift_recorder_destroy(self.swift_handle);
                self.swift_handle = std::ptr::null_mut();
                anyhow::bail!("Failed to start recording");
            }
        }

        let start_time = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_millis() as u64;

        self.start_time = Some(start_time);
        self.current_file = Some(file_path);
        self.state = RecordingState::Recording { start_time };

        Ok(())
    }

    fn stop(&mut self) -> Result<RecordingResult> {
        if !self.is_recording() {
            anyhow::bail!("Not recording");
        }

        unsafe {
            if !swift_recorder_stop(self.swift_handle) {
                anyhow::bail!("Failed to stop recording");
            }
            swift_recorder_destroy(self.swift_handle);
            self.swift_handle = std::ptr::null_mut();
        }

        let duration_ms = if let Some(start_time) = self.start_time {
            let now = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_millis() as u64;
            now - start_time
        } else {
            0
        };

        let file_path = self.current_file.take()
            .ok_or_else(|| anyhow::anyhow!("No recording file"))?;

        // Wait for file
        use std::time::Duration;
        use std::thread;
        
        for _ in 0..30 {
            if file_path.exists() && file_path.metadata()?.len() > 0 {
                break;
            }
            thread::sleep(Duration::from_millis(100));
        }
        
        if !file_path.exists() {
            anyhow::bail!("Recording file was not created: {:?}", file_path);
        }

        self.state = RecordingState::Idle;
        self.start_time = None;
        let display_id = self.display_id.take();
        let display_width = self.display_width.take();
        let display_height = self.display_height.take();

        Ok(RecordingResult {
            file_path,
            duration_ms,
            display_id,
            display_width,
            display_height,
        })
    }

    fn is_recording(&self) -> bool {
        matches!(self.state, RecordingState::Recording { .. })
    }
}

impl Drop for MacOSRecorder {
    fn drop(&mut self) {
        if !self.swift_handle.is_null() {
            unsafe {
                let _ = swift_recorder_stop(self.swift_handle);
                swift_recorder_destroy(self.swift_handle);
            }
        }
    }
}
