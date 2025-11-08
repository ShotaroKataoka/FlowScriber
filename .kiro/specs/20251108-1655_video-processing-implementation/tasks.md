# Tasks: 動画処理実装

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-7)

## Phase 1: Models Layer更新

### ClickEvent更新
- [x] `src/models/click.rs`に`relative_time`フィールドを追加

### FrameInfo作成
- [x] `src/models/frame.rs`を作成
- [x] `FrameInfo` structを定義
- [x] `src/models/mod.rs`にモジュール登録

## Phase 2: Core Layer更新

### SessionManager更新
- [x] `recording_start_time`フィールドを追加
- [x] `start()`で録画開始時刻を記録
- [x] `start()`でクリック検知に開始時刻を渡す

### ClickDetector更新
- [x] `recording_start_time`フィールドを追加
- [x] `start_with_time()`メソッドを実装
- [x] クリック検知時に相対時刻を計算

### VideoProcessor作成
- [x] `src/core/video_processor.rs`を作成
- [x] `VideoProcessor` structを定義
- [x] `extract_frame()`メソッドを実装（ffmpeg使用）
- [x] `generate_thumbnail()`メソッドを実装
- [x] `process_clicks()`メソッドを実装
- [x] `src/core/mod.rs`にモジュール登録
- [x] 動画長さ超過時の対応（clamp処理）

## Phase 3: Commands Layer実装

### ビデオコマンド
- [x] `src/commands/video.rs`を作成
- [x] `process_session_frames`コマンドを実装
- [x] `src/commands/mod.rs`にモジュール登録
- [x] `src/lib.rs`の`invoke_handler`に登録

## Phase 4: テスト

### Manual Tests
- [x] 既存セッションでテスト
- [x] `process_session_frames`を実行
- [x] `thumbnails/`ディレクトリが作成されることを確認
- [x] フレーム画像が抽出されることを確認（4フレーム）
- [x] サムネイルが生成されることを確認（4サムネイル）

### データ構造確認
```
session_20251108_172224/
├── video.mp4
├── clicks.json (relative_time含む)
└── thumbnails/
    ├── frame_0.549.png (531KB)
    ├── frame_1.271.png (531KB)
    ├── frame_2.832.png (1.1MB)
    ├── frame_4.713.png (619KB)
    ├── thumb_frame_0.549.png (8.7KB)
    ├── thumb_frame_1.271.png (8.7KB)
    ├── thumb_frame_2.832.png (11KB)
    └── thumb_frame_4.713.png (8.8KB)
```

## Phase 5: ドキュメント

### notes.md更新
- [ ] 実装中の発見を記録
- [ ] 相対時刻アプローチの判断理由を記録
- [ ] フレームドロップ検証結果を記録

### コミット
- [ ] `git status`で変更ファイルを確認
- [ ] 関連ファイルのみを`git add`
- [ ] `✨ feat(video-processing): implement frame extraction with relative time`でコミット

## Completion Checklist

- [x] 相対時刻が正確に記録される
- [x] フレーム抽出が正常に動作する
- [x] サムネイルが生成される
- [x] 動画長さ超過時の対応
- [x] コードがdesign_philosophy.mdに従っている
- [ ] notes.mdに実装記録が残っている

---
**Created**: 2025-11-08
