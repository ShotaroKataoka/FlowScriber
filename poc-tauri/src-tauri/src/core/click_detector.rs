use crate::models::click::ClickEvent;
use anyhow::Result;
use mouce::common::{MouseButton, MouseEvent};
use mouce::{Mouse, MouseActions};
use std::sync::{Arc, Mutex};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Emitter};

pub struct ClickDetector {
    clicks: Arc<Mutex<Vec<ClickEvent>>>,
    is_detecting: Arc<Mutex<bool>>,
    recording_start_time: Arc<Mutex<Option<f64>>>,
    app_handle: Option<AppHandle>,
}

impl ClickDetector {
    pub fn new() -> Self {
        Self {
            clicks: Arc::new(Mutex::new(Vec::new())),
            is_detecting: Arc::new(Mutex::new(false)),
            recording_start_time: Arc::new(Mutex::new(None)),
            app_handle: None,
        }
    }

    pub fn set_app_handle(&mut self, handle: AppHandle) {
        self.app_handle = Some(handle);
    }

    pub fn start(&self) -> Result<()> {
        self.start_with_time(0.0)
    }

    pub fn start_with_time(&self, start_time: f64) -> Result<()> {
        // Wait for previous detection to fully stop
        for _ in 0..20 {
            let is_detecting = self.is_detecting.lock().unwrap();
            if !*is_detecting {
                break;
            }
            drop(is_detecting);
            std::thread::sleep(std::time::Duration::from_millis(50));
        }

        let mut is_detecting = self.is_detecting.lock().unwrap();
        if *is_detecting {
            return Err(anyhow::anyhow!("Already detecting"));
        }
        *is_detecting = true;
        drop(is_detecting);

        *self.recording_start_time.lock().unwrap() = Some(start_time);
        self.clicks.lock().unwrap().clear();

        let clicks = Arc::clone(&self.clicks);
        let is_detecting_clone = Arc::clone(&self.is_detecting);
        let recording_start_time = Arc::clone(&self.recording_start_time);
        let app_handle = self.app_handle.clone();

        std::thread::spawn(move || {
            let mouse = Mouse::new();
            
            let clicks_inner = Arc::clone(&clicks);
            let is_detecting_inner = Arc::clone(&is_detecting_clone);
            let recording_start_time_inner = Arc::clone(&recording_start_time);
            let app_handle_inner = app_handle.clone();
            
            let callback = Box::new(move |event: &MouseEvent| {
                if !*is_detecting_inner.lock().unwrap() {
                    return;
                }

                if let MouseEvent::Press(_button) = event {
                    // Get current mouse position
                    let mouse_temp = Mouse::new();
                    let position = match mouse_temp.get_position() {
                        Ok(pos) => pos,
                        Err(_) => return,
                    };

                    let timestamp = SystemTime::now()
                        .duration_since(UNIX_EPOCH)
                        .unwrap()
                        .as_millis() as u64;

                    let start_time = recording_start_time_inner.lock().unwrap().unwrap_or(0.0);
                    let current_time = timestamp as f64 / 1000.0;
                    let relative_time = current_time - start_time;

                    let click = ClickEvent::new(
                        timestamp,
                        relative_time,
                        position.0 as f64,
                        position.1 as f64,
                    );
                    clicks_inner.lock().unwrap().push(click);

                    // Emit event to frontend
                    let click_count = clicks_inner.lock().unwrap().len();
                    if let Some(handle) = &app_handle_inner {
                        let _ = handle.emit("click-detected", serde_json::json!({
                            "click_count": click_count
                        }));
                    }
                }
            });

            let mut mouse_mut = mouse;
            if let Err(e) = mouse_mut.hook(callback) {
                eprintln!("Error hooking mouse events: {:?}", e);
                return;
            }

            // Keep thread alive while detecting
            while *is_detecting_clone.lock().unwrap() {
                std::thread::sleep(std::time::Duration::from_millis(100));
            }

            let _ = mouse_mut.unhook_all();
        });

        Ok(())
    }

    pub fn stop(&self) -> Result<Vec<ClickEvent>> {
        let mut is_detecting = self.is_detecting.lock().unwrap();
        if !*is_detecting {
            return Err(anyhow::anyhow!("Not detecting"));
        }
        *is_detecting = false;
        drop(is_detecting);

        // Wait for thread to fully stop and unhook
        std::thread::sleep(std::time::Duration::from_millis(150));

        let clicks = self.clicks.lock().unwrap().clone();
        Ok(clicks)
    }

    pub fn get_click_count(&self) -> usize {
        self.clicks.lock().unwrap().len()
    }
}
