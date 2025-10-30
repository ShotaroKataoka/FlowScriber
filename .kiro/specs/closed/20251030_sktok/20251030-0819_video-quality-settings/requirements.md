# Requirements: 録画品質設定機能

## 背景

現在の録画設定は固定（mp4v, 30fps）で、画質が十分でない場合がある。
ユーザーが用途に応じて録画品質を選択できるようにしたい。

## 目的

録画品質を設定可能にし、高品質なスクリーンショット抽出を実現する。

## 機能要件

### 1. Video Quality設定

#### プリセット
- **Standard (recommended)**: H.264, 30fps
  - デフォルト設定
  - 適度なファイルサイズ
  - 大部分のユースケースをカバー
  
- **High Quality**: H.264, 60fps
  - 高品質
  - 滑らかな動き
  - ファイルサイズ大

#### 設定画面
- Settings画面に「Video Quality」セクション追加
- ラジオボタンで選択
- 説明文表示
- 保存ボタン

### 2. ConfigManager拡張

#### config.json
```json
{
  "click_offset": -0.3,
  "video_quality": "standard"
}
```

#### メソッド
- `get_video_quality()`: "standard" | "high"
- `set_video_quality(quality)`: 設定保存

### 3. ScreenRecorder改修

#### 品質設定適用
- Standard: H.264 (avc1), 30fps
- High Quality: H.264 (avc1), 60fps

#### 実装
```python
quality = config_manager.get_video_quality()

if quality == "high":
    fourcc = cv2.VideoWriter_fourcc(*'avc1')
    fps = 60
else:  # standard
    fourcc = cv2.VideoWriter_fourcc(*'avc1')
    fps = 30
```

## 非機能要件

### ユーザビリティ
- 設定画面はシンプルで分かりやすい
- デフォルトは「Standard」
- 説明文で違いを明示

### パフォーマンス
- Standard: 適度なファイルサイズ
- High Quality: ファイルサイズ大（1時間で2-3GB程度）

### 互換性
- 既存プロジェクトには影響なし
- 設定変更は次回の録画から適用

## 制約条件

- H.264コーデックが利用可能であること
- OpenCVがH.264エンコードをサポートしていること

## 成功基準

- Settings画面でVideo Quality設定が可能
- Standard設定で録画品質が向上
- High Quality設定でさらに高品質な録画
- スクリーンショットの画質が向上
