# Tasks: タイムライン機能統合

## 1. 動画パス取得 ✅ 完了

### 1.1 バックエンド修正
- [x] SessionFramesResult構造体作成
- [x] process_session_frames戻り値変更
- [x] ビルド確認

### 1.2 フロントエンド修正
- [x] useFrames: 動画パスも取得
- [x] videoPath状態管理

---

## 2. 動画プレビュー表示 ✅ 完了

### 2.1 TimelineCanvas修正
- [x] videoRef作成（useRef）
- [x] `<video>`タグ追加
- [x] convertFileSrc(videoPath)で表示
- [x] アスペクト比調整

### 2.2 テスト
- [x] 動画が表示されるか確認

---

## 3. シークバー連動 ✅ 完了

### 3.1 シーク機能実装
- [x] handleSeek: videoRef.currentTime更新
- [x] シークバークリックでhandleSeek呼び出し

### 3.2 動画→シークバー同期
- [x] video.ontimeupdate: currentTime更新
- [x] useEffect: videoRefにイベントリスナー登録

### 3.3 テスト
- [x] シークバーで動画位置変更確認
- [x] 動画再生でシークバー更新確認

---

## 4. 再生/一時停止 ✅ 完了

### 4.1 再生機能実装
- [x] handlePlayPause: video.play()/pause()
- [x] 再生ボタンにhandlePlayPause接続
- [x] 動画クリックで再生/一時停止

### 4.2 状態同期
- [x] video.onplay: isPlaying = true
- [x] video.onpause: isPlaying = false

### 4.3 テスト
- [x] 再生/一時停止動作確認

---

## 5. 再生速度調整 ✅ 完了

### 5.1 UI実装（世界クラス）
- [x] Speed Dialボタングループ
- [x] 速度オプション: 0.25x, 0.5x, 1x, 1.5x, 2x
- [x] アクセントカラー + グロー効果
- [x] ホバー/アクティブアニメーション
- [x] パルスアニメーション

### 5.2 速度変更実装
- [x] handleSpeedChange: video.playbackRate更新
- [x] playbackSpeed状態管理

### 5.3 テスト
- [x] 再生速度変更確認

---

## 6. フレームクリック連動 ✅ 完了

### 6.1 既存機能確認
- [x] handleFrameClick: currentTime更新（実装済み）
- [x] videoRef.currentTime更新追加

### 6.2 テスト
- [x] フレームクリックで動画シーク確認

---

## 7. キーボード操作 ✅ 完了

### 7.1 キーボードイベント実装
- [x] Space: 再生/一時停止
- [x] ↑: 前のフレームにジャンプ
- [x] ↓: 次のフレームにジャンプ
- [x] ←: 0.1秒戻る
- [x] →: 0.1秒進む

### 7.2 安全機能
- [x] 入力フィールドにフォーカスがある時は無効化
- [x] preventDefault()でブラウザのデフォルト動作を防止

### 7.3 バグ修正
- [x] フレームナビゲーションのループ問題修正
- [x] 最も近いフレームを探すロジックに変更

### 7.4 テスト
- [x] すべてのキーボード操作確認
- [x] 最初/最後で止まることを確認

---

## 完了基準

- [x] 動画が表示される
- [x] シークバーで動画の位置を変更できる
- [x] 再生/一時停止が動作する
- [x] 再生速度を変更できる
- [x] フレームクリックで動画がシークする
- [x] キーボード操作が動作する
- [x] 世界クラスのUI

---

**Created**: 2025-11-09
**Completed**: 2025-11-09
