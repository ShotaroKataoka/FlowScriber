# Design: クリックオフセット自動調整機能

## CalibrationDialog

### クラス設計
```python
class CalibrationDialog(ctk.CTkToplevel):
    def __init__(self, parent, on_apply_callback):
        self.on_apply_callback = on_apply_callback
        self.is_running = False
        self.start_time = 0
        self.current_time = 0
        self.clicked_time = None
        self.target_time = 5.0
```

### UI構成

#### ストップウォッチ表示
```python
self.stopwatch_label = ctk.CTkLabel(
    text="00.000",
    font=('SF Pro Display', 72, 'bold')
)
```

#### 説明文
```python
instruction_label = ctk.CTkLabel(
    text="Click the stopwatch when it shows\nexactly 5.00 seconds"
)
```

#### Start Calibrationボタン
```python
self.start_button = ctk.CTkButton(
    text="Start Calibration",
    command=self.start_calibration
)
```

#### 結果表示
```python
self.result_frame = ctk.CTkFrame()
# 初期状態では非表示

self.target_label = ctk.CTkLabel(text="Target: 5.000s")
self.clicked_label = ctk.CTkLabel(text="Clicked: X.XXXs")
self.offset_label = ctk.CTkLabel(text="Offset: X.XXXs")
```

#### アクションボタン
```python
self.apply_button = ctk.CTkButton(
    text="Apply Offset",
    command=self.apply_offset
)

self.retry_button = ctk.CTkButton(
    text="Try Again",
    command=self.reset
)
```

## ストップウォッチ動作

### start_calibration()
```python
def start_calibration(self):
    """キャリブレーション開始"""
    self.is_running = True
    self.start_time = time.time()
    self.clicked_time = None
    
    # ボタン無効化
    self.start_button.configure(state='disabled')
    
    # 結果非表示
    self.result_frame.pack_forget()
    
    # ストップウォッチにクリックイベント追加
    self.stopwatch_label.bind("<Button-1>", self.on_stopwatch_click)
    
    # 更新開始
    self.update_stopwatch()
```

### update_stopwatch()
```python
def update_stopwatch(self):
    """ストップウォッチ更新"""
    if not self.is_running:
        return
    
    self.current_time = time.time() - self.start_time
    
    # 表示更新
    self.stopwatch_label.configure(
        text=f"{self.current_time:05.3f}"
    )
    
    # 10ms後に再度更新
    self.after(10, self.update_stopwatch)
```

### on_stopwatch_click()
```python
def on_stopwatch_click(self, event):
    """ストップウォッチクリック時"""
    if not self.is_running:
        return
    
    # クリック時刻を記録
    self.clicked_time = time.time() - self.start_time
    
    # ストップウォッチ停止
    self.is_running = False
    
    # オフセット計算
    offset = self.target_time - self.clicked_time
    
    # 結果表示
    self.show_results(offset)
```

### show_results()
```python
def show_results(self, offset):
    """結果表示"""
    self.clicked_label.configure(
        text=f"Clicked: {self.clicked_time:.3f}s"
    )
    self.offset_label.configure(
        text=f"Offset: {offset:.3f}s"
    )
    
    # 結果フレーム表示
    self.result_frame.pack()
    
    # オフセットを保存
    self.calculated_offset = offset
```

### apply_offset()
```python
def apply_offset(self):
    """オフセット適用"""
    self.on_apply_callback(self.calculated_offset)
    self.destroy()
```

### reset()
```python
def reset(self):
    """リセット"""
    self.is_running = False
    self.clicked_time = None
    self.current_time = 0
    
    # 表示リセット
    self.stopwatch_label.configure(text="00.000")
    
    # ボタン有効化
    self.start_button.configure(state='normal')
    
    # 結果非表示
    self.result_frame.pack_forget()
```

## SettingsDialog統合

### Auto Calibrateボタン追加
```python
# Click Offset設定の下に追加
calibrate_button = ctk.CTkButton(
    offset_frame,
    text="Auto Calibrate",
    command=self.show_calibration
)
calibrate_button.pack(pady=10)
```

### show_calibration()
```python
def show_calibration(self):
    """キャリブレーションダイアログ表示"""
    CalibrationDialog(self, on_apply_callback=self.on_calibration_complete)

def on_calibration_complete(self, offset):
    """キャリブレーション完了"""
    # スライダーに反映
    self.offset_slider.set(offset)
    
    # 表示更新
    self.offset_value_label.configure(text=f"Current: {offset:.1f}s")
```

## データフロー

```
1. ユーザーがSettings画面で「Auto Calibrate」クリック
2. CalibrationDialog表示
3. 「Start Calibration」クリック
4. ストップウォッチ開始（10ms間隔で更新）
5. ユーザーが5.00秒を狙ってクリック
6. クリック時刻記録、オフセット計算
7. 結果表示
8. 「Apply Offset」クリック
9. on_apply_callback呼び出し
10. SettingsDialogのスライダーに反映
11. CalibrationDialog閉じる
```

## UI配置

### CalibrationDialog
```
┌─────────────────────────────────────┐
│  Click Offset Calibration      [×] │
├─────────────────────────────────────┤
│  Click the stopwatch when it shows │
│  exactly 5.00 seconds               │
│                                     │
│       ┌─────────────────┐          │
│       │    05.234       │  ← 72pt, bold
│       └─────────────────┘          │
│                                     │
│  [Start Calibration]                │
│                                     │
│  Results:                           │
│  Target: 5.000s                     │
│  Clicked: 5.234s                    │
│  Offset: -0.234s                    │
│                                     │
│  [Apply Offset]  [Try Again]        │
└─────────────────────────────────────┘
```

### SettingsDialog（Click Offsetセクション）
```
┌─────────────────────────────────────┐
│  Click Offset                       │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  -1.0s              0.0s            │
│  Current: -0.3s                     │
│                                     │
│  [Auto Calibrate]  ← 新規追加      │
│                                     │
│  Adjust screenshot timing...        │
└─────────────────────────────────────┘
```

## エラーハンドリング

### ストップウォッチ更新失敗
- 例外をキャッチ、エラーメッセージ表示

### クリック検知失敗
- タイムアウト処理（10秒以上経過したら自動停止）
