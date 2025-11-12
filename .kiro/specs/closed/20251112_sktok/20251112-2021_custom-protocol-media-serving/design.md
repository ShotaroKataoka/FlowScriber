# Design: Custom Protocol for Media Serving
**Related SPECs**: custom-protocol-media-serving

## Architecture Overview

```
Frontend (React)
    ↓ flowscriber://media/{session_id}/video
    ↓ flowscriber://media/{session_id}/thumbnail/{filename}
    ↓
Custom Protocol Handler (Rust)
    ↓
    ├─ URL解析
    ├─ パス検証（セキュリティ）
    ├─ Range Request処理
    └─ ファイル読み込み & レスポンス
```

## URL Design

### 動画
```
flowscriber://media/{session_id}/video
```
- `{session_id}`: セッションID（例: `session_20251112_201103`）
- ファイルパス: `{base_dir}/{session_id}/recording.mp4`

### サムネイル
```
flowscriber://media/{session_id}/thumbnail/{filename}
```
- `{session_id}`: セッションID
- `{filename}`: サムネイルファイル名（例: `thumb_frame_0.654.png`）
- ファイルパス: `{base_dir}/{session_id}/flowscriber/thumbnails/{filename}`

## Component Design

### 1. Custom Protocol Handler (Rust)

**Location**: `src-tauri/src/lib.rs`

**実装**:
```rust
tauri::Builder::default()
    .register_uri_scheme_protocol("flowscriber", move |app, request| {
        // 1. URL解析
        // 2. パス検証
        // 3. Range Request処理
        // 4. ファイル読み込み
        // 5. レスポンス生成
    })
```

**処理フロー**:
1. **URL解析**:
   - `flowscriber://media/{session_id}/video` → 動画
   - `flowscriber://media/{session_id}/thumbnail/{filename}` → サムネイル

2. **パス検証**:
   - `AppState.base_dir`を取得
   - セッションディレクトリが`base_dir`配下か確認
   - `..`を含むパスを拒否
   - ファイルの存在確認

3. **Range Request処理**:
   - `Range`ヘッダーの有無を確認
   - あり: `206 Partial Content`
   - なし: `200 OK`（全体）

4. **ファイル読み込み**:
   - Range指定がある場合: 指定範囲のみ読み込み
   - ない場合: 全体を読み込み

5. **レスポンス生成**:
   - MIMEタイプ設定（`video/mp4`, `image/png`）
   - ヘッダー設定（`Content-Type`, `Content-Range`, `Content-Length`）
   - ボディ設定

### 2. Range Request処理

**依存関係**:
```toml
[dependencies]
http-range = "0.1"
```

**アルゴリズム**（Tauri公式exampleベース）:
```rust
// Range headerの解析
if let Some(range_header) = request.headers().get("range") {
    let ranges = HttpRange::parse(range_header, file_len)?;
    
    // 単一Rangeのみサポート
    if ranges.len() == 1 {
        let (start, end) = ranges[0];
        
        // MAX_LEN制限（1MB）
        let end = min(end, start + MAX_LEN - 1);
        
        // ファイルシーク & 読み込み
        file.seek(SeekFrom::Start(start))?;
        let bytes_to_read = end + 1 - start;
        let mut buf = vec![0; bytes_to_read];
        file.read_exact(&mut buf)?;
        
        // 206 Partial Content
        Response::builder()
            .status(206)
            .header("Content-Range", format!("bytes {}-{}/{}", start, end, file_len))
            .header("Content-Length", bytes_to_read)
            .body(buf)
    }
}
```

### 3. セキュリティ検証

**パス検証ロジック**:
```rust
fn validate_path(base_dir: &Path, session_id: &str, file_path: &str) -> Result<PathBuf> {
    // 1. セッションディレクトリ構築
    let session_dir = base_dir.join(session_id);
    
    // 2. ファイルパス構築
    let full_path = session_dir.join(file_path);
    
    // 3. 正規化（..を解決）
    let canonical_path = full_path.canonicalize()?;
    
    // 4. base_dir配下か確認
    if !canonical_path.starts_with(base_dir) {
        return Err("Path traversal detected");
    }
    
    // 5. ファイル存在確認
    if !canonical_path.exists() {
        return Err("File not found");
    }
    
    Ok(canonical_path)
}
```

**許可するファイル**:
- `recording.mp4`
- `flowscriber/thumbnails/*.png`

### 4. Frontend Helper

**Location**: `src/utils/media.ts`

**実装**:
```typescript
export function getMediaUrl(
  sessionId: string,
  type: 'video' | 'thumbnail',
  filename?: string
): string {
  if (type === 'video') {
    return `flowscriber://media/${sessionId}/video`;
  } else {
    return `flowscriber://media/${sessionId}/thumbnail/${filename}`;
  }
}
```

**使用例**:
```typescript
// 動画
<video src={getMediaUrl(sessionId, 'video')} />

// サムネイル
<img src={getMediaUrl(sessionId, 'thumbnail', 'thumb_frame_0.654.png')} />
```

## Error Handling

### エラーケース

| エラー | HTTPステータス | 理由 |
|--------|---------------|------|
| 不正なURL | 400 Bad Request | URL形式が不正 |
| ファイル未存在 | 404 Not Found | ファイルが存在しない |
| パストラバーサル | 403 Forbidden | セキュリティ違反 |
| Range不正 | 416 Range Not Satisfiable | Range指定が不正 |
| ファイル読み込み失敗 | 500 Internal Server Error | I/Oエラー |

### エラーレスポンス

```rust
// 404 Not Found
Response::builder()
    .status(404)
    .body(Vec::new())

// 416 Range Not Satisfiable
Response::builder()
    .status(416)
    .header("Content-Range", format!("bytes */{}", file_len))
    .body(Vec::new())
```

## Migration Strategy

### Phase 1: バックエンド実装
1. `http-range`依存関係追加
2. カスタムプロトコルハンドラー実装
3. パス検証ロジック実装
4. Range Request処理実装

### Phase 2: フロントエンド移行
1. `src/utils/media.ts`作成
2. `useFrames.ts`更新
3. `TimelineCanvas.tsx`更新
4. `ProjectCard.tsx`更新

### Phase 3: テスト
1. 動画再生テスト
2. シーク機能テスト
3. サムネイル表示テスト
4. 異なるディレクトリでのテスト

### Phase 4: クリーンアップ
1. `assetProtocol.scope`設定削除（不要になる）
2. `convertFileSrc`の使用箇所削除確認

## Performance Considerations

### ファイル読み込み
- **Range Requests**: 最大1MBチャンク
- **全体読み込み**: サムネイル（数百KB）は問題なし
- **動画**: Range Requestsで必要な部分のみ読み込み

### メモリ使用量
- チャンクサイズ: 最大1MB
- 同時リクエスト: ブラウザの制限に依存（通常6-8）
- 想定最大メモリ: 8MB程度（8リクエスト × 1MB）

## Security Considerations

### 脅威モデル

1. **ディレクトリトラバーサル**:
   - 攻撃: `flowscriber://media/../../etc/passwd`
   - 対策: `canonicalize()`でパス正規化 + `starts_with()`チェック

2. **任意ファイル読み取り**:
   - 攻撃: `flowscriber://media/session_xxx/../../sensitive_file`
   - 対策: `base_dir`配下のみ許可

3. **DoS攻撃**:
   - 攻撃: 大量のRange Requests
   - 対策: チャンクサイズ制限（1MB）

### セキュリティチェックリスト

- [x] パス正規化
- [x] base_dir配下チェック
- [x] ファイル存在確認
- [x] 許可ファイルタイプ制限
- [x] チャンクサイズ制限

## Testing Strategy

### Unit Tests
- パス検証ロジック
- Range解析ロジック
- URL解析ロジック

### Integration Tests
- 動画再生
- サムネイル表示
- Range Requests
- エラーハンドリング

### Manual Tests
- 異なる出力ディレクトリでの動作確認
- シーク機能の確認
- エラーケースの確認

---
**Created**: 2025-11-12
