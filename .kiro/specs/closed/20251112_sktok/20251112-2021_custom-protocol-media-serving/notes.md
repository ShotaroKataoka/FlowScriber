# Notes: Custom Protocol for Media Serving

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-12 20:21] SPEC作成完了

徹底的な調査を実施してSPECを作成しました。

**調査内容**:
1. 現在のファイル参照箇所を特定（5箇所）
2. Tauriのカスタムプロトコル実装方法を調査
3. Tauri公式のstreaming exampleを取得・分析
4. Range Requestsの実装要件を確認
5. セキュリティ考慮事項を整理

**主要な発見**:
- Tauriの`assetProtocol.scope`はビルド時に固定され、動的なディレクトリアクセスに対応できない
- カスタムプロトコルが業界標準のベストプラクティス
- Tauri公式にRange Requests対応のstreaming exampleが存在
- `http-range`クレートを使用することで、Range Requests処理が簡単に実装できる

**設計のポイント**:
- URL設計: `flowscriber://media/{session_id}/video`と`flowscriber://media/{session_id}/thumbnail/{filename}`
- セキュリティ: `canonicalize()`でパス正規化 + `starts_with()`でbase_dir配下チェック
- パフォーマンス: 最大1MBチャンクでメモリ使用量を制限
- 移行戦略: ヘルパー関数`getMediaUrl()`を作成して、既存の`convertFileSrc()`を置き換え

**次のステップ**:
Phase 1のバックエンド実装から開始します。

### [2025-11-12 20:26] Phase 1 & 2 実装完了

**Phase 1: バックエンド実装**
- `http-range`依存関係を追加
- `lib.rs`にカスタムプロトコルハンドラー`handle_media_protocol()`を実装
- URL解析: `/media/{session_id}/video`と`/media/{session_id}/thumbnail/{filename}`
- パス検証: `canonicalize()`でパス正規化 + `starts_with(base_dir)`チェック
- Range Requests: `HttpRange::parse()`を使用、最大1MBチャンク
- エラーハンドリング: 400/403/404/416/500を適切に返却
- MIMEタイプ: `video/mp4`と`image/png`を設定

**重要な実装ポイント**:
- `AppState.base_dir`を`Mutex<PathBuf>`で保持しているため、出力ディレクトリ変更に動的に対応
- `update_base_dir`コマンドで設定変更時に`base_dir`を更新
- セキュリティ: `canonicalize()`で`..`を含むパスを正規化し、`base_dir`配下のみ許可

**Phase 2: フロントエンド実装**
- `src/utils/media.ts`にヘルパー関数`getMediaUrl()`を作成
- `useFrames.ts`: `convertFileSrc()`を`getMediaUrl()`に置き換え
- `TimelineCanvas.tsx`: 動画、手動追加フレーム、調整後フレームのURL生成を更新
- `ProjectCard.tsx`: プロジェクトサムネイルのURL生成を更新

**ファイル名の抽出**:
- バックエンドから返される`thumbnail_path`は絶対パス
- フロントエンドで`split('/').pop()`または`split('\\').pop()`でファイル名を抽出
- `getMediaUrl(sessionId, 'thumbnail', filename)`で正しいURLを生成

**次のステップ**:
Phase 3のテストを実施します。

### [2025-11-12 21:29] SPEC完了 - カスタムプロトコル実装成功

**Phase 3 & 4 完了**

**重要な発見**:
- Tauriのカスタムプロトコルでは、`flowscriber://media/...`の`media`がホスト名として扱われる
- `request.uri().path()`は`/session_id/video`のように、ホスト名以降のパスを返す
- 当初`/media/session_id/video`を想定していたが、実際は`/session_id/video`だった

**URL解析の修正**:
```rust
// 誤: parts[0] == "media", parts[1] == session_id, parts[2] == media_type
// 正: parts[0] == session_id, parts[1] == media_type
```

**テスト結果**:
- ✅ 動画表示: 正常
- ✅ サムネイル表示: 正常
- ✅ シーク機能: 正常
- ✅ 出力ディレクトリ変更: 正常（デスクトップ、Moviesで確認）
- ✅ プロジェクト一覧のサムネイル: 正常

**クリーンアップ**:
- `tauri.conf.json`から`assetProtocol.scope`を削除（不要になった）
- デバッグログを削除
- コードを整理

**成果**:
- ユーザーが任意のディレクトリを選択しても、動画とサムネイルが正しく表示される
- セキュリティ: パス検証により、`base_dir`配下のファイルのみアクセス可能
- パフォーマンス: Range Requestsにより、動画シークが高速

**残課題**:
- クリックカウントが2ずつ増える問題（別SPEC）

### [2025-11-12 21:38] クリックカウント問題も解決

**問題**:
- 出力ディレクトリを変更するたびに、クリックカウントが2ずつ、3ずつと増えていく
- 原因: `update_base_dir`で`SessionManager::new()`を呼ぶたびに、新しい`ClickDetector`が作られ、グローバルマウスフックが重複登録されていた

**解決策**:
- `ClickDetector`を`AppState`に移動（シングルトン化）
- `SessionManager`は`Arc<ClickDetector>`を受け取るように変更
- `update_base_dir`で`SessionManager`を再作成しても、同じ`ClickDetector`インスタンスを再利用

**コミット**: `22cffd7` - fix(click-detector): prevent duplicate event listeners

---
**Created**: 2025-11-12
