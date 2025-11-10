# Requirements: edits.json永続化修正

**Related SPECs**: 
- 20251111-0605_command-palette-implementation (Phase 2で発見)
- 20251109-2148_frame-editing-integration (元の実装)

## Background & Context

### Current Status
**問題**:
- 手動追加フレーム（Capture Frame）が`edits.json`に保存される
- しかし、アプリ再起動時に消える
- `process_session_frames`が`edits.json`を読み込んでいない

**影響範囲**:
- 手動追加フレーム
- タイムスタンプ調整
- フレーム削除

### User Problems
ユーザーが編集した内容（フレーム追加、削除、調整）がアプリ再起動後に失われる。

## Objectives

`process_session_frames`で`edits.json`を読み込み、編集内容を永続化する。

## Scope

### In Scope
1. `process_session_frames`で`edits.json`を読み込む
2. `clicks.json`のフレームと`edits.json`をマージ
3. 削除フラグを適用
4. タイムスタンプ調整を適用
5. 手動追加フレームを含める

### Out of Scope
- UI変更
- 新機能追加

## Detailed Requirements

### R1: edits.json読み込み

**背景**: 現在は`clicks.json`のみ読み込んでいる

**要件**:
- `edits.json`が存在する場合は読み込む
- 存在しない場合は`clicks.json`から生成（現在の動作）

**実装**:
```rust
let edits_path = session_dir.join("flowscriber").join("edits.json");
let edits = if edits_path.exists() {
    let edits_json = std::fs::read_to_string(&edits_path)?;
    serde_json::from_str::<SessionEdits>(&edits_json)?
} else {
    // Generate from clicks.json (current behavior)
    SessionEdits { frames: ... }
};
```

### R2: フレームマージロジック

**背景**: `clicks.json`と`edits.json`を統合する必要がある

**要件**:
- `clicks.json`からベースフレームを生成
- `edits.json`の調整を適用
- 削除フラグを適用
- 手動追加フレーム（`original_timestamp: null`）を追加

**ロジック**:
```rust
// 1. clicks.jsonからベースフレーム生成
let base_frames = processor.process_clicks(&video_path, &clicks)?;

// 2. edits.jsonを適用
let mut result_frames = Vec::new();

for edit in edits.frames {
    if edit.deleted {
        continue; // Skip deleted frames
    }
    
    if let Some(original_ts) = edit.original_timestamp {
        // Existing frame (from clicks.json)
        if let Some(base_frame) = base_frames.iter().find(|f| f.timestamp == original_ts) {
            result_frames.push(FrameInfo {
                timestamp: edit.adjusted_timestamp,
                thumbnail_path: base_frame.thumbnail_path.clone(),
            });
        }
    } else {
        // Manual frame (not from clicks.json)
        // Thumbnail already exists
        let thumbnail_path = session_dir
            .join("flowscriber")
            .join("thumbnails")
            .join(format!("frame_{}.png", edit.adjusted_timestamp));
        
        if thumbnail_path.exists() {
            result_frames.push(FrameInfo {
                timestamp: edit.adjusted_timestamp,
                thumbnail_path,
            });
        }
    }
}

// 3. Sort by timestamp
result_frames.sort_by(|a, b| a.timestamp.partial_cmp(&b.timestamp).unwrap());
```

### R3: サムネイルパス処理

**背景**: 手動追加フレームのサムネイルパスが異なる

**要件**:
- `clicks.json`由来: `thumb_frame_{timestamp}.png`
- 手動追加: `frame_{timestamp}.png`（`extract_single_frame`で生成）

**実装**:
- サムネイルパスの存在確認
- 存在しない場合はスキップ（エラーログ）

## Success Criteria

- [ ] アプリ再起動後も手動追加フレームが表示される
- [ ] タイムスタンプ調整が保持される
- [ ] 削除したフレームが表示されない
- [ ] `clicks.json`のみの場合も動作する（後方互換性）

## Technical Constraints

### パフォーマンス
- フレーム数: 数十〜数百
- 読み込み時間: < 1秒

### 後方互換性
- `edits.json`が存在しない場合も動作する
- 既存のセッションに影響しない

---
**Created**: 2025-11-11
