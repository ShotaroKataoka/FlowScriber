use crate::models::{click::ClickEvent, frame::FrameInfo};
use anyhow::Result;
use std::path::{Path, PathBuf};

pub struct VideoProcessor {
    session_dir: PathBuf,
}

impl VideoProcessor {
    pub fn new(session_dir: PathBuf) -> Self {
        Self { session_dir }
    }

    fn get_ffmpeg_path(&self) -> String {
        // Try bundled ffmpeg first
        if let Ok(exe_dir) = std::env::current_exe() {
            if let Some(parent) = exe_dir.parent() {
                let bundled_ffmpeg = parent.join("../Resources/ffmpeg");
                if bundled_ffmpeg.exists() {
                    return bundled_ffmpeg.to_string_lossy().to_string();
                }
            }
        }
        
        // Fallback to system ffmpeg
        "ffmpeg".to_string()
    }

    fn get_ffprobe_path(&self) -> String {
        // Try bundled ffprobe first
        if let Ok(exe_dir) = std::env::current_exe() {
            if let Some(parent) = exe_dir.parent() {
                let bundled_ffprobe = parent.join("../Resources/ffprobe");
                if bundled_ffprobe.exists() {
                    return bundled_ffprobe.to_string_lossy().to_string();
                }
            }
        }
        
        // Fallback to system ffprobe
        "ffprobe".to_string()
    }

    /// フレーム抽出（相対時刻ベース）
    pub fn extract_frame(&self, video_path: &Path, relative_time: f64) -> Result<PathBuf> {
        let thumbnails_dir = self.session_dir.join("flowscriber").join("thumbnails");
        std::fs::create_dir_all(&thumbnails_dir)?;

        // Get video duration
        let duration_output = std::process::Command::new(self.get_ffprobe_path())
            .args(&[
                "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                video_path.to_str().unwrap(),
            ])
            .output()?;
        
        let duration_str = String::from_utf8_lossy(&duration_output.stdout);
        let duration: f64 = duration_str.trim().parse().unwrap_or(0.0);
        
        // Clamp relative_time to video duration
        let clamped_time = if relative_time >= duration {
            println!("Warning: relative_time {} exceeds video duration {}, using last frame", relative_time, duration);
            (duration - 0.1).max(0.0)  // 最後から0.1秒前
        } else {
            relative_time
        };

        let output_path = thumbnails_dir.join(format!("frame_{:.3}.png", relative_time));

        println!("Extracting frame at {} seconds (clamped: {}) from {:?}", relative_time, clamped_time, video_path);
        println!("Output path: {:?}", output_path);

        // ffmpegで指定時刻のフレームを抽出（最高品質）
        // Note: -ss を -i の後に置くことで正確なシークが可能
        let output = std::process::Command::new(self.get_ffmpeg_path())
            .args(&[
                "-i",
                video_path.to_str().unwrap(),
                "-ss",
                &clamped_time.to_string(),
                "-vframes",
                "1",
                "-q:v",
                "1",  // 最高品質
                "-y",
                output_path.to_str().unwrap(),
            ])
            .output()?;

        // Check both status and file existence
        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            eprintln!("ffmpeg stderr: {}", stderr);
            return Err(anyhow::anyhow!(
                "Failed to extract frame at {}: {}",
                relative_time,
                stderr
            ));
        }

        // Verify file was created
        if !output_path.exists() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            eprintln!("ffmpeg stderr: {}", stderr);
            return Err(anyhow::anyhow!(
                "Frame file was not created: {:?}",
                output_path
            ));
        }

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

        // ffmpegでリサイズ
        let output = std::process::Command::new(self.get_ffmpeg_path())
            .args(&[
                "-i",
                frame_path.to_str().unwrap(),
                "-vf",
                "scale=320:180",
                "-y",
                thumbnail_path.to_str().unwrap(),
            ])
            .output()?;

        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            eprintln!("ffmpeg stderr: {}", stderr);
            return Err(anyhow::anyhow!(
                "Failed to generate thumbnail: {}",
                stderr
            ));
        }

        // Verify file was created
        if !thumbnail_path.exists() {
            return Err(anyhow::anyhow!(
                "Thumbnail file was not created: {:?}",
                thumbnail_path
            ));
        }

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
