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

### 2. バックエンド修正 ✅ 完了
- [x] stopSession戻り値修正（SessionResult → session_id抽出）
- [x] useFrames型修正（thumbnail_path → thumbnail_base64）
- [x] VideoProcessor: base64エンコード実装
- [x] FrameInfo: thumbnail_base64フィールド追加
- [x] base64依存関係追加（0.22）
- [x] VideoProcessorパス修正（session_dir直接渡す）
- [x] ビルド確認

**完了**: 2025-11-09 18:00

### 3. フロントエンド修正 ✅ 完了
- [x] TimelineCanvas: 絵文字 → 実画像表示
- [x] useFrames: convertFileSrc削除、base64直接使用
- [x] lastCapturedId state追加

**完了**: 2025-11-09 17:55

---

## テストタスク

### 4. フレーム表示テスト ✅ 完了
- [x] アプリ再起動
- [x] 録画開始
- [x] 数回クリック
- [x] 録画停止
- [x] TimelineCanvas遷移確認
- [x] フレーム一覧表示確認
- [x] サムネイル画像表示確認
- [x] 最近傍フレームハイライト確認

**完了**: 2025-11-09 18:00

---

## 完了基準

- [x] フレームが表示される
- [x] サムネイル画像が表示される
- [x] 最近傍フレームハイライトが動作
- [x] エラーなく動作

---

## 既知の問題・TODO

### 画質
- サムネイルサイズ: 160x90（画質が低い）
- 改善: 小SPEC-14で対応可能

### スケーラビリティ
- Base64方式: 1000枚以上で問題の可能性
- 改善: 小SPEC-18（PoC）で代替方式検討
  - Option 1: Asset Protocol修正
  - Option 2: HTTP Server
  - Option 3: Custom Protocol

---

**Created**: 2025-11-09
**Completed**: 2025-11-09
