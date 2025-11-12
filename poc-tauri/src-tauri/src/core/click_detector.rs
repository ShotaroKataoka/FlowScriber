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
        println!("[ClickDetector] Creating new instance");
        Self {
            clicks: Arc::new(Mutex::new(Vec::new())),
            is_detecting: Arc::new(Mutex::new(false)),
            recording_start_time: Arc::new(Mutex::new(None)),
            app_handle: None,
        }
    }

    pub fn set_app_handle(&mut self, handle: AppHandle) {
        println!("[ClickDetector] Setting app handle");
        self.app_handle = Some(handle);
    }

    pub fn start(&self) -> Result<()> {
        self.start_with_time(0.0)
    }

    pub fn start_with_time(&self, start_time: f64) -> Result<()> {
        println!("[ClickDetector] start_with_time called");
        let mut is_detecting = self.is_detecting.lock().unwrap();
        if *is_detecting {
            return Err(anyhow::anyhow!("Already detecting"));
        }
        *is_detecting = true;

        *self.recording_start_time.lock().unwrap() = Some(start_time);
        self.clicks.lock().unwrap().clear();

        let clicks = Arc::clone(&self.clicks);
        let is_detecting_clone = Arc::clone(&self.is_detecting);
        let recording_start_time = Arc::clone(&self.recording_start_time);
        let app_handle = self.app_handle.clone();

        println!("[ClickDetector] Starting mouse hook thread");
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
                    println!("[ClickDetector] Click detected in callback");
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
                    println!("[ClickDetector] Emitting event, click_count: {}", click_count);
                    if let Some(handle) = &app_handle_inner {
                        let _ = handle.emit("click-detected", serde_json::json!({
                            "click_count": click_count
                        }));
                    }
                }
            });

            let mut mouse_mut = mouse;
            if let Err(e) = mouse_mut.hook(callback) {
                eprintln!("[ClickDetector] Error hooking mouse events: {:?}", e);
                return;
            }
            println!("[ClickDetector] Mouse hook registered");
            println!("[ClickDetector] After hook() call - checking if this prints");

            // Keep thread alive while detecting
            loop {
                let detecting = *is_detecting_clone.lock().unwrap();
                if !detecting {
                    println!("[ClickDetector] is_detecting=false, breaking loop");
                    break;
                }
                std::thread::sleep(std::time::Duration::from_millis(100));
            }

            println!("[ClickDetector] Unhooking mouse");
            let _ = mouse_mut.unhook_all();
            println!("[ClickDetector] Thread exiting");
        });

        Ok(())
    }

    pub fn stop(&self) -> Result<Vec<ClickEvent>> {
        println!("[ClickDetector] stop called");
        let mut is_detecting = self.is_detecting.lock().unwrap();
        if !*is_detecting {
            return Err(anyhow::anyhow!("Not detecting"));
        }
        *is_detecting = false;
        drop(is_detecting);

        // Wait for thread to fully exit (max 200ms)
        println!("[ClickDetector] Waiting for thread to exit...");
        std::thread::sleep(std::time::Duration::from_millis(200));

        let clicks = self.clicks.lock().unwrap().clone();
        println!("[ClickDetector] Stopped, total clicks: {}", clicks.len());
        Ok(clicks)
    }

    pub fn get_click_count(&self) -> usize {
        self.clicks.lock().unwrap().len()
    }
}
