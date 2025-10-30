# Report: Select画面での手動スクリーンショット追加完了

## 実施内容

### 問題点
- 録画時のクリックタイミングでしかスクリーンショットが抽出されない
- 動画を見ながら「このシーンも追加したい」と気づいても追加できない
- 後から追加する手段がない

### 解決策

#### 1. FrameExtractor拡張
- `extract_frame()`: 指定タイムスタンプの単一フレーム抽出
- 動画から任意のタイミングのフレームを抽出可能

#### 2. VideoPlayer拡張
- `get_current_time()`: 現在の再生位置取得
- 📸ボタンを再生ボタンの隣に配置
- `on_add_screenshot`コールバックで連携

#### 3. SelectView改修
- `add_screenshot()`: スクリーンショット追加
- `_extract_and_add()`: 別スレッドでフレーム抽出
- `_get_next_screenshot_id()`: 次のID取得
- `refresh_screenshot_list()`: 一覧更新

## 技術的な実装

### FrameExtractor.extract_frame()
```python
def extract_frame(self, video_path: str, timestamp: float, output_path: str) -> bool:
    # 動画を開く
    # タイムスタンプに移動
    # フレーム読み込み
    # PNG形式で保存
```

### VideoPlayer
```python
def get_current_time(self):
    return self.current_frame / self.fps

# 📸ボタンを再生ボタンの隣に配置
```

### SelectView
```python
def add_screenshot(self):
    timestamp = self.video_player.get_current_time()
    threading.Thread(target=self._extract_and_add, args=(timestamp,)).start()

def _extract_and_add(self, timestamp):
    # フレーム抽出
    # Screenshotオブジェクト作成
    # session.screenshotsに追加
    # タイムスタンプ順にソート
    # SessionManagerで保存
    # UI更新
```

## ユーザー体験の向上

### Before
- 録画時のクリックタイミングでしかスクリーンショットが抽出されない
- 後から追加できない

### After
- Select画面で任意のタイミングでスクリーンショット追加可能
- 📸ボタンが再生ボタンの隣に配置（マウス移動距離が短い）
- 追加後、一覧に即座に表示
- タイムスタンプ順にソート
- Export画面、PowerPoint生成でも正常に動作

## 成果物

### 変更ファイル
- `src/processor/frame_extractor.py`: extract_frame()追加
- `src/gui/components/video_player.py`: get_current_time()、📸ボタン追加
- `src/gui/select_view.py`: add_screenshot()等のメソッド追加

## パフォーマンス

- 別スレッドでフレーム抽出（UI blocking回避）
- 追加後、一覧を即座に更新
- session.jsonに永続化

## ユーザーフィードバック対応

### フィードバック1: ボタン位置
→ 再生ボタンの隣に配置（マウス移動距離を短く）

## 結論

Select画面で動画を見ながら、任意のタイミングでスクリーンショットを手動追加できるようになった。
📸ボタンが再生ボタンの隣に配置され、再生を止めて撮影する際のマウス移動距離が短い。
追加されたスクリーンショットは一覧に即座に表示され、Export画面やPowerPoint生成でも正常に動作する。
