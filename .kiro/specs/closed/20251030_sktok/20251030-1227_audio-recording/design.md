# Design: 音声録音機能

## ConfigManager拡張

### 新規設定項目
```python
DEFAULT_CONFIG = {
    "click_offset": -0.6,
    "video_quality": "standard",
    "record_audio": False,  # 新規
    "highlight": {...}
}
```

### メソッド追加
```python
def get_record_audio(self):
    """音声録音設定取得"""
    return self.config.get("record_audio", False)

def set_record_audio(self, enabled):
    """音声録音設定保存"""
    self.config["record_audio"] = enabled
    self.save_config(self.config)
```

## AudioRecorder作成

### 新規モジュール: `src/recorder/audio_recorder.py`

```python
import sounddevice as sd
import numpy as np
import wave
import threading

class AudioRecorder:
    def __init__(self):
        self.is_recording = False
        self.frames = []
        self.samplerate = 44100
        self.channels = 2
        self.thread = None
    
    def start_recording(self, output_path):
        """音声録音開始"""
        self.is_recording = True
        self.frames = []
        self.output_path = output_path
        
        # 別スレッドで録音
        self.thread = threading.Thread(target=self._record)
        self.thread.start()
    
    def _record(self):
        """録音処理（別スレッド）"""
        with sd.InputStream(
            samplerate=self.samplerate,
            channels=self.channels,
            callback=self._audio_callback
        ):
            while self.is_recording:
                sd.sleep(100)
    
    def _audio_callback(self, indata, frames, time, status):
        """音声データコールバック"""
        if status:
            print(f"Audio status: {status}")
        self.frames.append(indata.copy())
    
    def stop_recording(self):
        """音声録音停止"""
        self.is_recording = False
        if self.thread:
            self.thread.join()
        
        # WAVファイルとして保存
        self._save_wav()
    
    def _save_wav(self):
        """WAVファイル保存"""
        if not self.frames:
            return
        
        audio_data = np.concatenate(self.frames, axis=0)
        
        with wave.open(self.output_path, 'wb') as wf:
            wf.setnchannels(self.channels)
            wf.setsampwidth(2)  # 16-bit
            wf.setframerate(self.samplerate)
            wf.writeframes((audio_data * 32767).astype(np.int16).tobytes())
```

## VideoAudioMerger作成

### 新規モジュール: `src/processor/video_audio_merger.py`

```python
import subprocess
import os

class VideoAudioMerger:
    def merge(self, video_path, audio_path, output_path):
        """動画と音声を結合"""
        try:
            # ffmpegで結合
            cmd = [
                'ffmpeg',
                '-i', video_path,
                '-i', audio_path,
                '-c:v', 'copy',
                '-c:a', 'aac',
                '-strict', 'experimental',
                output_path,
                '-y'  # 上書き
            ]
            
            result = subprocess.run(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )
            
            if result.returncode != 0:
                print(f"ffmpeg error: {result.stderr}")
                return False
            
            return True
        
        except Exception as e:
            print(f"Merge failed: {e}")
            return False
```

## SettingsDialog改修

### Recording Settings追加

```python
# Recording Settings
recording_frame = ctk.CTkFrame(content_frame, fg_color=COLORS['bg_secondary'])
recording_frame.pack(fill='x', padx=40, pady=20)

recording_label = ctk.CTkLabel(
    recording_frame,
    text="Recording Settings",
    font=FONTS['body'],
    text_color=COLORS['text_primary']
)
recording_label.pack(pady=(20, 10))

# Record Audio
self.record_audio_checkbox = ctk.CTkCheckBox(
    recording_frame,
    text="Record Audio",
    font=FONTS['body']
)
self.record_audio_checkbox.pack(pady=10)
```

### load_settings()
```python
def load_settings(self):
    # ...
    # Record Audio
    record_audio = self.config_manager.get_record_audio()
    if record_audio:
        self.record_audio_checkbox.select()
```

### save()
```python
def save(self):
    # ...
    # Record Audio
    record_audio = self.record_audio_checkbox.get()
    self.config_manager.set_record_audio(record_audio)
```

## RecordView改修

### 音声録音インジケーター追加

```python
# 音声録音インジケーター（音声録音が有効な場合のみ表示）
if self.config_manager.get_record_audio():
    self.audio_indicator = ctk.CTkLabel(
        self,
        text="🎤 Audio: Recording...",
        font=FONTS['body'],
        text_color=COLORS['accent_red']
    )
    self.audio_indicator.pack(pady=5)
```

### start_recording()改修

```python
def start_recording(self):
    # ...
    # 画面録画開始
    video_path = self.session.video_path
    self.screen_recorder.start_recording(video_path)
    
    # 音声録音開始
    if self.config_manager.get_record_audio():
        audio_path = video_path.replace('.mp4', '_audio.wav')
        self.audio_recorder = AudioRecorder()
        self.audio_recorder.start_recording(audio_path)
    
    # ...
```

### stop_recording()改修

```python
def stop_recording(self):
    # ...
    # 画面録画停止
    video_path = self.screen_recorder.stop_recording()
    
    # 音声録音停止
    audio_path = None
    if self.config_manager.get_record_audio() and self.audio_recorder:
        self.audio_recorder.stop_recording()
        audio_path = video_path.replace('.mp4', '_audio.wav')
    
    # 動画と音声を結合
    if audio_path and os.path.exists(audio_path):
        temp_video_path = video_path.replace('.mp4', '_temp.mp4')
        os.rename(video_path, temp_video_path)
        
        merger = VideoAudioMerger()
        success = merger.merge(temp_video_path, audio_path, video_path)
        
        if success:
            # 一時ファイル削除
            os.remove(temp_video_path)
            os.remove(audio_path)
        else:
            # 結合失敗時は元の動画を使用
            os.rename(temp_video_path, video_path)
            if os.path.exists(audio_path):
                os.remove(audio_path)
    
    # ...
```

## 依存関係追加

### pyproject.toml

```toml
dependencies = [
    "customtkinter>=5.2.1",
    "mss>=9.0.1",
    "opencv-python>=4.8.1.78",
    "pynput>=1.7.6",
    "pillow>=10.1.0",
    "python-pptx>=0.6.23",
    "sounddevice>=0.4.6",  # 新規
    "numpy>=1.24.0",       # 新規
]
```

## エラーハンドリング

### マイク権限チェック

```python
def check_microphone_permission():
    """マイク権限チェック"""
    try:
        # テスト録音
        sd.rec(1, samplerate=44100, channels=2)
        sd.stop()
        return True
    except Exception as e:
        print(f"Microphone permission error: {e}")
        return False
```

### エラーダイアログ

```python
def show_microphone_error(self):
    """マイク権限エラーダイアログ"""
    dialog = ctk.CTkToplevel(self)
    dialog.title("Microphone Permission Required")
    dialog.geometry("400x200")
    
    message = ctk.CTkLabel(
        dialog,
        text="Microphone access is required.\n\n"
             "Please allow microphone access in:\n"
             "System Settings > Privacy & Security > Microphone",
        font=FONTS['body']
    )
    message.pack(pady=30)
```

## データフロー

```
1. 設定画面で"Record Audio"を有効化
2. 録画開始
   - ScreenRecorder.start_recording() → video_temp.mp4
   - AudioRecorder.start_recording() → audio.wav（別スレッド）
3. 録画停止
   - ScreenRecorder.stop_recording()
   - AudioRecorder.stop_recording()
   - VideoAudioMerger.merge() → recording.mp4
   - 一時ファイル削除
4. フレーム抽出（既存）
5. セッション保存（既存）
```
