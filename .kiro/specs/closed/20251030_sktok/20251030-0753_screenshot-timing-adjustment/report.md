# Report: スクリーンショットタイミング調整機能完了

## 実施内容

### 問題点
ハンズオン手順書では「ここをクリックします！」を伝えたいため、クリック前の状態が欲しい。
しかし、クリックイベントが発火した時点では既にクリック後の状態になっている可能性がある。
実際に使ってみて、「クリックしたタイミングと違うフレームが撮れてる」という違和感があった。

### 解決策

#### 1. グローバルオフセット設定
- **ConfigManager**: config.json管理
- **SettingsDialog**: スライダーでオフセット調整（-1.0～0.0秒）
- **デフォルト値**: -0.3秒
- **適用範囲**: 自動クリック検知のみ（手動追加には適用しない）

#### 2. 個別タイミング調整
- **◀▶ボタン**: ±0.1秒調整
- **プレビュー機能**: 動画の再生位置も変更
- **✓ボタン**: 調整を確定（フレーム抽出・保存）
- **タイムスタンプ表示**: `00:04.5 (was 00:04.8)`

## 技術的な実装

### ConfigManager
```python
class ConfigManager:
    def load_config(self):
        return {"click_offset": -0.3}
    
    def get_click_offset(self):
        return self.config.get("click_offset", -0.3)
    
    def set_click_offset(self, offset):
        self.config["click_offset"] = offset
        self.save_config(self.config)
```

### SettingsDialog
- モーダルダイアログ
- スライダー（-1.0～0.0秒）
- 現在値表示
- 説明文
- 保存ボタン

### RecordView（グローバルオフセット適用）
```python
def process_recording(self):
    timestamps = [e.timestamp for e in events]
    
    # グローバルオフセット適用
    offset = self.config_manager.get_click_offset()
    adjusted_timestamps = [max(0, ts + offset) for ts in timestamps]
    
    # フレーム抽出
    extractor.extract_frames(video_path, adjusted_timestamps, screenshots_dir)
```

### Screenshot拡張
```python
@dataclass
class Screenshot:
    id: str
    path: str
    timestamp: float
    selected: bool = True
    original_timestamp: Optional[float] = None
```

### ScreenshotItem（個別調整）
```python
def adjust(self, delta):
    """タイムスタンプ調整（プレビュー）"""
    new_timestamp = self.screenshot.timestamp + delta
    
    # original_timestampを保存（初回のみ）
    if self.screenshot.original_timestamp is None:
        self.screenshot.original_timestamp = self.screenshot.timestamp
    
    # タイムスタンプ更新
    self.screenshot.timestamp = new_timestamp
    
    # 動画の再生位置を変更（プレビュー）
    self.on_click_callback(new_timestamp)
    
    # ✓ボタンを表示
    self.apply_button.pack(side='left', padx=2)

def apply_adjustment(self):
    """調整を確定"""
    # フレーム抽出と保存
    self.on_adjust_callback(self.screenshot)
    
    # ✓ボタンを非表示
    self.apply_button.pack_forget()
```

### SelectView
```python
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
    for item in self.screenshot_items:
        if item.screenshot.id == screenshot.id:
            item.reload_thumbnail()
            break
```

## ユーザー体験の向上

### Before
- クリックイベント発火時点のフレームが抽出される
- クリック後の状態になっている可能性がある
- 調整手段がない

### After
- グローバルオフセット（-0.3秒）で大部分が意図したフレームになる
- 設定画面で簡単にオフセット値を変更可能
- Select画面で◀▶ボタンで微調整
- 動画を見ながらプレビュー
- ✓ボタンで確定
- サムネイルが即座に更新

## 成果物

### 新規ファイル
- `src/config/config_manager.py`: ConfigManager
- `src/gui/settings_dialog.py`: SettingsDialog
- `config.json`: 設定ファイル

### 変更ファイル
- `src/models/session.py`: Screenshot拡張（original_timestamp追加）
- `src/gui/projects_view.py`: ⚙️ Settingsボタン追加
- `src/gui/record_view.py`: グローバルオフセット適用
- `src/gui/select_view.py`: 個別調整UI、プレビュー機能

## パフォーマンス

- グローバルオフセット: 録画停止時に一括適用
- 個別調整: プレビューは即座、確定時のみフレーム抽出
- サムネイル更新: レイアウト崩れなし

## ユーザーフィードバック対応

### フィードバック1: プレビュー機能
→ ◀▶ボタンで調整時、動画の再生位置も変更

### フィードバック2: 確定ボタン
→ ✓ボタンで確定、調整中のみ表示

### フィードバック3: サムネイル更新
→ reload_thumbnail()改修、レイアウト崩れ修正

## 結論

グローバルオフセットと個別調整の両方を実装し、ハンズオン手順書作成に最適なタイミングでスクリーンショットを抽出できるようになった。
設定画面で簡単にオフセット値を変更でき、Select画面で動画を見ながら微調整可能。
✓ボタンで確定すると、フレーム抽出・保存・サムネイル更新が即座に実行される。
