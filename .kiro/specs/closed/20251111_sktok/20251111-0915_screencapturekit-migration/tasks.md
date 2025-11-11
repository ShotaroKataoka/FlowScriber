# Tasks: ScreenCaptureKit移行

**SPEC**: 20251111-0915_screencapturekit-migration

---

## Phase 1: 技術調査 ✅

**想定時間**: 2-3時間

### 1.1 ScreenCaptureKit調査
- [x] Apple公式ドキュメント確認
- [x] 主要API確認（SCStream, SCStreamConfiguration等）
- [x] サンプルコード確認
- [x] 権限要件確認

### 1.2 VideoToolbox調査
- [x] H.264エンコード設定確認
- [x] ハードウェアエンコード有効化方法
- [x] リアルタイムエンコード最適化

### 1.3 Rust実装の選択肢調査
- [x] screencapturekit-rs評価
  - [x] GitHub確認（146 stars, v0.3.6）
  - [x] メンテナンス状況（アクティブ、2025-08更新）
  - [x] API完全性（高い）
  - [x] サンプルコード（豊富）
- [x] 直接FFI検討
  - [x] 実装コスト見積もり（高い）
  - [x] unsafe管理方法（複雑）
- [x] Swift統合検討
  - [x] ビルド方法（複雑）
  - [x] FFI境界設計（困難）

**決定**: screencapturekit-rs を採用

### 1.4 参考実装調査
- [x] scap（クロスプラットフォーム、511 stars）
- [x] apple-media-rs（低レベルバインディング）

### 1.5 PoC実装
- [x] 最小限の録画実装（10秒）
- [x] フレームキャプチャ動作確認（295/300フレーム）
- [x] 動作確認

**Phase 1 完了時刻**: 2025-11-11 09:25

---

## Phase 2: 実装方針決定 ✅

**想定時間**: 1時間

### 2.1 実装アプローチ選定
- [x] video-rs (ffmpeg) vs mp4-rust vs AVFoundation
- [x] 評価マトリクス作成
- [x] 最終決定: AVFoundation (AVAssetWriter)

### 2.2 アーキテクチャ設計
- [x] recorder.rs設計（ScreenCaptureKit + AVAssetWriter）
- [x] エンコーディング戦略（VideoToolbox自動使用）
- [x] MP4コンテナ設計（AVAssetWriter）
- [x] エラーハンドリング設計

### 2.3 リスク評価
- [x] 技術的リスク洗い出し（AVFoundation FFI複雑性）
- [x] 対策検討（apple-media-rs活用）
- [x] スケジュールリスク評価（4-6時間）

**Phase 2 完了時刻**: 2025-11-11 09:30

---

## Phase 3: 実装 ⏳

**想定時間**: 4-6時間

### 3.0 Platform Abstraction Layer
- [x] trait ScreenRecorder設計
- [x] クロスプラットフォーム構造決定
- [x] Windows実装パス確認（scap crate）

### 3.1 Swift実装（macOS）
- [x] ScreenRecorder.swift作成
  - [x] SCStream setup
  - [x] AVAssetWriter setup
  - [x] StreamOutput callback
  - [x] Frame timestamp recording ✅
- [x] ScreenRecorderBridge.swift作成
  - [x] @_cdecl FFI functions
  - [x] Error handling

### 3.2 Rust FFI（macOS）
- [x] recorder_macos.rs作成
  - [x] extern "C" declarations
  - [x] MacOSRecorder struct
  - [x] trait ScreenRecorder implementation
- [x] Platform selection (mod.rs)
  - [x] #[cfg(target_os = "macos")]
  - [x] type PlatformRecorder

### 3.3 Build System
- [x] build.rs作成
  - [x] Swift compilation
  - [x] Framework linking
- [x] Cargo.toml更新
  - [x] Platform-specific dependencies
- [x] Test compilation ✅

### 3.4 Integration
- [x] 既存recorder.rs置き換え
- [x] commands更新
- [x] エラーハンドリング統合
- [x] Swiftリンク問題解決 ✅
  - [x] @_cdecl関数にpublic追加
  - [x] -parse-as-libraryフラグ追加
  - [x] ビルド成功確認

---

## Phase 4: 統合テスト ✅

**想定時間**: 1-2時間

### 4.1 開発環境テスト
- [x] 録画開始・停止
- [x] MP4ファイル生成確認
- [x] ファイル再生確認
- [x] クリック検知との連携確認
- [x] 動画長表示の修正確認

### 4.2 ビルド・配布版テスト
- [x] DMGビルド
- [x] 録画動作確認

### 4.3 品質確認
- [x] 動画品質確認（1080p, 30fps）
- [x] フレームタイムスタンプ記録確認
- [x] 相対時刻による同期確認

**Phase 4 完了時刻**: 2025-11-11 11:04

**スコープ外（次SPEC）**:
- フレーム抽出のネイティブ化（AVAssetImageGenerator）
- 解像度取得のネイティブ化（image crate）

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

**想定総時間**: 8-12時間（1-2日）  
**Created**: 2025-11-11
