# Requirements: ファイルパス方式サポート（Hotfix）

**Type**: 番外SPEC（Hotfix）  
**Related SPECs**: 
- 20251109-1706_frame-display-integration（Base64方式の限界）
- 20251108-1404_migration-master-plan（Phase 3）

## Background & Context

### Current Problem
**Base64方式の限界**:
- サムネイル: 10-13KB/枚 → 100枚で1.3MB（ギリギリ）
- 動画: 数MB〜数十MB → Base64は現実的でない

**動画プレビュー実装の障壁**:
- 小SPEC-13（タイムライン機能）で動画プレビューが必要
- Base64では動画を扱えない
- ファイルパス方式が急務

### Root Cause
Tauriの`asset://`プロトコルで`.flowscriber`（ドットで始まるディレクトリ）がブロックされる。

## Objectives

ファイルパス方式でサムネイルと動画を表示できるようにする。

## Scope

### In Scope
- `.flowscriber` → `flowscriber`リネーム（Option 1）
- Asset Protocolスコープ設定（Option 2、Option 1失敗時）
- サムネイル表示確認
- 動画表示確認

### Out of Scope
- HTTP Server実装（Option 3、最終手段）
- Base64方式の削除（動作確認後）

## Detailed Requirements

### R1: ディレクトリリネーム（Option 1）

**変更箇所**:
1. SessionManager: `.flowscriber` → `flowscriber`
2. ClickDetector: `.flowscriber` → `flowscriber`
3. VideoProcessor: `.flowscriber` → `flowscriber`
4. commands/video.rs: `.flowscriber` → `flowscriber`

**検証**:
- 録画→停止→フレーム表示
- サムネイル画像表示（ファイルパス方式）

### R2: Asset Protocolスコープ設定（Option 2）

**tauri.conf.json**:
```json
"assetProtocol": {
  "enable": true,
  "scope": [
    "$VIDEO/**"
  ]
}
```

**検証**:
- `.flowscriber`のまま動作するか確認

### R3: 動画ファイル表示確認

**HTML5 Video**:
```tsx
<video src={convertFileSrc(videoPath)} />
```

**検証**:
- 動画が表示されるか確認

## Success Criteria

- [ ] サムネイル画像がファイルパス方式で表示される
- [ ] 動画ファイルが表示される
- [ ] Base64方式より高速

## Technical Constraints

### 既存データ
- 既存セッションは`.flowscriber`を使用
- 新規セッションから`flowscriber`を使用

---
**Created**: 2025-11-09
