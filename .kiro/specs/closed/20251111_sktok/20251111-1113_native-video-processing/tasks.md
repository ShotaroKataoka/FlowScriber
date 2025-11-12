# Tasks: ネイティブ動画処理への移行

**SPEC**: 20251111-1113_native-video-processing

---

## Phase 1: Platform Abstraction Layer ✅

**想定時間**: 1時間

### 1.1 Trait定義
- [x] `src/core/video_processor_trait.rs` 作成
  - [x] `trait VideoProcessor` 定義
  - [x] `extract_frame()` メソッド
  - [x] ドキュメント追加

- [x] `src/core/image_metadata_trait.rs` 作成
  - [x] `trait ImageMetadata` 定義
  - [x] `get_dimensions()` メソッド
  - [x] ドキュメント追加

### 1.2 Platform Selection
- [x] `src/core/mod.rs` 更新
  - [x] Platform-specific module imports
  - [x] `PlatformVideoProcessor` type alias
  - [x] `PlatformImageMetadata` type alias
  - [x] 録画実装と同じパターン確認

---

## Phase 2: macOS実装 (AVFoundation) ✅

**想定時間**: 2-3時間

### 2.1 Swift実装
- [x] `src/swift/VideoProcessor.swift` 作成
  - [x] `VideoProcessor` class
  - [x] `extractFrame()` メソッド
  - [x] AVAssetImageGenerator使用
  - [x] PNG保存処理
  - [x] エラーハンドリング

- [x] `src/swift/ImageMetadata.swift` 作成（VideoProcessor.swiftに統合）
  - [x] `ImageMetadata` class
  - [x] `getDimensions()` メソッド
  - [x] AVAsset使用（動画）
  - [x] NSImage使用（画像）
  - [x] エラーハンドリング

- [x] `src/swift/VideoProcessorBridge.swift` 作成
  - [x] `@_cdecl("swift_extract_frame")` 関数
  - [x] `@_cdecl("swift_get_dimensions")` 関数
  - [x] `@_cdecl("swift_free_string")` 関数
  - [x] エラーメッセージ伝達
  - [x] `public` キーワード追加

### 2.2 Rust FFI実装
- [x] `src/core/video_processor_macos.rs` 作成
  - [x] `extern "C"` 宣言
  - [x] `MacOSVideoProcessor` struct
  - [x] `VideoProcessor` trait実装
  - [x] `Send + Sync` 実装
  - [x] エラーハンドリング

- [x] `src/core/image_metadata_macos.rs` 作成
  - [x] `extern "C"` 宣言
  - [x] `MacOSImageMetadata` struct
  - [x] `ImageMetadata` trait実装
  - [x] `Send + Sync` 実装
  - [x] エラーハンドリング

### 2.3 Build System
- [x] `build.rs` 更新
  - [x] Swift compilation追加
  - [x] `libvideoprocessor.dylib` ビルド
  - [x] Framework linking (AVFoundation, AppKit)
  - [x] `-parse-as-library` フラグ
  - [x] 録画実装のビルドと統合

- [x] ビルドテスト
  - [x] `cargo build` 成功確認
  - [x] Swift symbols確認 (`nm -gU`)
  - [x] Framework linking確認

---

## Phase 3: 既存コード統合 ✅

**想定時間**: 1時間

### 3.1 video_processor.rs更新
- [x] `VideoProcessorService` 更新
  - [x] `PlatformVideoProcessor` 使用
  - [x] `extract_frame()` 実装変更
  - [x] ffmpegコード削除
  - [x] エラーハンドリング統合

- [x] 既存機能の動作確認
  - [x] フレーム抽出テスト
  - [x] タイムスタンプ精度確認
  - [x] PNG品質確認

### 3.2 pptx_generator.rs更新
- [x] `PPTXGenerator` 更新
  - [x] `PlatformImageMetadata` 使用
  - [x] `get_image_dimensions()` 実装変更
  - [x] ffprobeコード削除
  - [x] エラーハンドリング統合

- [x] 既存機能の動作確認
  - [x] 解像度取得テスト
  - [x] 動画・画像両対応確認

### 3.3 レガシーコード削除
- [x] `get_ffmpeg_path()` 削除
- [x] `get_ffprobe_path()` 削除
- [x] ffmpeg関連のコメント削除

---

## Phase 4: ffmpeg完全削除 ✅

**想定時間**: 30分

### 4.1 設定ファイル更新
- [x] `tauri.conf.json` 更新
  - [x] ffmpegバンドル削除（既に削除済み）
  - [x] ffprobeバンドル削除（既に削除済み）

### 4.2 依存関係クリーンアップ
- [x] 不要なコード削除確認
- [x] ビルドサイズ確認

### 4.3 統合テスト
- [x] 録画 → フレーム抽出 → PowerPoint生成
  - [x] 全体フロー動作確認
  - [x] エラーハンドリング確認
  - [x] パフォーマンス確認

- [x] DMGビルド
  - [x] ビルド成功確認
  - [x] ffmpeg不要で動作確認
  - [x] 配布サイズ確認

---

## Completion Checklist ✅

- [x] Phase 1完了
- [x] Phase 2完了
- [x] Phase 3完了
- [x] Phase 4完了
- [x] notes.md記録
- [ ] report.md作成
- [ ] SPECクローズ

---

## Completion Checklist ✅

- [ ] Phase 1完了
- [ ] Phase 2完了
- [ ] Phase 3完了
- [ ] Phase 4完了
- [ ] notes.md記録
- [ ] report.md作成
- [ ] SPECクローズ

---

**想定総時間**: 4.5-5.5時間  
**Created**: 2025-11-11
