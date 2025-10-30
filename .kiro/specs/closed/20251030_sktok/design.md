# Design: 動画プレビュー付き編集画面

## アーキテクチャ

### コンポーネント構成
```
EditView (編集画面)
├── VideoPlayer (左側60%)
│   ├── VideoCanvas (動画表示)
│   ├── ControlBar (コントロールバー)
│   │   ├── PlayPauseButton
│   │   ├── Seekbar
│   │   ├── TimeLabel
│   │   └── SpeedSelector
└── ScreenshotList (右側40%)
    ├── StatsBar (統計情報)
    ├── ScrollableFrame
    │   └── ScreenshotItem × N
    └── ActionBar (アクションバー)
```

## レイアウト設計

### 全体レイアウト
```
┌─────────────────────────────────────────────────┐
│  EditView                                       │
├──────────────────────────┬──────────────────────┤
│  VideoPlayer (60%)       │  ScreenshotList(40%)│
│  ┌────────────────────┐ │  ┌────────────────┐ │
│  │                    │ │  │ Selected: 5/7  │ │
│  │   Video Canvas     │ │  └────────────────┘ │
│  │                    │ │  ┌────────────────┐ │
│  │                    │ │  │☑ [IMG] 00:05  │ │
│  └────────────────────┘ │  └────────────────┘ │
│  [▶] ━━━━━━━━━━━━━━━  │  ┌────────────────┐ │
│  00:05 / 00:30          │  │☑ [IMG] 00:12  │ │
│  Speed: [1x ▼]          │  └────────────────┘ │
│                          │  (スクロール)       │
│                          │  ┌────────────────┐ │
│                          │  │[Generate PPT]  │ │
│                          │  │[New Recording] │ │
│                          │  └────────────────┘ │
└──────────────────────────┴──────────────────────┘
```

## VideoPlayer設計

### VideoCanvas
```python
class VideoCanvas(ctk.CTkLabel):
    def __init__(self, video_path):
        self.cap = cv2.VideoCapture(video_path)
        self.fps = self.cap.get(cv2.CAP_PROP_FPS)
        self.total_frames = int(self.cap.get(cv2.CAP_PROP_FRAME_COUNT))
        self.current_frame = 0
        self.is_playing = False
        self.playback_speed = 1.0
        
    def play(self):
        self.is_playing = True
        self.update_frame()
        
    def pause(self):
        self.is_playing = False
        
    def seek(self, frame_number):
        self.current_frame = frame_number
        self.cap.set(cv2.CAP_PROP_POS_FRAMES, frame_number)
        self.show_current_frame()
        
    def update_frame(self):
        if self.is_playing:
            ret, frame = self.cap.read()
            if ret:
                self.show_frame(frame)
                self.current_frame += 1
                
                # 再生速度に応じた更新間隔
                delay = int(1000 / (self.fps * self.playback_speed))
                self.after(delay, self.update_frame)
            else:
                # 動画終了
                self.is_playing = False
                self.seek(0)
```

### ControlBar
```python
class ControlBar(ctk.CTkFrame):
    def __init__(self, video_canvas):
        self.video_canvas = video_canvas
        
        # 再生/一時停止ボタン
        self.play_button = ctk.CTkButton(
            text="▶",
            command=self.toggle_play
        )
        
        # シークバー
        self.seekbar = ctk.CTkSlider(
            from_=0,
            to=video_canvas.total_frames,
            command=self.on_seek
        )
        
        # 時刻表示
        self.time_label = ctk.CTkLabel(text="00:00 / 00:00")
        
        # 速度選択
        self.speed_selector = ctk.CTkOptionMenu(
            values=["0.5x", "1x", "1.5x", "2x"],
            command=self.on_speed_change
        )
```

## ScreenshotList設計

### ScreenshotItem
```python
class ScreenshotItem(ctk.CTkFrame):
    def __init__(self, screenshot, on_click_callback, on_toggle_callback):
        # サムネイル
        self.thumbnail = ctk.CTkLabel(image=...)
        
        # チェックボックス
        self.checkbox = ctk.CTkCheckBox(
            command=lambda: on_toggle_callback(screenshot.id)
        )
        
        # タイムスタンプ
        self.time_label = ctk.CTkLabel(text="00:05")
        
        # クリックイベント
        self.bind("<Button-1>", lambda e: on_click_callback(screenshot.timestamp))
```

## データフロー

### サムネイルクリック→動画ジャンプ
```
1. ScreenshotItem.on_click()
   ↓
2. EditView.jump_to_timestamp(timestamp)
   ↓
3. VideoCanvas.seek(frame_number)
   ↓
4. VideoCanvas.pause()
```

### 動画再生→サムネイルハイライト
```
1. VideoCanvas.update_frame()
   ↓
2. EditView.update_current_screenshot(current_time)
   ↓
3. ScreenshotList.highlight_item(screenshot_id)
```

## 技術実装

### 動画フレーム表示
```python
def show_frame(self, frame):
    # BGRからRGBに変換
    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    
    # PIL Imageに変換
    img = Image.fromarray(frame_rgb)
    
    # リサイズ（アスペクト比維持）
    img.thumbnail((800, 600), Image.Resampling.LANCZOS)
    
    # CTkImageで表示
    photo = ctk.CTkImage(
        light_image=img,
        dark_image=img,
        size=img.size
    )
    
    self.configure(image=photo)
    self.image = photo  # 参照保持
```

### シークバー同期
```python
def update_seekbar(self):
    """動画再生中にシークバーを更新"""
    if self.is_playing:
        self.seekbar.set(self.current_frame)
        self.after(100, self.update_seekbar)
```

### 速度調整
```python
def set_playback_speed(self, speed_str):
    """再生速度を設定"""
    speed_map = {
        "0.5x": 0.5,
        "1x": 1.0,
        "1.5x": 1.5,
        "2x": 2.0
    }
    self.playback_speed = speed_map[speed_str]
```

## パフォーマンス最適化

### フレームキャッシュ
- 頻繁にアクセスするフレームをキャッシュ
- メモリ使用量を監視

### 非同期処理
- サムネイル読み込みは別スレッド
- 動画フレーム更新はメインスレッド

### メモリ管理
- 使用済みフレームは即座に解放
- PIL Imageの参照を適切に管理

## エラーハンドリング

### 動画読み込み失敗
```python
if not self.cap.isOpened():
    show_error("動画を開けませんでした")
    return
```

### フレーム読み込み失敗
```python
ret, frame = self.cap.read()
if not ret:
    # 動画終了または読み込みエラー
    self.pause()
```

## UI/UX改善

### ホバーエフェクト
- サムネイルホバー時：背景色変化
- ボタンホバー時：色変化

### 視覚的フィードバック
- 再生中：再生ボタンが一時停止アイコンに変化
- シーク中：時刻表示が更新
- サムネイルクリック：該当サムネイルをハイライト

### レスポンシブ
- ウィンドウサイズ変更に対応
- 動画サイズを自動調整
