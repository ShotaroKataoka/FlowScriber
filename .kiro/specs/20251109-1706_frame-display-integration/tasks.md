# Tasks: フレーム表示統合

## 前提条件（小SPEC-11完了）

- [x] useSession実装
- [x] 録画開始/停止動作
- [x] セッション状態管理
- [x] 画面遷移（EmptyState → RecordingScreen → TimelineCanvas）

---

## 実装タスク

### 1. sessionId受け渡し修正 ✅ 完了
- [x] App.tsxでsessionId管理
- [x] RecordingScreen → App.tsx（sessionId渡す）
- [x] App.tsx → TimelineCanvas（sessionId渡す）
- [x] TimelineCanvas propsでsessionId受け取る
- [x] useSession importを削除

**完了**: 2025-11-09 17:10

### 2. バックエンドパス修正 ✅ 完了
- [x] `commands/video.rs` パス修正
  - base_dir: `~/Movies/FlowScriber/`
  - video: `recording.mp4`
  - clicks: `.flowscriber/clicks.json`
  - thumbnails: `.flowscriber/thumbnails/`
- [x] `lib.rs` test_video_path削除
- [x] ビルド確認

**完了**: 2025-11-09 17:06

---

## テストタスク

### 3. フレーム表示テスト
- [ ] アプリ再起動
- [ ] 録画開始
- [ ] 数回クリック
- [ ] 録画停止
- [ ] TimelineCanvas遷移確認
- [ ] フレーム一覧表示確認 ← **今ここ**
- [ ] サムネイル画像表示確認
- [ ] 最近傍フレームハイライト確認

### 4. デバッグ（必要に応じて）
- [ ] ブラウザコンソールエラー確認
- [ ] process_session_frames呼び出し確認
- [ ] サムネイル生成確認（ファイルシステム）
- [ ] パス問題の修正

---

## 完了基準

- [ ] フレームが表示される
- [ ] サムネイル画像が表示される
- [ ] 最近傍フレームハイライトが動作
- [ ] エラーなく動作

---

**Created**: 2025-11-09
**Updated**: 2025-11-09
