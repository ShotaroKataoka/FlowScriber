use crate::models::recording::{RecordingState, RecordingResult};
use anyhow::{Context, Result};
use std::path::PathBuf;
use std::process::{Child, Command};
use std::time::{SystemTime, UNIX_EPOCH};

pub struct ScreenRecorder {
    state: RecordingState,
    output_dir: PathBuf,
    ffmpeg_process: Option<Child>,
    start_time: Option<u64>,
    current_file: Option<PathBuf>,
}

impl ScreenRecorder {
    pub fn new(output_dir: PathBuf) -> Self {
        Self {
            state: RecordingState::Idle,
            output_dir,
            ffmpeg_process: None,
            start_time: None,
            current_file: None,
        }
    }

    pub fn set_output_path(&mut self, path: PathBuf) {
        self.output_dir = path;
    }

    pub fn start(&mut self) -> Result<()> {
        // 既に録画中の場合はエラー
        if self.is_recording() {
            anyhow::bail!("Already recording");
        }

        // 出力ディレクトリを作成
        std::fs::create_dir_all(&self.output_dir)
            .context("Failed to create output directory")?;

        // Fixed filename: recording.mp4
        let file_path = self.output_dir.join("recording.mp4");

        // Get ffmpeg path (bundled or system)
        let ffmpeg_path = self.get_ffmpeg_path();
        println!("Using ffmpeg at: {}", ffmpeg_path);

        // ffmpegコマンドで録画開始
        let child = Command::new(&ffmpeg_path)
            .args([
                "-f", "avfoundation",
                "-i", "1",  // 画面キャプチャ（1 = プライマリディスプレイ）
                "-r", "30",  // 30fps
                "-vcodec", "libx264",
                "-preset", "ultrafast",
                "-y",  // 上書き
                file_path.to_str().unwrap(),
            ])
            .stdin(std::process::Stdio::piped())  // stdinをパイプに設定
            .spawn()
            .context(format!("Failed to start ffmpeg at: {}", ffmpeg_path))?;

        // 開始時刻を記録
        let start_time = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_millis() as u64;

        self.ffmpeg_process = Some(child);
        self.start_time = Some(start_time);
        self.current_file = Some(file_path);
        self.state = RecordingState::Recording { start_time };

        Ok(())
    }

    pub fn stop(&mut self) -> Result<RecordingResult> {
        // 録画中でない場合はエラー
        if !self.is_recording() {
            anyhow::bail!("Not recording");
        }

        // ffmpegプロセスを停止
        if let Some(mut child) = self.ffmpeg_process.take() {
            println!("Stopping ffmpeg process...");
            
            // qキーを送信してffmpegを正常終了させる
            // ffmpegは標準入力で'q'を受け取ると正常終了する
            if let Some(mut stdin) = child.stdin.take() {
                use std::io::Write;
                println!("Sending 'q' to ffmpeg stdin");
                let _ = stdin.write_all(b"q");
                let _ = stdin.flush();
            } else {
                println!("Warning: stdin not available");
            }
            
            // プロセスの終了を待つ（最大5秒）
            use std::time::Duration;
            use std::thread;
            
            let mut terminated = false;
            for i in 0..50 {
                match child.try_wait() {
                    Ok(Some(status)) => {
                        println!("ffmpeg exited with status: {:?}", status);
                        terminated = true;
                        break;
                    }
                    Ok(None) => thread::sleep(Duration::from_millis(100)),
                    Err(e) => {
                        eprintln!("Error waiting for ffmpeg: {}", e);
                        break;
                    }
                }
            }
            
            // まだ終了していない場合は強制終了
            if !terminated {
                println!("ffmpeg did not terminate, killing...");
                let _ = child.kill();
                let _ = child.wait();
            }
        }

        // 録画時間を計算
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

        // ファイルが作成されるまで待つ（最大3秒）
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

        // 状態をIdleに戻す
        self.state = RecordingState::Idle;
        self.start_time = None;

        Ok(RecordingResult {
            file_path,
            duration_ms,
            display_id: None,
            display_width: None,
            display_height: None,
        })
    }

    pub fn is_recording(&self) -> bool {
        matches!(self.state, RecordingState::Recording { .. })
    }

    fn get_ffmpeg_path(&self) -> String {
        // Try bundled ffmpeg first
        if let Ok(exe_dir) = std::env::current_exe() {
            println!("Executable dir: {:?}", exe_dir);
            if let Some(parent) = exe_dir.parent() {
                let bundled_ffmpeg = parent.join("../Resources/ffmpeg");
                println!("Checking bundled ffmpeg at: {:?}", bundled_ffmpeg);
                if bundled_ffmpeg.exists() {
                    println!("Found bundled ffmpeg!");
                    return bundled_ffmpeg.to_string_lossy().to_string();
                }
            }
        }
        
        println!("Using system ffmpeg");
        // Fallback to system ffmpeg
        "ffmpeg".to_string()
    }

    fn generate_filename(&self) -> String {
        let now = chrono::Local::now();
        format!("recording_{}.mp4", now.format("%Y%m%d_%H%M%S"))
    }
}

impl Drop for ScreenRecorder {
    fn drop(&mut self) {
        // 録画中の場合は停止
        if self.is_recording() {
            let _ = self.stop();
        }
    }
}
