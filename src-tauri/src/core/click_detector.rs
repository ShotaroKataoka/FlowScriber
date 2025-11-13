use crate::models::click::ClickEvent;
use anyhow::Result;
use mouce::common::{MouseButton, MouseEvent};
use mouce::{Mouse, MouseActions};
use std::sync::{Arc, Mutex};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Emitter};
use tauri_plugin_store::StoreExt;

pub struct ClickDetector {
    clicks: Arc<Mutex<Vec<ClickEvent>>>,
    is_recording: Arc<Mutex<bool>>,
    recording_start_time: Arc<Mutex<Option<f64>>>,
    recording_display_id: Arc<Mutex<Option<String>>>,
    app_handle: Option<AppHandle>,
    hook_started: Arc<Mutex<bool>>,
}

impl ClickDetector {
    pub fn new() -> Self {
        Self {
            clicks: Arc::new(Mutex::new(Vec::new())),
            is_recording: Arc::new(Mutex::new(false)),
            recording_start_time: Arc::new(Mutex::new(None)),
            recording_display_id: Arc::new(Mutex::new(None)),
            app_handle: None,
            hook_started: Arc::new(Mutex::new(false)),
        }
    }

    pub fn set_app_handle(&mut self, handle: AppHandle) {
        self.app_handle = Some(handle);
    }

    pub fn get_click_count(&self) -> usize {
        self.clicks.lock().unwrap().len()
    }

    /// Start global mouse hook (called once at app startup)
    pub fn start_global_hook(&self) -> Result<()> {
        let mut hook_started = self.hook_started.lock().unwrap();
        if *hook_started {
            return Ok(()); // Already started
        }
        *hook_started = true;
        drop(hook_started);

        let clicks = Arc::clone(&self.clicks);
        let is_recording = Arc::clone(&self.is_recording);
        let recording_start_time = Arc::clone(&self.recording_start_time);
        let recording_display_id = Arc::clone(&self.recording_display_id);
        let app_handle = self.app_handle.clone();

        std::thread::spawn(move || {
            let mut manager = Mouse::new();
            
            let clicks_inner = Arc::clone(&clicks);
            let is_recording_inner = Arc::clone(&is_recording);
            let recording_start_time_inner = Arc::clone(&recording_start_time);
            let recording_display_id_inner = Arc::clone(&recording_display_id);
            let app_handle_inner = app_handle.clone();
            
            let handler = move |event: &MouseEvent| {
                // Only process if recording
                if !*is_recording_inner.lock().unwrap() {
                    return;
                }

                if let MouseEvent::Press(MouseButton::Left) = event {
                    let mouse_temp = Mouse::new();
                    let position = match mouse_temp.get_position() {
                        Ok(pos) => pos,
                        Err(_) => return,
                    };

                    // Get display info at click position
                    let display_info = match crate::core::display_detector::DisplayDetector::get_display_at_point(
                        position.0 as f64,
                        position.1 as f64
                    ) {
                        Ok(info) => info,
                        Err(e) => {
                            eprintln!("Failed to detect display: {}", e);
                            return;
                        }
                    };

                    let timestamp = SystemTime::now()
                        .duration_since(UNIX_EPOCH)
                        .unwrap()
                        .as_millis() as u64;

                    let start_time = recording_start_time_inner.lock().unwrap().unwrap_or(0.0);
                    let current_time = timestamp as f64 / 1000.0;
                    let relative_time = current_time - start_time;

                    let click = ClickEvent::new_with_display(
                        timestamp,
                        relative_time,
                        display_info.x,
                        display_info.y,
                        display_info.id.clone(),
                        display_info.width,
                        display_info.height,
                    );
                    clicks_inner.lock().unwrap().push(click);

                    // Emit event to frontend (filtered by recording display)
                    if let Some(handle) = &app_handle_inner {
                        let rec_display_id = recording_display_id_inner.lock().unwrap().clone();
                        
                        // Load includeExternalClicks setting
                        let include_external = if let Ok(store) = handle.store("settings.json") {
                            store.get("includeExternalClicks")
                                .and_then(|v| v.as_bool())
                                .unwrap_or(false)
                        } else {
                            false
                        };
                        
                        // Count clicks based on setting
                        let click_count = if include_external {
                            // Include all clicks
                            clicks_inner.lock().unwrap().len()
                        } else if let Some(ref rec_id) = rec_display_id {
                            // Only count clicks on recording display
                            clicks_inner.lock().unwrap()
                                .iter()
                                .filter(|c| &c.display_id == rec_id)
                                .count()
                        } else {
                            // No recording display ID, count all
                            clicks_inner.lock().unwrap().len()
                        };
                        
                        let _ = handle.emit("click-detected", serde_json::json!({
                            "click_count": click_count
                        }));
                    }
                }
            };

            let _ = manager.hook(Box::new(handler));
        });

        Ok(())
    }

    /// Start recording (called when recording starts)
    pub fn start_recording(&self, start_time: f64, recording_display_id: String) {
        *self.is_recording.lock().unwrap() = true;
        *self.recording_start_time.lock().unwrap() = Some(start_time);
        *self.recording_display_id.lock().unwrap() = Some(recording_display_id);
        self.clicks.lock().unwrap().clear();
    }

    /// Stop recording and return clicks (called when recording stops)
    pub fn stop_recording(&self) -> Result<Vec<ClickEvent>> {
        *self.is_recording.lock().unwrap() = false;
        let clicks = self.clicks.lock().unwrap().clone();
        Ok(clicks)
    }
}
