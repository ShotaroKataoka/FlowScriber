# Design: 録画品質設定機能

## ConfigManager拡張

### config.json
```json
{
  "click_offset": -0.3,
  "video_quality": "standard"
}
```

### メソッド追加
```python
class ConfigManager:
    def get_video_quality(self):
        """録画品質取得"""
        return self.config.get("video_quality", "standard")
    
    def set_video_quality(self, quality):
        """録画品質設定"""
        self.config["video_quality"] = quality
        self.save_config(self.config)
```

## SettingsDialog拡張

### UI追加
```python
# Video Quality設定
quality_frame = ctk.CTkFrame(self, fg_color=COLORS['bg_secondary'])
quality_frame.pack(fill='x', padx=40, pady=20)

quality_label = ctk.CTkLabel(
    quality_frame,
    text="Video Quality",
    font=FONTS['body']
)
quality_label.pack(pady=(20, 10))

# ラジオボタン
self.quality_var = ctk.StringVar(value=self.config_manager.get_video_quality())

standard_radio = ctk.CTkRadioButton(
    quality_frame,
    text="Standard (recommended)",
    variable=self.quality_var,
    value="standard"
)
standard_radio.pack(pady=5)

high_radio = ctk.CTkRadioButton(
    quality_frame,
    text="High Quality",
    variable=self.quality_var,
    value="high"
)
high_radio.pack(pady=5)

# 説明
description = ctk.CTkLabel(
    quality_frame,
    text="Standard: H.264, 30fps (balanced)\nHigh Quality: H.264, 60fps (larger file size)",
    font=FONTS['small']
)
description.pack(pady=(10, 20))
```

### 保存処理
```python
def save(self):
    # Click Offset
    offset = self.offset_slider.get()
    self.config_manager.set_click_offset(offset)
    
    # Video Quality
    quality = self.quality_var.get()
    self.config_manager.set_video_quality(quality)
    
    self.destroy()
```

## ScreenRecorder改修

### ConfigManager統合
```python
class ScreenRecorder:
    def __init__(self):
        self.is_recording_flag = False
        self.start_time = 0
        self.output_path = ''
        self.recording_thread = None
        self.video_writer = None
        self.config_manager = ConfigManager()
```

### 品質設定適用
```python
def _record(self) -> None:
    """録画処理（別スレッド）"""
    with mss.mss() as sct:
        monitor = sct.monitors[1]
        
        # 品質設定取得
        quality = self.config_manager.get_video_quality()
        
        # VideoWriter設定
        fourcc = cv2.VideoWriter_fourcc(*'avc1')  # H.264
        
        if quality == "high":
            fps = 60
        else:  # standard
            fps = 30
        
        width = monitor['width']
        height = monitor['height']
        
        self.video_writer = cv2.VideoWriter(
            self.output_path,
            fourcc,
            fps,
            (width, height)
        )
        
        frame_duration = 1.0 / fps
        
        # 録画ループ
        ...
```

## データフロー

```
1. ユーザーがSettings画面でVideo Quality選択
2. ConfigManager.set_video_quality()で保存
3. 次回録画時、ScreenRecorderがConfigManagerから設定取得
4. 設定に応じたコーデック・FPSで録画
5. 高品質な動画から高品質なスクリーンショット抽出
```

## エラーハンドリング

### H.264コーデックが利用不可の場合
- フォールバック: mp4vを使用
- ユーザーに通知

```python
try:
    fourcc = cv2.VideoWriter_fourcc(*'avc1')
except:
    print("H.264 codec not available, falling back to mp4v")
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
```

## パフォーマンス考慮

### ファイルサイズ
- Standard (H.264, 30fps): 1時間で約1-1.5GB
- High Quality (H.264, 60fps): 1時間で約2-3GB

### CPU使用率
- H.264エンコードはCPU負荷が高い
- 録画中のシステムパフォーマンスに影響する可能性

### ディスク容量チェック
- 将来的に実装を検討
