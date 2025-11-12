# Requirements: Custom Protocol for Media Serving
**Related SPECs**: custom-protocol-media-serving

## Background & Context

### User Problems

**現状の問題**:
- ユーザーが出力ディレクトリを選択できる機能を実装したが、Tauriの`assetProtocol.scope`の制限により、スコープ外のディレクトリのファイルにアクセスできない（403 Forbidden）
- `scope`に`$DESKTOP/**`や`$HOME/Movies/**`を追加しても、ユーザーが`~/Documents`や外部ドライブを選択した場合は動作しない
- すべてのディレクトリを許可する`scope: ["**"]`はセキュリティリスクが高く、Tauri非推奨

**影響範囲**:
- 動画プレビュー: 表示されない
- サムネイル: ?マークのまま
- プロジェクト一覧: サムネイル表示不可
- 出力ディレクトリ選択機能: 実質的に機能していない

### Related Issues

**技術的背景**:
- Tauriの`assetProtocol`はビルド時に`scope`が固定される
- `convertFileSrc()`は`asset://`プロトコルに変換するが、スコープ外はブロックされる
- 動的なディレクトリアクセスには、カスタムプロトコルハンドラーが必要

**調査結果**:
- Tauri公式にstreaming exampleあり（Range Requests対応）
- カスタムプロトコルが業界標準のベストプラクティス
- セキュリティを保ちつつ、柔軟なファイルアクセスが可能

## Objectives

1. **カスタムプロトコル`flowscriber://`の実装**
   - 任意のディレクトリからメディアファイルを安全に提供
   - セキュリティ: パス検証によるディレクトリトラバーサル防止

2. **Range Requestsサポート**
   - 動画のシーク機能を実現
   - ブラウザの標準的な動画再生をサポート

3. **既存コードの移行**
   - `convertFileSrc()`から`flowscriber://`への移行
   - 5箇所のファイル参照を更新

## Scope

### In Scope

**バックエンド**:
- カスタムプロトコルハンドラーの実装（`lib.rs`）
- Range Requestsの処理
- パス検証とセキュリティチェック
- MIMEタイプの適切な設定

**フロントエンド**:
- `convertFileSrc()`の置き換え
- `flowscriber://`プロトコルの使用
- 以下のファイルを更新:
  - `TimelineCanvas.tsx`: 動画、サムネイル
  - `ProjectCard.tsx`: プロジェクトサムネイル
  - `useFrames.ts`: フレーム一覧

**URL設計**:
- 動画: `flowscriber://media/{session_id}/video`
- サムネイル: `flowscriber://media/{session_id}/thumbnail/{filename}`

### Out of Scope

- 音声ファイルの配信（将来対応）
- キャッシュ機構（必要になったら追加）
- マルチパートRange Requests（単一Rangeのみサポート）

## Detailed Requirements

### R1: カスタムプロトコルハンドラー

**背景**: 
Tauriの`assetProtocol.scope`は静的で、ユーザーが選択したディレクトリに動的に対応できない。カスタムプロトコルを使用することで、バックエンドでパス検証を行いつつ、柔軟なファイルアクセスを実現する。

**要件**:
- `tauri::Builder::register_uri_scheme_protocol`を使用
- スキーム名: `flowscriber`
- 同期ハンドラー（ファイル読み込みは高速）

### R2: Range Requestsサポート

**背景**:
動画のシーク機能には、HTTP Range Requestsが必須。ブラウザの`<video>`要素は、Range Requestsをサポートしていないと正しく動作しない。

**要件**:
- `Range`ヘッダーの解析
- `206 Partial Content`レスポンス
- `Content-Range`ヘッダーの設定
- 単一Rangeのみサポート（マルチパートは不要）
- 最大チャンクサイズ: 1MB

### R3: セキュリティ

**背景**:
ユーザーが選択したディレクトリ外のファイルにアクセスされないよう、厳密なパス検証が必要。

**要件**:
- セッションIDの検証（`AppState.base_dir`配下のみ許可）
- ディレクトリトラバーサル防止（`..`を含むパスを拒否）
- 許可するファイル:
  - `recording.mp4`
  - `flowscriber/thumbnails/*.png`
- 404エラーの適切な返却

### R4: フロントエンド移行

**背景**:
既存の`convertFileSrc()`を使用している箇所を、新しい`flowscriber://`プロトコルに移行する。

**要件**:
- ヘルパー関数の作成: `getMediaUrl(sessionId, type, filename?)`
- 5箇所の更新:
  1. `TimelineCanvas.tsx`: 動画
  2. `TimelineCanvas.tsx`: サムネイル（手動追加）
  3. `TimelineCanvas.tsx`: サムネイル（調整後）
  4. `ProjectCard.tsx`: プロジェクトサムネイル
  5. `useFrames.ts`: フレーム一覧

---
**Created**: 2025-11-12
