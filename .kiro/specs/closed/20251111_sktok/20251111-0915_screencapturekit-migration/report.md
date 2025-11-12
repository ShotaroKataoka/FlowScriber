# Report: ScreenCaptureKit移行

**SPEC**: 20251111-0915_screencapturekit-migration  
**Created**: 2025-11-11 09:15  
**Completed**: 2025-11-11 11:04  
**Duration**: 約2時間

---

## 概要

macOS録画機能をffmpegベースからScreenCaptureKit + AVAssetWriterのネイティブ実装に移行。

---

## 達成内容

### ✅ 実装完了

1. **ScreenCaptureKit統合**
   - Swift実装（ScreenRecorder.swift）
   - Rust FFI bridge（recorder_macos.rs）
   - Platform abstraction layer

2. **AVAssetWriter統合**
   - H.264エンコード（VideoToolbox自動使用）
   - MP4コンテナ書き込み
   - リアルタイムエンコード最適化

3. **フレームタイムスタンプ記録**
   - frame_timestamps.json生成
   - 相対時刻による同期
   - クリックとの完全同期

4. **ビルドシステム**
   - build.rsでSwiftコンパイル
   - Framework自動リンク
   - DMGビルド成功

### 🐛 修正した問題

**動画長異常表示**
- 原因: `ProcessInfo.processInfo.systemUptime`（システム起動時刻）使用
- 修正: 録画開始からの相対時刻に統一
- 結果: 動画の長さが正しく表示

---

## 技術的成果

### アーキテクチャ

```
ScreenCaptureKit (フレームキャプチャ)
    ↓ CMSampleBuffer
AVAssetWriter (MP4書き込み)
    ↓ AVAssetWriterInput (H.264エンコード)
VideoToolbox (ハードウェアエンコード)
    ↓
recording.mp4 + frame_timestamps.json
```

### 品質

- 解像度: 1920x1080
- フレームレート: 30fps
- コーデック: H.264
- ビットレート: 5Mbps
- タイムスタンプ精度: マイクロ秒

### 依存関係

**削減**:
- ❌ ffmpeg（録画用）→ 削除完了

**残存**:
- ⚠️ ffmpeg（フレーム抽出用）→ 次SPECで対応
- ⚠️ ffprobe（解像度取得用）→ 次SPECで対応

---

## 学んだこと

### Swift FFI

1. **@_cdecl + public + -parse-as-library が必須**
   - @_cdeclだけでは不十分
   - publicキーワード必須
   - コンパイルフラグ重要

2. **タイムスタンプの統一**
   - 相対時刻がベスト
   - システム時刻は使わない
   - すべて同じ基準で統一

3. **AVAssetWriter**
   - startSession(atSourceTime: .zero)で開始
   - endSession()に正しいタイムスタンプ必須
   - 最後のフレーム追加は不要

---

## 次のステップ

### 優先度1: フレーム抽出のネイティブ化
- AVAssetImageGeneratorで置き換え
- ffmpeg依存を完全削除

### 優先度2: 解像度取得のネイティブ化
- image crateで置き換え
- ffprobe依存を削除

### 将来: Windows対応
- scap crateでWindows.Graphics.Capture使用
- 同じPlatform abstraction layer活用

---

## 成果物

- `src-tauri/src/swift/ScreenRecorder.swift`
- `src-tauri/src/swift/ScreenRecorderBridge.swift`
- `src-tauri/src/core/recorder_macos.rs`
- `src-tauri/src/core/recorder_trait.rs`
- `src-tauri/build.rs`
- `frame_timestamps.json`（録画時生成）

---

**Status**: ✅ Completed  
**Next SPEC**: フレーム抽出のネイティブ化
