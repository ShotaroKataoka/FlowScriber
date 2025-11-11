# Tasks: ScreenCaptureKit移行

**SPEC**: 20251111-0915_screencapturekit-migration

---

## Phase 1: 技術調査 ⏳

**想定時間**: 2-3時間

### 1.1 ScreenCaptureKit調査
- [ ] Apple公式ドキュメント確認
- [ ] 主要API確認（SCStream, SCStreamConfiguration等）
- [ ] サンプルコード確認
- [ ] 権限要件確認

### 1.2 VideoToolbox調査
- [ ] H.264エンコード設定確認
- [ ] ハードウェアエンコード有効化方法
- [ ] リアルタイムエンコード最適化

### 1.3 Rust実装の選択肢調査
- [ ] screencapturekit-rs評価
  - [ ] GitHub確認
  - [ ] メンテナンス状況
  - [ ] API完全性
  - [ ] サンプルコード
- [ ] 直接FFI検討
  - [ ] 実装コスト見積もり
  - [ ] unsafe管理方法
- [ ] Swift統合検討
  - [ ] ビルド方法
  - [ ] FFI境界設計

### 1.4 参考実装調査
- [ ] OBS Studio（C++）
- [ ] 他のmacOS録画アプリ

### 1.5 PoC実装
- [ ] 最小限の録画実装（10秒）
- [ ] MP4ファイル生成
- [ ] 動作確認

---

## Phase 2: 実装方針決定 ⏳

**想定時間**: 1時間

### 2.1 実装アプローチ選定
- [ ] screencapturekit-rs vs 直接FFI vs Swift統合
- [ ] 評価マトリクス作成
- [ ] 最終決定

### 2.2 アーキテクチャ設計
- [ ] recorder.rs設計
- [ ] エンコーディング戦略
- [ ] MP4コンテナ設計
- [ ] エラーハンドリング設計

### 2.3 リスク評価
- [ ] 技術的リスク洗い出し
- [ ] 対策検討
- [ ] スケジュールリスク評価

---

## Phase 3: 実装 ⏳

**想定時間**: 4-6時間

### 3.1 依存関係追加
- [ ] Cargo.toml更新
- [ ] 必要なcrateの追加

### 3.2 recorder.rs書き換え
- [ ] 既存ffmpegコード削除
- [ ] ScreenCaptureKit統合
  - [ ] SCShareableContent取得
  - [ ] SCContentFilter作成
  - [ ] SCStreamConfiguration作成
  - [ ] SCStream作成・開始
- [ ] VideoToolbox統合
  - [ ] VTCompressionSession作成
  - [ ] エンコード設定
  - [ ] フレームエンコード
- [ ] MP4 Writer統合
  - [ ] MP4コンテナ作成
  - [ ] H.264データ書き込み
  - [ ] ファイナライズ

### 3.3 エラーハンドリング
- [ ] RecordingError定義
- [ ] 権限エラー処理
- [ ] エンコードエラー処理
- [ ] ファイルI/Oエラー処理

### 3.4 パフォーマンス最適化
- [ ] フレームドロップ処理
- [ ] メモリプール
- [ ] 非同期I/O

---

## Phase 4: 統合テスト ⏳

**想定時間**: 1-2時間

### 4.1 開発環境テスト
- [ ] 録画開始・停止
- [ ] MP4ファイル生成確認
- [ ] ファイル再生確認
- [ ] クリック検知との連携確認

### 4.2 ビルド・配布版テスト
- [ ] DMGビルド
- [ ] インストール
- [ ] 録画動作確認
- [ ] 依存なしで動作確認

### 4.3 パフォーマンス測定
- [ ] CPU使用率測定（< 30%）
- [ ] メモリ使用量測定（< 500MB）
- [ ] ファイルサイズ測定
- [ ] 録画開始時間測定（< 500ms）

### 4.4 品質確認
- [ ] 動画品質確認（1080p, 30fps）
- [ ] 音声なし確認（将来対応）
- [ ] 競合アプリとの比較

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

**想定総時間**: 8-12時間（1-2日）  
**Created**: 2025-11-11
