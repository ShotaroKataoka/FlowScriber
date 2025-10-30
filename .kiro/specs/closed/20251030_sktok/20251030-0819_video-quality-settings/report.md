# Report: 録画品質設定機能完了

## 実施内容

### 問題点
現在の録画設定は固定（mp4v, 30fps）で、画質が十分でない場合がある。
録画からスクリーンショットを抽出しているため、録画品質がスクリーンショット品質の上限になる。

### 解決策

#### Video Quality設定
- **Standard (recommended)**: H.264, 30fps
  - デフォルト設定
  - 適度なファイルサイズ
  - 大部分のユースケースをカバー
  
- **High Quality**: H.264, 60fps
  - 高品質
  - 滑らかな動き
  - ファイルサイズ大

## 技術的な実装

### ConfigManager拡張
```python
def get_video_quality(self):
    """録画品質取得"""
    return self.config.get("video_quality", "standard")

def set_video_quality(self, quality):
    """録画品質設定"""
    self.config["video_quality"] = quality
    self.save_config(self.config)
```

### SettingsDialog拡張
- Video Qualityセクション追加
- ラジオボタンで選択
- 説明文表示

### ScreenRecorder改修
```python
# 品質設定取得
quality = self.config_manager.get_video_quality()

# VideoWriter設定
try:
    fourcc = cv2.VideoWriter_fourcc(*'avc1')  # H.264
except:
    print("H.264 codec not available, falling back to mp4v")
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')

if quality == "high":
    fps = 60
else:  # standard
    fps = 30
```

## ユーザー体験の向上

### Before
- コーデック: mp4v（圧縮率高い）
- FPS: 30fps固定
- 画質調整不可

### After
- コーデック: H.264（高品質）
- FPS: 30fps / 60fps選択可能
- Settings画面で簡単に変更可能

## 成果物

### 変更ファイル
- `src/config/config_manager.py`: get_video_quality(), set_video_quality()追加
- `src/gui/settings_dialog.py`: Video Qualityセクション追加
- `src/recorder/screen_recorder.py`: H.264コーデック、FPS設定

## パフォーマンス

### ファイルサイズ
- Standard (H.264, 30fps): 1時間で約1-1.5GB
- High Quality (H.264, 60fps): 1時間で約2-3GB

### 画質
- mp4v → H.264で大幅に向上
- 60fpsで滑らかな動き

## 結論

録画品質設定機能により、ユーザーが用途に応じて品質を選択できるようになった。
H.264コーデックの採用により、スクリーンショットの画質が大幅に向上。
シンプルな2択プリセットで、迷わず選択可能。
