# Notes: Select画面での手動スクリーンショット追加開発ログ

## 2025-10-30 07:28 - SPEC作成

### 背景
録画後、自動抽出されたスクリーンショットを確認する際、「このシーンも追加したい」と気づくことがある。
現在は録画時のクリックタイミングでしかスクリーンショットが抽出されない。

### 要件
- Select画面で動画を見ながら、任意のタイミングでスクリーンショットを手動追加
- 「📸 Add Screenshot」ボタンをクリック
- 現在の再生位置のフレームを抽出して保存
- 右側の一覧に即座に表示

### 設計方針
- FrameExtractor.extract_frame()で指定タイムスタンプのフレーム抽出
- VideoPlayer.get_current_time()で現在の再生位置取得
- 別スレッドでフレーム抽出（UI blocking回避）
- session.screenshotsに追加してSessionManagerで保存
- タイムスタンプ順にソート

### 技術的な考慮
- screenshots/*.pngは以下で使用されている：
  - Select画面のサムネイル
  - Export画面のサムネイル
  - 全画面表示
  - PowerPoint生成
- そのため、手動追加したスクリーンショットもその場でフレーム抽出して保存する必要がある

## 2025-10-30 07:33 - 実装開始

### Phase 1: FrameExtractor拡張
- extract_frame()メソッド追加
- 指定タイムスタンプの単一フレーム抽出

### Phase 2: VideoPlayer拡張
- get_current_time()メソッド追加
- 現在の再生位置を秒で返す

### Phase 3: SelectView改修
- add_screenshot()メソッド実装
- _extract_and_add()メソッド実装（別スレッド）
- _get_next_screenshot_id()メソッド実装
- refresh_screenshot_list()メソッド実装

## 2025-10-30 07:39 - UI改善

### ユーザーフィードバック
ボタンを再生ボタンの横に配置したい（マウス移動距離を短く）

### 実装
- VideoPlayerのコントロールバーに📸ボタンを統合
- 再生ボタンの隣に配置
- on_add_screenshotコールバックで連携

## 2025-10-30 07:45 - 実装完了

### 成果
- Select画面で任意のタイミングでスクリーンショット追加可能
- 📸ボタンが再生ボタンの隣に配置
- 別スレッドでフレーム抽出（UI blocking回避）
- 追加後、一覧を即座に更新
- タイムスタンプ順にソート
- session.jsonに永続化

### ユーザー体験
- 動画を見ながら「このシーンも追加したい」と思った時に即座に追加
- 再生を止めて撮影する際、マウス移動距離が短い
- 追加されたスクリーンショットが一覧に即座に表示
- Export画面、PowerPoint生成でも正常に動作
