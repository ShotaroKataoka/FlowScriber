use anyhow::Result;
use screencapturekit::{
    shareable_content::SCShareableContent,
    stream::{
        configuration::SCStreamConfiguration,
        content_filter::SCContentFilter,
        output_trait::SCStreamOutputTrait,
        output_type::SCStreamOutputType,
        SCStream,
    },
};
use core_media_rs::{
    cm_sample_buffer::CMSampleBuffer,
    cm_time::CMTime,
};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

struct FrameHandler {
    frame_count: Arc<Mutex<usize>>,
}

impl SCStreamOutputTrait for FrameHandler {
    fn did_output_sample_buffer(
        &self,
        _sample_buffer: CMSampleBuffer,
        of_type: SCStreamOutputType,
    ) {
        if let SCStreamOutputType::Screen = of_type {
            let mut count = self.frame_count.lock().unwrap();
            *count += 1;
            if *count % 30 == 0 {
                println!("Captured {} frames", *count);
            }
        }
    }
}

fn main() -> Result<()> {
    println!("ScreenCaptureKit PoC");
    println!("====================");

    // Get shareable content (displays and windows)
    println!("\n1. Getting shareable content...");
    let content = SCShareableContent::get()
        .map_err(|e| anyhow::anyhow!("Failed to get shareable content: {:?}", e))?;
    
    let mut displays = content.displays();
    println!("   Found {} displays", displays.len());
    
    if displays.is_empty() {
        anyhow::bail!("No displays found");
    }

    // Use primary display
    let display = displays.remove(0);
    println!("   Using display ID: {}", display.display_id());

    // Create content filter
    println!("\n2. Creating content filter...");
    let filter = SCContentFilter::new().with_display_excluding_windows(&display, &[]);

    // Create stream configuration
    println!("\n3. Creating stream configuration...");
    // 30fps = 1/30 second per frame
    let frame_interval = CMTime {
        value: 1,
        timescale: 30,
        flags: 1, // kCMTimeFlags_Valid
        epoch: 0,
    };
    
    let config = SCStreamConfiguration::new()
        .set_width(1920)
        .map_err(|e| anyhow::anyhow!("Failed to set width: {:?}", e))?
        .set_height(1080)
        .map_err(|e| anyhow::anyhow!("Failed to set height: {:?}", e))?
        .set_minimum_frame_interval(&frame_interval)
        .map_err(|e| anyhow::anyhow!("Failed to set frame interval: {:?}", e))?
        .set_shows_cursor(true)
        .map_err(|e| anyhow::anyhow!("Failed to set cursor: {:?}", e))?;

    // Create frame handler
    let frame_count = Arc::new(Mutex::new(0));
    let handler = FrameHandler {
        frame_count: frame_count.clone(),
    };

    // Create and start stream
    println!("\n4. Starting capture stream...");
    let mut stream = SCStream::new(&filter, &config);
    stream.add_output_handler(handler, SCStreamOutputType::Screen);
    stream.start_capture()
        .map_err(|e| anyhow::anyhow!("Failed to start capture: {:?}", e))?;

    println!("   Recording for 10 seconds...");
    thread::sleep(Duration::from_secs(10));

    // Stop stream
    println!("\n5. Stopping capture...");
    stream.stop_capture()
        .map_err(|e| anyhow::anyhow!("Failed to stop capture: {:?}", e))?;

    let final_count = *frame_count.lock().unwrap();
    println!("\n✅ PoC Complete!");
    println!("   Total frames captured: {}", final_count);
    println!("   Expected frames (30fps × 10s): ~300");

    Ok(())
}


