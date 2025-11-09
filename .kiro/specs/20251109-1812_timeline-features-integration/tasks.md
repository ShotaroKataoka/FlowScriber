# Tasks: タイムライン機能統合

## 1. 動画パス取得

### 1.1 バックエンド修正
- [ ] SessionFramesResult構造体作成
  - video_path: PathBuf
  - frames: Vec<FrameInfo>
- [ ] process_session_frames戻り値変更
- [ ] ビルド確認

### 1.2 フロントエンド修正
- [ ] useFrames: 動画パスも取得
- [ ] videoPath状態管理

---

## 2. 動画プレビュー表示

### 2.1 TimelineCanvas修正
- [ ] videoRef作成（useRef）
- [ ] `<video>`タグ追加
- [ ] convertFileSrc(videoPath)で表示
- [ ] アスペクト比調整

### 2.2 テスト
- [ ] 動画が表示されるか確認

---

## 3. シークバー連動

### 3.1 シーク機能実装
- [ ] handleSeek: videoRef.currentTime更新
- [ ] シークバークリックでhandleSeek呼び出し

### 3.2 動画→シークバー同期
- [ ] video.ontimeupdate: currentTime更新
- [ ] useEffect: videoRefにイベントリスナー登録

### 3.3 テスト
- [ ] シークバーで動画位置変更確認
- [ ] 動画再生でシークバー更新確認

---

## 4. 再生/一時停止

### 4.1 再生機能実装
- [ ] handlePlayPause: video.play()/pause()
- [ ] 再生ボタンにhandlePlayPause接続

### 4.2 状態同期
- [ ] video.onplay: isPlaying = true
- [ ] video.onpause: isPlaying = false

### 4.3 テスト
- [ ] 再生/一時停止動作確認

---

## 5. 再生速度調整

### 5.1 UI実装
- [ ] 再生速度選択ドロップダウン追加
- [ ] 速度オプション: 0.25x, 0.5x, 1x, 1.5x, 2x

### 5.2 速度変更実装
- [ ] handleSpeedChange: video.playbackRate更新
- [ ] playbackSpeed状態管理

### 5.3 テスト
- [ ] 再生速度変更確認

---

## 6. フレームクリック連動

### 6.1 既存機能確認
- [ ] handleFrameClick: currentTime更新（実装済み）
- [ ] videoRef.currentTime更新追加

### 6.2 テスト
- [ ] フレームクリックで動画シーク確認

---

## 完了基準

- [ ] 動画が表示される
- [ ] シークバーで動画の位置を変更できる
- [ ] 再生/一時停止が動作する
- [ ] 再生速度を変更できる
- [ ] フレームクリックで動画がシークする

---

**Created**: 2025-11-09
