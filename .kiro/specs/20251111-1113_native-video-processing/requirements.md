# Requirements: ネイティブ動画処理への移行

**Related SPECs**: 20251111-0915_screencapturekit-migration

## Background & Context

### 現状の問題

**ffmpeg依存の残存**:
- 録画: ✅ ScreenCaptureKit + AVAssetWriterに移行済み
- フレーム抽出: ❌ ffmpegコマンド使用中
- 解像度取得: ❌ ffprobeコマンド使用中

**問題点**:
1. 外部バイナリ依存（配布が複雑）
2. パフォーマンス（プロセス起動オーバーヘッド）
3. 品質（ネイティブAPIより劣る可能性）
4. 一貫性（録画はネイティブ、処理はffmpeg）

### 競合アプリの実装

**Loom / ScreenFlow / CleanShot X**:
- すべてAVFoundation一択
- 理由: 品質、パフォーマンス、安定性
- macOS専用機能を最大限活用

### Related Issues

- ffmpegバイナリのバンドル問題
- クロスプラットフォーム対応の準備

---

## Objectives

1. **ffmpeg依存の完全削除**
   - フレーム抽出をAVAssetImageGeneratorで置き換え
   - 解像度取得をAVAssetで置き換え

2. **世界レベルの品質**
   - Appleの最適化を最大限活用
   - ハードウェアアクセラレーション

3. **プラットフォーム抽象化**
   - trait定義で将来のWindows対応を準備
   - 録画実装と同じアーキテクチャ

4. **パフォーマンス向上**
   - プロセス起動オーバーヘッド削減
   - ネイティブAPIの高速化

---

## Scope

### In Scope

**Phase 1: Platform Abstraction Layer**
- `trait VideoProcessor` 定義
- `trait ImageMetadata` 定義
- Platform selection (`mod.rs`)

**Phase 2: macOS実装 (AVFoundation)**
- Swift実装:
  - `VideoProcessor.swift` (AVAssetImageGenerator)
  - `ImageMetadata.swift` (AVAsset)
  - `VideoProcessorBridge.swift` (FFI)
- Rust FFI:
  - `video_processor_macos.rs`
  - `image_metadata_macos.rs`
- Build system:
  - `build.rs`更新（Swift compilation）

**Phase 3: 既存コード統合**
- `video_processor.rs` → trait使用
- `pptx_generator.rs` → trait使用
- エラーハンドリング統合

**Phase 4: ffmpeg完全削除**
- `tauri.conf.json`からffmpeg/ffprobe削除
- 依存関係クリーンアップ
- テスト

### Out of Scope

- 動画のリサイズ（現在未使用の機能）
- Windows実装（将来対応）
- 動画エンコード（既に対応済み）

---

## Detailed Requirements

### 1. Platform Abstraction Layer

**目的**: 録画実装と同じアーキテクチャで統一

**設計**:
```rust
// src/core/video_processor_trait.rs
pub trait VideoProcessor: Send + Sync {
    fn extract_frame(&self, video_path: &Path, timestamp: f64, output_path: &Path) -> Result<()>;
}

// src/core/image_metadata_trait.rs
pub trait ImageMetadata: Send + Sync {
    fn get_dimensions(&self, path: &Path) -> Result<(u32, u32)>;
}

// src/core/mod.rs
#[cfg(target_os = "macos")]
pub type PlatformVideoProcessor = video_processor_macos::MacOSVideoProcessor;

#[cfg(target_os = "windows")]
pub type PlatformVideoProcessor = video_processor_windows::WindowsVideoProcessor;
```

**理由**:
- 録画実装（`recorder_trait.rs`）と同じパターン
- 将来のWindows対応が容易
- テストしやすい

### 2. macOS実装 (AVFoundation)

**AVAssetImageGenerator (フレーム抽出)**:
```swift
class VideoProcessor {
    func extractFrame(videoPath: String, timestamp: Double, outputPath: String) throws {
        let asset = AVAsset(url: URL(fileURLWithPath: videoPath))
        let generator = AVAssetImageGenerator(asset: asset)
        generator.requestedTimeToleranceBefore = .zero
        generator.requestedTimeToleranceAfter = .zero
        
        let time = CMTime(seconds: timestamp, preferredTimescale: 600)
        let cgImage = try generator.copyCGImage(at: time, actualTime: nil)
        
        // Save as PNG
        let image = NSImage(cgImage: cgImage, size: NSSize(width: cgImage.width, height: cgImage.height))
        // ... save to outputPath
    }
}
```

**AVAsset (解像度取得)**:
```swift
class ImageMetadata {
    func getDimensions(path: String) throws -> (Int, Int) {
        let asset = AVAsset(url: URL(fileURLWithPath: path))
        
        if let track = asset.tracks(withMediaType: .video).first {
            let size = track.naturalSize
            return (Int(size.width), Int(size.height))
        }
        
        // Fallback for images
        if let image = NSImage(contentsOfFile: path) {
            return (Int(image.size.width), Int(image.size.height))
        }
        
        throw NSError(...)
    }
}
```

**理由**:
- AVAssetImageGenerator: ピクセル完璧、ハードウェアデコード
- AVAsset: 動画・画像両対応、メタデータ完全取得
- 録画実装と同じSwift FFIパターン

### 3. 品質要件

**フレーム抽出**:
- 精度: ±1フレーム以内（`requestedTimeToleranceBefore/After = .zero`）
- 品質: ロスレス（PNG出力）
- パフォーマンス: 100フレーム抽出 < 2秒

**解像度取得**:
- 対応形式: 動画（MP4, MOV）、画像（PNG, JPEG）
- 精度: ピクセル単位で正確

### 4. エラーハンドリング

**想定エラー**:
- ファイルが存在しない
- 対応していないフォーマット
- タイムスタンプが範囲外
- ディスク容量不足

**対応**:
- Swift側でエラーをキャッチ
- FFI経由でRustにエラーメッセージ伝達
- 録画実装と同じパターン

---

## Success Criteria

1. ✅ ffmpegバイナリ不要で動作
2. ✅ フレーム抽出が正常動作（既存機能と同等以上）
3. ✅ 解像度取得が正常動作（既存機能と同等）
4. ✅ Platform abstraction layer実装
5. ✅ ビルド・配布が成功
6. ✅ パフォーマンス向上（ffmpegより高速）

---

**Created**: 2025-11-11
