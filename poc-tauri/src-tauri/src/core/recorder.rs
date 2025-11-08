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

    pub fn start(&mut self) -> Result<()> {
        // 既に録画中の場合はエラー
        if self.is_recording() {
            anyhow::bail!("Already recording");
        }

        // 出力ディレクトリを作成
        std::fs::create_dir_all(&self.output_dir)
            .context("Failed to create output directory")?;

        // ファイル名生成
        let filename = self.generate_filename();
        let file_path = self.output_dir.join(&filename);

        // ffmpegコマンドで録画開始
        let child = Command::new("ffmpeg")
            .args([
                "-f", "avfoundation",
                "-i", "1",  // 画面キャプチャ（1 = プライマリディスプレイ）
                "-r", "30",  // 30fps
                "-vcodec", "libx264",
                "-preset", "ultrafast",
                "-y",  // 上書き
                file_path.to_str().unwrap(),
            ])
            .spawn()
            .context("Failed to start ffmpeg")?;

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

        // ffmpegプロセスを停止（Ctrl+C相当）
        if let Some(mut child) = self.ffmpeg_process.take() {
            // macOSではSIGINTを送信してffmpegを正常終了させる
            #[cfg(target_os = "macos")]
            {
                use std::process::Command as SysCommand;
                let pid = child.id();
                SysCommand::new("kill")
                    .args(["-INT", &pid.to_string()])
                    .output()
                    .context("Failed to send SIGINT to ffmpeg")?;
            }
            
            // プロセスの終了を待つ
            child.wait().context("Failed to wait for ffmpeg")?;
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

        // 状態をIdleに戻す
        self.state = RecordingState::Idle;
        self.start_time = None;

        Ok(RecordingResult {
            file_path,
            duration_ms,
        })
    }

    pub fn is_recording(&self) -> bool {
        matches!(self.state, RecordingState::Recording { .. })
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
