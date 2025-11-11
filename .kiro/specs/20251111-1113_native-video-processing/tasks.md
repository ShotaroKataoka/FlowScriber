# Tasks: ネイティブ動画処理への移行

**SPEC**: 20251111-1113_native-video-processing

---

## Phase 1: Platform Abstraction Layer ⏳

**想定時間**: 1時間

### 1.1 Trait定義
- [ ] `src/core/video_processor_trait.rs` 作成
  - [ ] `trait VideoProcessor` 定義
  - [ ] `extract_frame()` メソッド
  - [ ] ドキュメント追加

- [ ] `src/core/image_metadata_trait.rs` 作成
  - [ ] `trait ImageMetadata` 定義
  - [ ] `get_dimensions()` メソッド
  - [ ] ドキュメント追加

### 1.2 Platform Selection
- [ ] `src/core/mod.rs` 更新
  - [ ] Platform-specific module imports
  - [ ] `PlatformVideoProcessor` type alias
  - [ ] `PlatformImageMetadata` type alias
  - [ ] 録画実装と同じパターン確認

---

## Phase 2: macOS実装 (AVFoundation) ⏳

**想定時間**: 2-3時間

### 2.1 Swift実装
- [ ] `src/swift/VideoProcessor.swift` 作成
  - [ ] `VideoProcessor` class
  - [ ] `extractFrame()` メソッド
  - [ ] AVAssetImageGenerator使用
  - [ ] PNG保存処理
  - [ ] エラーハンドリング

- [ ] `src/swift/ImageMetadata.swift` 作成
  - [ ] `ImageMetadata` class
  - [ ] `getDimensions()` メソッド
  - [ ] AVAsset使用（動画）
  - [ ] NSImage使用（画像）
  - [ ] エラーハンドリング

- [ ] `src/swift/VideoProcessorBridge.swift` 作成
  - [ ] `@_cdecl("swift_extract_frame")` 関数
  - [ ] `@_cdecl("swift_get_dimensions")` 関数
  - [ ] `@_cdecl("swift_free_string")` 関数
  - [ ] エラーメッセージ伝達
  - [ ] `public` キーワード追加

### 2.2 Rust FFI実装
- [ ] `src/core/video_processor_macos.rs` 作成
  - [ ] `extern "C"` 宣言
  - [ ] `MacOSVideoProcessor` struct
  - [ ] `VideoProcessor` trait実装
  - [ ] `Send + Sync` 実装
  - [ ] エラーハンドリング

- [ ] `src/core/image_metadata_macos.rs` 作成
  - [ ] `extern "C"` 宣言
  - [ ] `MacOSImageMetadata` struct
  - [ ] `ImageMetadata` trait実装
  - [ ] `Send + Sync` 実装
  - [ ] エラーハンドリング

### 2.3 Build System
- [ ] `build.rs` 更新
  - [ ] Swift compilation追加
  - [ ] `libvideoprocessor.dylib` ビルド
  - [ ] Framework linking (AVFoundation, AppKit)
  - [ ] `-parse-as-library` フラグ
  - [ ] 録画実装のビルドと統合

- [ ] ビルドテスト
  - [ ] `cargo build` 成功確認
  - [ ] Swift symbols確認 (`nm -gU`)
  - [ ] Framework linking確認

---

## Phase 3: 既存コード統合 ⏳

**想定時間**: 1時間

### 3.1 video_processor.rs更新
- [ ] `VideoProcessorService` 更新
  - [ ] `PlatformVideoProcessor` 使用
  - [ ] `extract_frame()` 実装変更
  - [ ] ffmpegコード削除
  - [ ] エラーハンドリング統合

- [ ] 既存機能の動作確認
  - [ ] フレーム抽出テスト
  - [ ] タイムスタンプ精度確認
  - [ ] PNG品質確認

### 3.2 pptx_generator.rs更新
- [ ] `PPTXGenerator` 更新
  - [ ] `PlatformImageMetadata` 使用
  - [ ] `get_image_dimensions()` 実装変更
  - [ ] ffprobeコード削除
  - [ ] エラーハンドリング統合

- [ ] 既存機能の動作確認
  - [ ] 解像度取得テスト
  - [ ] 動画・画像両対応確認

### 3.3 レガシーコード削除
- [ ] `get_ffmpeg_path()` 削除
- [ ] `get_ffprobe_path()` 削除
- [ ] ffmpeg関連のコメント削除

---

## Phase 4: ffmpeg完全削除 ⏳

**想定時間**: 30分

### 4.1 設定ファイル更新
- [ ] `tauri.conf.json` 更新
  - [ ] ffmpegバンドル削除
  - [ ] ffprobeバンドル削除

### 4.2 依存関係クリーンアップ
- [ ] 不要なコード削除確認
- [ ] ビルドサイズ確認

### 4.3 統合テスト
- [ ] 録画 → フレーム抽出 → PowerPoint生成
  - [ ] 全体フロー動作確認
  - [ ] エラーハンドリング確認
  - [ ] パフォーマンス確認

- [ ] DMGビルド
  - [ ] ビルド成功確認
  - [ ] ffmpeg不要で動作確認
  - [ ] 配布サイズ確認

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
