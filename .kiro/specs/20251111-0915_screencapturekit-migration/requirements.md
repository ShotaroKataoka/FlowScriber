# Requirements: ScreenCaptureKit移行

**Related SPECs**: 
- 20251108-1404_migration-master-plan
- 20251111-0830_macos-dmg-build（保留）

## Background & Context

### User Problems

**現状の問題**:
- ffmpegコマンド依存により配布版アプリが動作しない
- ffmpegバンドルは複雑（100MB+、依存ライブラリ多数）
- 世界トップレベル（Loom、ScreenFlow等）と競合するには技術的負債

**競合アプリの品質**:
- **Loom**: 瞬時起動、高品質、軽量
- **ScreenFlow**: プロ向け、高機能
- **CleanShot X**: 軽量、高速、macOS最適化

### Related Issues

- 配布版アプリで録画不可（ffmpeg not found）
- 開発環境ではHomebrew ffmpegに依存
- クロスプラットフォーム対応の複雑さ

## Objectives

1. **ffmpeg依存の排除**: ネイティブmacOS APIへの移行
2. **世界最高品質の実現**: ScreenCaptureKit + VideoToolbox
3. **配布可能なアプリ**: 依存なしで動作
4. **パフォーマンス向上**: ハードウェアエンコード活用

## Scope

### In Scope

**Phase 1: 技術調査（2-3時間）**
- ScreenCaptureKit API調査
  - SCStream, SCStreamConfiguration
  - SCContentFilter（ウィンドウ/ディスプレイ選択）
  - SCStreamOutput（フレーム取得）
- VideoToolbox調査
  - VTCompressionSession（H.264エンコード）
  - ハードウェアエンコード設定
- Rust実装の選択肢
  - screencapturekit-rs評価
  - 直接FFI（Objective-C/Swift）
  - 既存実装の参考（OBS Studio等）
- PoC実装（最小限）

**Phase 2: 実装方針決定（1時間）**
- 実装アプローチ選定
  - screencapturekit-rs vs 直接FFI
  - エンコーディング戦略
- アーキテクチャ設計
  - recorder.rs設計
  - エラーハンドリング
- リスク評価
  - 技術的リスク
  - スケジュールリスク

**Phase 3: 実装（4-6時間）**
- recorder.rs完全書き換え
  - ScreenCaptureKit統合
  - VideoToolboxエンコード
  - MP4コンテナ生成
- エラーハンドリング
  - 権限エラー
  - エンコードエラー
- パフォーマンス最適化
  - フレームレート制御
  - メモリ管理

**Phase 4: 統合テスト（1-2時間）**
- 開発環境テスト
  - 録画開始・停止
  - ファイル生成確認
  - 品質確認
- ビルド・配布版テスト
  - DMGビルド
  - インストール
  - 録画動作確認
- パフォーマンス測定
  - CPU使用率
  - メモリ使用量
  - ファイルサイズ

### Out of Scope

- Windows対応（Phase 5以降）
- Linux対応
- 既存ライブラリでの妥協
- クロスプラットフォーム抽象化

## Detailed Requirements

### Phase 1: 技術調査

**ScreenCaptureKit調査**:
- 最小システム要件: macOS 12.3+
- 主要API:
  - `SCShareableContent`: 録画可能なコンテンツ取得
  - `SCStreamConfiguration`: 録画設定（解像度、FPS等）
  - `SCStream`: 録画ストリーム
  - `SCStreamOutput`: フレームデータ取得
- 権限: 画面録画権限（Privacy & Security）

**VideoToolbox調査**:
- H.264エンコード設定
- ハードウェアエンコード有効化
- ビットレート、キーフレーム間隔
- リアルタイムエンコード最適化

**Rust実装の選択肢**:
1. **screencapturekit-rs**
   - メリット: Rust wrapper、型安全
   - デメリット: メンテナンス状況不明、機能不足の可能性
   
2. **直接FFI**（Objective-C/Swift）
   - メリット: 完全制御、最新API使用可能
   - デメリット: 実装コスト高、unsafe多用
   
3. **参考実装**
   - OBS Studio（C++）
   - Loom（推測: Electron + ネイティブモジュール）

**PoC要件**:
- 最小限の録画実装（10秒録画）
- MP4ファイル生成
- 動作確認

### Phase 2: 実装方針決定

**選定基準**:
- 実装コスト vs 品質
- メンテナンス性
- パフォーマンス
- 将来の拡張性

**アーキテクチャ設計**:
```rust
pub struct ScreenRecorder {
    stream: Option<SCStream>,
    encoder: Option<VTCompressionSession>,
    output_file: Option<File>,
    state: RecordingState,
}
```

**エンコーディング戦略**:
- リアルタイムエンコード（現在と同じ）
- ハードウェアエンコード優先
- フォールバック: ソフトウェアエンコード

### Phase 3: 実装

**recorder.rs書き換え**:
- `start()`: SCStream開始、VTCompressionSession作成
- `stop()`: ストリーム停止、ファイル書き込み完了
- フレームコールバック: エンコード → ファイル書き込み

**エラーハンドリング**:
- 権限エラー: ユーザーに権限要求を促す
- エンコードエラー: ログ記録、リトライ
- ファイルI/Oエラー: ディスク容量確認

**パフォーマンス最適化**:
- フレームレート: 30fps（設定可能）
- 解像度: ディスプレイ解像度（設定可能）
- ビットレート: 自動調整

### Phase 4: 統合テスト

**テスト項目**:
- [ ] 録画開始・停止
- [ ] MP4ファイル生成
- [ ] ファイル再生可能
- [ ] クリック検知との連携
- [ ] 配布版アプリで動作
- [ ] CPU使用率 < 30%
- [ ] メモリ使用量 < 500MB

**品質基準**:
- 動画品質: Loom級（高品質、軽量）
- 起動速度: 1秒以内
- 録画開始: 瞬時（< 500ms）

---

## Success Criteria

1. ✅ ffmpeg依存なしで録画可能
2. ✅ 配布版アプリで録画動作
3. ✅ 動画品質: 競合アプリと同等以上
4. ✅ パフォーマンス: CPU < 30%, メモリ < 500MB
5. ✅ 開発環境・配布版両方で動作確認

---
**Created**: 2025-11-11
