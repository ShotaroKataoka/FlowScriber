# Requirements: Frame Card世界レベルデザイン

**Related SPECs**: 20251109-2148_frame-editing-integration

## Background & Context

### Current Problems
- タイムスタンプが常に表示され、一覧性が低い
- "was XX:XX"表示がわかりづらい
- 調整量が直感的にわからない
- サムネイルが小さい（操作フィールドが常に表示されるため）

### User Goals
- 一覧性を最大化（多くのフレームを一度に見たい）
- サムネイルを大きく表示
- 調整操作は直感的に
- 世界レベル（Apple、Notion、Figma）のUX

## Objectives

Frame Cardを世界レベルのデザインに引き上げる

## Scope

### In Scope
1. **一覧性の向上**: 通常時はサムネイルのみ表示
2. **タイムスタンプの削除**: シークバー連動表示で代替
3. **調整情報の改善**: ボタンバー内に差分表示（+0.1s）
4. **ホバーインタラクション**: ホバー時に操作フィールド表示
5. **キャンセルボタンの追加**: `[◀][▶]  [×][✓]`

### Out of Scope
- サムネイル再生成（別SPEC）
- Undo/Redo機能（将来的に実装）
- ドラッグ&ドロップ並び替え（将来的に実装）

## Detailed Requirements

### R1: 通常時の表示（一覧性重視）

**UI**:
```
┌───────┐ ┌───────┐ ┌───────┐
│       │ │       │ │       │
│  📸   │ │  📸   │ │  📸   │
│       │ │       │ │       │
└───────┘ └───────┘ └───────┘
```

**仕様**:
- サムネイルのみ表示
- タイムスタンプなし
- ボタンなし
- コンパクトなカードサイズ

### R2: ホバー時の表示（操作可能）

**UI**:
```
┌─────────────────┐
│            [×]  │ ← 削除ボタン（右上）
│      📸         │
│                 │
│  [◀][▶]  [×][✓]│ ← 調整とアクション
└─────────────────┘
```

**仕様**:
- カードが拡大（hover:scale-105）
- 削除ボタン表示（右上）
- 調整ボタン表示（下部）
- スムーズなトランジション

### R3: 調整中の表示（常に表示）

**UI**:
```
┌─────────────────┐
│            [×]  │
│      📸         │
│                 │
│ [◀][▶] +0.1s [×][✓] │ ← 差分表示
└─────────────────┘
```

**仕様**:
- 操作フィールドが常に表示
- 中央に差分表示（`+0.1s`, `-0.2s`）
- オレンジボーダー（調整中を示す）
- キャンセルボタン有効

**差分表示ロジック**:
```typescript
const delta = frame.timestamp - frame.originalTimestamp;
const deltaText = delta > 0 ? `+${delta.toFixed(1)}s` : `${delta.toFixed(1)}s`;
```

### R4: シークバー連動表示

**背景**: タイムスタンプテキストを削除し、視覚的に位置を伝える

**UI**:
```
Frame Cardホバー時:
┌─────────────────┐
│      📸         │
└─────────────────┘
        ↓
シークバー: ━━━━●━━━━━━━━━
           ↑ パルスアニメーション
```

**仕様**:
- Frame Cardホバー時、シークバーに小さなインジケーター表示
- 位置: `left: ${(frame.timestamp / videoDuration) * 100}%`
- アニメーション: パルス（拡大縮小）
- 色: オレンジ（accent）

### R5: キャンセルボタン

**背景**: 調整を元に戻したい

**UI**: `[◀][▶]  [×][✓]`
- 左: 調整ボタン
- 右: キャンセル（×）、確定（✓）
- スペースで分離

**動作**:
1. ×ボタンクリック
2. `timestamp`を`originalTimestamp`に戻す
3. `originalTimestamp`を`undefined`に設定
4. edits.jsonを更新
5. 動画プレビューを更新

### R6: ボタンデザイン

**調整ボタン（◀▶）**:
- `bg-surface-elevated/95 backdrop-blur-md`
- `border border-white/10`
- `rounded-lg`
- `w-8 h-8`
- Lucide Icons: `ChevronLeft`, `ChevronRight`

**キャンセルボタン（×）**:
- `bg-status-error/90 backdrop-blur-md`
- `border border-status-error/20`
- `shadow-lg shadow-status-error/20`
- Lucide Icon: `X`

**確定ボタン（✓）**:
- `bg-status-success/90 backdrop-blur-md`
- `border border-status-success/20`
- `shadow-lg shadow-status-success/20`
- Lucide Icon: `Check`

**差分表示**:
- `text-xs font-mono text-text-secondary`
- `mx-2`（左右マージン）

## Success Criteria

- [ ] 通常時はサムネイルのみ表示
- [ ] ホバー時に操作フィールド表示
- [ ] 調整中は差分表示（+0.1s）
- [ ] シークバー連動表示
- [ ] キャンセルボタンで元に戻せる
- [ ] 一覧性が向上（より多くのフレームが見える）
- [ ] 世界レベルのデザイン

## Design Philosophy

**Apple**: シンプル、直感的、美しい
**Notion**: 必要な時だけ表示、邪魔しない
**Figma**: 高速、レスポンシブ、プロフェッショナル

FlowScriberは**3つの良いとこ取り**を目指す。

---
**Created**: 2025-11-09
