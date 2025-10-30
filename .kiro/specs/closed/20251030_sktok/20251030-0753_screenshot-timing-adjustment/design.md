# Design: スクリーンショットタイミング調整機能

## 設定ファイル設計

### config.json
```json
{
  "click_offset": -0.3
}
```

### ConfigManager
```python
class ConfigManager:
    def __init__(self):
        self.config_path = "config.json"
        self.config = self.load_config()
    
    def load_config(self):
        if os.path.exists(self.config_path):
            with open(self.config_path, 'r') as f:
                return json.load(f)
        return {"click_offset": -0.3}
    
    def save_config(self, config):
        with open(self.config_path, 'w') as f:
            json.dump(config, f, indent=2)
        self.config = config
    
    def get_click_offset(self):
        return self.config.get("click_offset", -0.3)
    
    def set_click_offset(self, offset):
        self.config["click_offset"] = offset
        self.save_config(self.config)
```

## 設定画面設計

### SettingsDialog
```python
class SettingsDialog(ctk.CTkToplevel):
    def __init__(self, parent):
        # モーダルダイアログ
        
        # Click Offsetスライダー
        self.offset_slider = ctk.CTkSlider(
            from_=-1.0,
            to=0.0,
            number_of_steps=10
        )
        
        # 現在値表示
        self.offset_label = ctk.CTkLabel(text="-0.3s")
        
        # 説明
        description = "Adjust screenshot timing for auto-detected clicks\n(negative = before click)"
        
        # 保存ボタン
        save_button = ctk.CTkButton(text="Save", command=self.save)
    
    def save(self):
        offset = self.offset_slider.get()
        config_manager.set_click_offset(offset)
        self.destroy()
```

### メイン画面に設定ボタン追加
```python
settings_button = ctk.CTkButton(
    text="⚙️ Settings",
    command=self.show_settings
)
```

## グローバルオフセット適用

### RecordView改修
```python
class RecordView:
    def __init__(self):
        self.config_manager = ConfigManager()
    
    def stop_recording(self):
        # 録画停止
        # イベント記録からタイムスタンプ抽出
        click_timestamps = [event['timestamp'] for event in events if event['type'] == 'click']
        
        # グローバルオフセット適用
        offset = self.config_manager.get_click_offset()
        adjusted_timestamps = [max(0, ts + offset) for ts in click_timestamps]
        
        # フレーム抽出
        extractor.extract_frames(video_path, adjusted_timestamps, output_dir)
```

## 個別調整設計

### Screenshot拡張
```python
@dataclass
class Screenshot:
    id: str
    path: str
    timestamp: float
    original_timestamp: Optional[float] = None
    selected: bool = True
```

### ScreenshotItem改修
```python
class ScreenshotItem(ctk.CTkFrame):
    def __init__(self, parent, screenshot, on_adjust_callback):
        # 既存のUI
        
        # 調整ボタン
        adjust_frame = ctk.CTkFrame(self)
        
        prev_button = ctk.CTkButton(
            adjust_frame,
            text="◀",
            width=30,
            command=lambda: self.adjust(-0.1)
        )
        
        next_button = ctk.CTkButton(
            adjust_frame,
            text="▶",
            width=30,
            command=lambda: self.adjust(0.1)
        )
        
        # タイムスタンプ表示
        self.timestamp_label = ctk.CTkLabel(
            text=self.format_timestamp()
        )
    
    def adjust(self, delta):
        """タイムスタンプ調整"""
        new_timestamp = self.screenshot.timestamp + delta
        
        # 範囲チェック
        if new_timestamp < 0 or new_timestamp > video_duration:
            return
        
        # original_timestampを保存（初回のみ）
        if self.screenshot.original_timestamp is None:
            self.screenshot.original_timestamp = self.screenshot.timestamp
        
        # タイムスタンプ更新
        self.screenshot.timestamp = new_timestamp
        
        # コールバック呼び出し
        self.on_adjust_callback(self.screenshot)
    
    def format_timestamp(self):
        """タイムスタンプ表示"""
        minutes = int(self.screenshot.timestamp // 60)
        seconds = self.screenshot.timestamp % 60
        text = f"{minutes:02d}:{seconds:05.2f}"
        
        if self.screenshot.original_timestamp:
            orig_min = int(self.screenshot.original_timestamp // 60)
            orig_sec = self.screenshot.original_timestamp % 60
            text += f"\n(from {orig_min:02d}:{orig_sec:05.2f})"
        
        return text
```

### SelectView改修
```python
class SelectView:
    def on_adjust(self, screenshot):
        """タイムスタンプ調整時"""
        # フレーム再抽出
        extractor = FrameExtractor()
        extractor.extract_frame(
            self.session.video_path,
            screenshot.timestamp,
            screenshot.path
        )
        
        # session.json保存
        self.session_manager.save_session(self.session)
        
        # サムネイル更新
        self.refresh_screenshot_item(screenshot)
    
    def refresh_screenshot_item(self, screenshot):
        """特定のスクリーンショットアイテムを更新"""
        for item in self.screenshot_items:
            if item.screenshot.id == screenshot.id:
                item.reload_thumbnail()
                item.timestamp_label.configure(text=item.format_timestamp())
                break
```

## データフロー

### グローバルオフセット
```
1. 録画中: クリック検知 → タイムスタンプ記録
2. 録画停止: タイムスタンプ + click_offset
3. フレーム抽出: 調整後のタイムスタンプで抽出
```

### 個別調整
```
1. ユーザーが◀または▶をクリック
2. timestamp ± 0.1秒
3. original_timestamp保存（初回のみ）
4. フレーム再抽出
5. サムネイル更新
6. session.json保存
```

## UI配置

### メイン画面
```
┌─────────────────────────────────────┐
│  HandsOnRecorder        [⚙️ Settings]│
│                                     │
│  [🔴 Start Recording]               │
│  [📁 Open Projects]                 │
└─────────────────────────────────────┘
```

### 設定ダイアログ
```
┌─────────────────────────────────────┐
│  Settings                      [×]  │
├─────────────────────────────────────┤
│  Click Offset                       │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  -1.0s              0.0s            │
│  Current: -0.3s                     │
│                                     │
│  Adjust screenshot timing for       │
│  auto-detected clicks               │
│  (negative = before click)          │
│                                     │
│  [Save]  [Cancel]                   │
└─────────────────────────────────────┘
```

### Select画面（スクリーンショットカード）
```
┌────────────────────────┐
│  [✓]  [Thumbnail]      │
│       00:15.00          │
│       (from 00:15.30)   │
│       [◀] [▶]          │
└────────────────────────┘
```

## エラーハンドリング

### タイムスタンプ範囲外
- 調整後のタイムスタンプが負の値: 0秒に制限
- 動画の長さを超える: 動画の長さに制限

### フレーム抽出失敗
- エラーメッセージ表示
- 元のタイムスタンプに戻す
