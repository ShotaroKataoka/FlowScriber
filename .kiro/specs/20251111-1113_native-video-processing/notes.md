# Notes: ネイティブ動画処理への移行

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-11 11:13] SPEC作成完了 📋

**Q-SPECインタビュー結果**:
- ffmpeg依存の完全削除
- AVFoundation一択（世界レベルの品質）
- Platform abstraction layer（録画実装と統一）
- フレーム抽出 + 解像度取得

**実装方針**:
- Phase 1: Platform Abstraction Layer（1時間）
- Phase 2: macOS実装 (AVFoundation)（2-3時間）
- Phase 3: 既存コード統合（1時間）
- Phase 4: ffmpeg完全削除（30分）

**想定総時間**: 4.5-5.5時間

**参考実装**: 20251111-0915_screencapturekit-migration（録画実装）

**技術選定の理由**:
- AVAssetImageGenerator: ピクセル完璧、ハードウェアデコード
- AVAsset: 動画・画像両対応、メタデータ完全取得
- 録画実装と同じSwift FFIパターン
- Loom, ScreenFlow, CleanShot Xと同じアプローチ

次のステップ: Phase 1 Platform Abstraction Layer実装開始

---
**Created**: 2025-11-11


### [2025-11-11 11:17] Phase 1-2完了 ✅

**Phase 1: Platform Abstraction Layer**:
- ✅ `video_processor_trait.rs` 作成
- ✅ `image_metadata_trait.rs` 作成
- ✅ `mod.rs` 更新（Platform selection）
- ✅ 録画実装と同じパターンで統一

**Phase 2: macOS実装 (AVFoundation)**:
- ✅ `VideoProcessor.swift` 作成
  - AVAssetImageGenerator使用
  - PNG保存処理
- ✅ `VideoProcessorBridge.swift` 作成
  - `@_cdecl` + `public` FFI関数
  - エラーメッセージ伝達
- ✅ `video_processor_macos.rs` 作成
  - Rust FFI実装
  - `Send + Sync` 実装
- ✅ `image_metadata_macos.rs` 作成
  - Rust FFI実装
  - `Send + Sync` 実装
- ✅ `build.rs` 更新
  - VideoProcessor Swift compilation追加
  - AppKit framework linking追加

**ビルド結果**: ✅ 成功（13.46s）

**Swift symbols確認**:
```
_swift_extract_frame
_swift_get_dimensions
_swift_free_string
```

すべてのシンボルが正しくエクスポートされている。

**次のステップ**: Phase 3 既存コード統合
