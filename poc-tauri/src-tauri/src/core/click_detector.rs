use crate::models::click::ClickEvent;
use anyhow::Result;
use rdev::{listen, Event, EventType};
use std::sync::{Arc, Mutex};
use std::time::{SystemTime, UNIX_EPOCH};

pub struct ClickDetector {
    clicks: Arc<Mutex<Vec<ClickEvent>>>,
    is_detecting: Arc<Mutex<bool>>,
    last_position: Arc<Mutex<(f64, f64)>>,
    recording_start_time: Arc<Mutex<Option<f64>>>,
}

impl ClickDetector {
    pub fn new() -> Self {
        Self {
            clicks: Arc::new(Mutex::new(Vec::new())),
            is_detecting: Arc::new(Mutex::new(false)),
            last_position: Arc::new(Mutex::new((0.0, 0.0))),
            recording_start_time: Arc::new(Mutex::new(None)),
        }
    }

    pub fn start(&self) -> Result<()> {
        self.start_with_time(0.0)
    }

    pub fn start_with_time(&self, start_time: f64) -> Result<()> {
        let mut is_detecting = self.is_detecting.lock().unwrap();
        if *is_detecting {
            return Err(anyhow::anyhow!("Already detecting"));
        }
        *is_detecting = true;

        // 録画開始時刻を記録
        *self.recording_start_time.lock().unwrap() = Some(start_time);

        // Clear previous clicks
        self.clicks.lock().unwrap().clear();

        let clicks = Arc::clone(&self.clicks);
        let is_detecting = Arc::clone(&self.is_detecting);
        let last_position = Arc::clone(&self.last_position);
        let recording_start_time = Arc::clone(&self.recording_start_time);

        // Spawn listener thread (will be abandoned on stop)
        std::thread::spawn(move || {
            let callback = move |event: Event| {
                if !*is_detecting.lock().unwrap() {
                    return;
                }

                // Filter out keyboard events to prevent macOS crash
                // rdev's keyboard event handling causes TSMGetInputSourceProperty
                // to be called from non-main thread, which crashes on macOS
                match event.event_type {
                    EventType::KeyPress(_) | EventType::KeyRelease(_) => {
                        // Ignore keyboard events
                        return;
                    }
                    _ => {}
                }

                match event.event_type {
                    EventType::MouseMove { x, y } => {
                        *last_position.lock().unwrap() = (x, y);
                    }
                    EventType::ButtonPress(_) => {
                        let timestamp = SystemTime::now()
                            .duration_since(UNIX_EPOCH)
                            .unwrap()
                            .as_millis() as u64;

                        // 相対時刻を計算
                        let start_time = recording_start_time.lock().unwrap().unwrap_or(0.0);
                        let current_time = timestamp as f64 / 1000.0;
                        let relative_time = current_time - start_time;

                        let (x, y) = *last_position.lock().unwrap();
                        let click = ClickEvent::new(timestamp, relative_time, x, y);
                        clicks.lock().unwrap().push(click);
                    }
                    _ => {}
                }
            };

            if let Err(e) = listen(callback) {
                eprintln!("Error in click detection: {:?}", e);
            }
        });

        Ok(())
    }

    pub fn stop(&self) -> Result<Vec<ClickEvent>> {
        let mut is_detecting = self.is_detecting.lock().unwrap();
        if !*is_detecting {
            return Err(anyhow::anyhow!("Not detecting"));
        }
        *is_detecting = false;

        // Return collected clicks
        let clicks = self.clicks.lock().unwrap().clone();
        Ok(clicks)
    }

    pub fn get_click_count(&self) -> usize {
        self.clicks.lock().unwrap().len()
    }
}
