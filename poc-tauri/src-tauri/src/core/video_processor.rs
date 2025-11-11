use crate::models::{click::ClickEvent, frame::FrameInfo};
use crate::core::{PlatformVideoProcessor, VideoProcessorTrait};
use anyhow::Result;
use std::path::{Path, PathBuf};

pub struct VideoProcessor {
    session_dir: PathBuf,
    processor: PlatformVideoProcessor,
}

impl VideoProcessor {
    pub fn new(session_dir: PathBuf) -> Self {
        Self {
            session_dir,
            processor: PlatformVideoProcessor::new(),
        }
    }

    /// フレーム抽出（相対時刻ベース）
    pub fn extract_frame(&self, video_path: &Path, relative_time: f64) -> Result<PathBuf> {
        let thumbnails_dir = self.session_dir.join("flowscriber").join("thumbnails");
        std::fs::create_dir_all(&thumbnails_dir)?;

        let output_path = thumbnails_dir.join(format!("frame_{:.3}.png", relative_time));

        println!("Extracting frame at {} seconds from {:?}", relative_time, video_path);
        println!("Output path: {:?}", output_path);

        // Use native platform implementation
        self.processor.extract_frame(video_path, relative_time, &output_path)?;

        println!("Frame extracted successfully: {:?}", output_path);
        Ok(output_path)
    }

    /// サムネイル生成
    pub fn generate_thumbnail(&self, frame_path: &Path) -> Result<PathBuf> {
        // Verify input file exists
        if !frame_path.exists() {
            return Err(anyhow::anyhow!(
                "Frame file does not exist: {:?}",
                frame_path
            ));
        }

        let thumbnail_path = frame_path.parent().unwrap().join(format!(
            "thumb_{}",
            frame_path.file_name().unwrap().to_str().unwrap()
        ));

        println!("Generating thumbnail from {:?}", frame_path);

        // For now, just copy the frame as thumbnail
        // TODO: Implement native resizing if needed
        std::fs::copy(frame_path, &thumbnail_path)?;

        println!("Thumbnail generated: {:?}", thumbnail_path);
        Ok(thumbnail_path)
    }

    /// クリックからフレーム情報を生成
    pub fn process_clicks(
        &self,
        video_path: &Path,
        clicks: &[ClickEvent],
    ) -> Result<Vec<FrameInfo>> {
        println!("Processing {} clicks", clicks.len());
        let mut frames = Vec::new();

        for (idx, click) in clicks.iter().enumerate() {
            println!("Processing click {}/{}: relative_time={}", idx + 1, clicks.len(), click.relative_time);
            
            // 相対時刻を使用してフレーム抽出
            let frame_path = self.extract_frame(video_path, click.relative_time)?;

            // サムネイル生成
            let thumbnail_path = self.generate_thumbnail(&frame_path)?;

            frames.push(FrameInfo {
                frame_number: idx,
                timestamp: click.relative_time,
                thumbnail_path,
            });
        }

        println!("Successfully processed {} frames", frames.len());
        Ok(frames)
    }

    /// 指定タイムスタンプでフレームを抽出（Manual Frame Addition用）
    pub fn extract_frame_at_timestamp(
        &self,
        video_path: &Path,
        timestamp: f64,
    ) -> Result<PathBuf> {
        println!("Extracting frame at timestamp: {}", timestamp);
        
        // フレーム抽出
        let frame_path = self.extract_frame(video_path, timestamp)?;
        
        // サムネイル生成
        let thumbnail_path = self.generate_thumbnail(&frame_path)?;
        
        Ok(thumbnail_path)
    }
}
