# Requirements: edits.json永続化修正

**Related SPECs**: 20251111-0605_command-palette-implementation

## Background & Context

### User Problems

Command Paletteから"Capture Frame"で手動追加したフレームや、タイムスタンプ調整したフレームが、アプリ再起動時に消えてしまう。

### Related Issues

- `process_session_frames`が`edits.json`を読み込んでいない
- `clicks.json`からのみフレームを生成している
- タイムスタンプ調整確定時にサムネイル再生成していない
- タイムスタンプ調整確定時に`edits.json`保存していない

## Objectives

1. タイムスタンプ調整確定時にサムネイル再生成 + `edits.json`保存
2. `process_session_frames`で`edits.json`を読み込んでマージ
3. アプリ再起動後も編集内容が永続化される

## Scope

### In Scope

**Phase 1: applyAdjustment修正**
- サムネイル再生成（`extract_single_frame`呼び出し）
- `edits.json`保存
- エラーハンドリング

**Phase 2: process_session_frames修正**
- `edits.json`読み込み
- `clicks.json`とマージ
- 削除フラグ適用（`deleted: true`のフレームを除外）
- 手動追加フレーム追加（`original_timestamp: null`）
- タイムスタンプ調整適用（`adjusted_timestamp`）

### Out of Scope

- タイムスタンプ調整UI（既存実装）
- 手動フレーム追加UI（既存実装）
- Export to PPT機能（既存実装）

## Detailed Requirements

### Phase 1: applyAdjustment修正

**現状**:
```typescript
const applyAdjustment = (frameId: string) => {
  // originalTimestampをクリアするだけ
  setSelectedFrames(selectedFrames.map(f => {
    if (f.id === frameId) {
      return { ...f, originalTimestamp: undefined };
    }
    return f;
  }));
  setToast({ message: 'Adjustment applied', type: 'success' });
};
```

**要件**:
1. 新しい`adjusted_timestamp`でサムネイル再生成
2. 既存のサムネイル画像を上書き
3. `edits.json`に保存
4. エラー時はトースト表示

**理由**: タイムスタンプ調整を確定した時にサムネイルを更新し、永続化する必要がある。

### Phase 2: process_session_frames修正

**現状**:
```rust
// clicks.jsonのみ読み込み
let clicks: Vec<ClickEvent> = serde_json::from_str(&clicks_json)?;

// edits.jsonは初期作成のみ
if !edits_path.exists() {
    // 初期edits.json作成
}
```

**要件**:
1. `edits.json`を読み込む
2. `clicks.json`のフレームと`edits.json`のフレームをマージ
   - `clicks.json`のフレーム → `edits.json`で`deleted: false`のもののみ
   - `adjusted_timestamp`を適用
   - `original_timestamp: null`のフレーム（手動追加）を追加
3. サムネイルパスを正しく設定
4. エラーハンドリング

**理由**: アプリ再起動時に編集内容を復元する必要がある。

---
**Created**: 2025-11-11
