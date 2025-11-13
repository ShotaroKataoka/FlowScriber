# Tasks: Custom Protocol for Media Serving
**Related SPECs**: custom-protocol-media-serving

## Phase 1: バックエンド実装

### 1.1 依存関係追加
- [x] `Cargo.toml`に`http-range = "0.1"`を追加
- [x] `cargo check`で依存関係を確認

### 1.2 カスタムプロトコルハンドラー実装
- [x] `lib.rs`に`register_uri_scheme_protocol`を追加
- [x] URL解析ロジック実装
  - [x] `/media/{session_id}/video`パターン
  - [x] `/media/{session_id}/thumbnail/{filename}`パターン
- [x] パス検証関数`validate_media_path()`実装
  - [x] `base_dir`配下チェック
  - [x] `canonicalize()`でパス正規化
  - [x] ディレクトリトラバーサル防止
- [x] ファイル読み込みロジック実装
  - [x] `recording.mp4`の読み込み
  - [x] `flowscriber/thumbnails/*.png`の読み込み

### 1.3 Range Requests実装
- [x] `Range`ヘッダー解析
- [x] `HttpRange::parse()`使用
- [x] 単一Range処理
  - [x] ファイルシーク
  - [x] 指定範囲読み込み
  - [x] MAX_LEN制限（1MB）
- [x] `206 Partial Content`レスポンス生成
  - [x] `Content-Range`ヘッダー
  - [x] `Content-Length`ヘッダー
- [x] 全体読み込み（Rangeなし）
  - [x] `200 OK`レスポンス

### 1.4 エラーハンドリング
- [x] 404 Not Found（ファイル未存在）
- [x] 400 Bad Request（不正なURL）
- [x] 403 Forbidden（パストラバーサル）
- [x] 416 Range Not Satisfiable（不正なRange）
- [x] 500 Internal Server Error（I/Oエラー）

### 1.5 MIMEタイプ設定
- [x] `video/mp4`（動画）
- [x] `image/png`（サムネイル）

## Phase 2: フロントエンド実装

### 2.1 ヘルパー関数作成
- [x] `src/utils/media.ts`作成
- [x] `getMediaUrl()`関数実装
  - [x] `video`タイプ
  - [x] `thumbnail`タイプ
- [x] TypeScript型定義

### 2.2 useFrames.ts更新
- [x] `getMediaUrl()`をインポート
- [x] `convertFileSrc()`を`getMediaUrl()`に置き換え
  - [x] サムネイルURL生成
- [x] 動作確認

### 2.3 TimelineCanvas.tsx更新
- [x] `getMediaUrl()`をインポート
- [x] 動画URL生成を`getMediaUrl()`に置き換え
  - [x] `<video src={...}>`
- [x] サムネイルURL生成を`getMediaUrl()`に置き換え
  - [x] 手動追加フレーム
  - [x] 調整後フレーム
- [x] `convertFileSrc`のインポート削除

### 2.4 ProjectCard.tsx更新
- [x] `getMediaUrl()`をインポート
- [x] プロジェクトサムネイルURL生成を`getMediaUrl()`に置き換え
- [x] `convertFileSrc`のインポート削除

## Phase 3: テスト

### 3.1 動画再生テスト
- [x] 動画が表示されることを確認
- [x] 再生/一時停止が動作することを確認
- [x] シーク機能が動作することを確認
  - [x] シークバーをドラッグ
  - [x] キーボード操作（←→）

### 3.2 サムネイル表示テスト
- [x] フレーム一覧のサムネイルが表示されることを確認
- [x] プロジェクト一覧のサムネイルが表示されることを確認
- [x] 手動追加フレームのサムネイルが表示されることを確認

### 3.3 異なるディレクトリでのテスト
- [x] デスクトップに保存して動作確認
- [x] Moviesに保存して動作確認
- [ ] Documentsに保存して動作確認
- [ ] 外部ドライブに保存して動作確認（可能なら）

### 3.4 エラーケーステスト
- [ ] 存在しないセッションIDでアクセス → 404
- [ ] 存在しないファイル名でアクセス → 404
- [ ] 不正なURL形式でアクセス → 400

## Phase 4: クリーンアップ

### 4.1 設定ファイル更新
- [ ] `tauri.conf.json`から`assetProtocol.scope`を削除（不要）
- [ ] 設定が正しいことを確認

### 4.2 コード整理
- [ ] `convertFileSrc`の使用箇所が残っていないか確認
- [ ] 不要なインポートを削除
- [ ] コメント追加（必要に応じて）

### 4.3 ドキュメント更新
- [ ] `notes.md`に実装内容を記録
- [ ] 発見した問題や解決策を記録

## Phase 5: 完了

### 5.1 動作確認
- [ ] すべての機能が正常に動作することを確認
- [ ] パフォーマンスに問題がないことを確認
- [ ] メモリリークがないことを確認

### 5.2 SPEC完了
- [ ] `report.md`作成
- [ ] SPECを`closed`に移動

---
**Created**: 2025-11-12
