# Design: 角丸矩形マーカーの追加
**Related SPECs**: add-rounded-rectangle-marker

## Architecture Overview

既存のマーカー図形システムに角丸矩形を追加する。データフロー、型定義、UI表示の3箇所を変更する。

```
TypeScript (UI)
  ↓ MarkerSettings { shape: 'roundedrectangle' }
Rust (edits.json)
  ↓ MarkerShape::RoundedRectangle
PowerPoint Generator
  ↓ to_pptx_shape() → "roundRect"
PowerPoint XML
```

---

## Component Design

### 1. Rust: MarkerShape Enum

**File**: `src-tauri/src/models/marker.rs`

**Current**:
```rust
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum MarkerShape {
    Circle,
    Rectangle,
}

impl MarkerShape {
    pub fn to_pptx_shape(&self) -> &'static str {
        match self {
            MarkerShape::Circle => "ellipse",
            MarkerShape::Rectangle => "rect",
        }
    }
}
```

**Design**:
- `RoundedRectangle` variant を追加
- `to_pptx_shape()` で `"roundRect"` を返す
- `serde(rename_all = "lowercase")` により JSON では `"roundedrectangle"` になる

**PowerPoint Preset Shapes**:
- `ellipse`: 円
- `rect`: 矩形
- `roundRect`: 角丸矩形（デフォルトの角丸半径を使用）

---

### 2. TypeScript: Type Definition

**File**: `src/features/timeline/types/marker.ts`

**Current**:
```typescript
export type MarkerShape = 'circle' | 'rectangle';
```

**Design**:
- `'roundedrectangle'` を追加（lowercase、Rust側と一致）
- デフォルト値は変更しない（`'circle'` のまま）

---

### 3. UI: Shape Selection Buttons

**File**: `src/features/timeline/components/TimelineCanvas.tsx`

#### 3.1 図形選択ボタン（行1417-1462）

**Current**: 2ボタンレイアウト
```tsx
<div className="flex gap-2">
  <button>Circle</button>
  <button>Rectangle</button>
</div>
```

**Design**: 3ボタンレイアウト
- `flex gap-2` を維持（自動的に3等分される）
- 各ボタンは `flex-1` で均等幅
- プレビュー図形:
  - Circle: `rounded-full` (完全な円)
  - Rectangle: `rounded` (わずかな角丸)
  - Rounded Rectangle: `rounded-lg` (明確な角丸)

**Visual Hierarchy**:
- 選択中: `bg-white/20 border-2 border-white/40`
- 非選択: `bg-white/5 border border-white/20`
- ホバー: `hover:bg-white/10 hover:scale-105`

#### 3.2 ツールバープレビュー（行1308-1318）

**Current**:
```tsx
<div 
  style={{ 
    borderRadius: markerShape === 'circle' ? '50%' : '20%',
  }}
/>
<span>
  {markerShape === 'circle' ? 'Circle' : 'Rectangle'}
</span>
```

**Design**: 3パターンの条件分岐
```tsx
borderRadius: 
  markerShape === 'circle' ? '50%' : 
  markerShape === 'roundedrectangle' ? '30%' : 
  '20%'

表示名:
  markerShape === 'circle' ? 'Circle' : 
  markerShape === 'roundedrectangle' ? 'Rounded' : 
  'Rectangle'
```

**Rationale**:
- `'Rounded'` と短縮表示（スペース節約）
- borderRadius: 50% (円) > 30% (角丸) > 20% (矩形) で視覚的差異を明確化

---

## Data Flow

### 1. UI → State
```typescript
setMarkerShape('roundedrectangle')
  ↓
useState<MarkerShape>
  ↓
useEffect (debounced 100ms)
  ↓
saveMarkerSettings()
```

### 2. State → edits.json
```typescript
const markerSettings: MarkerSettings = {
  shape: 'roundedrectangle',
  // ...
}
  ↓
invoke('save_edits', { edits })
  ↓
edits.json: { "marker_settings": { "shape": "roundedrectangle" } }
```

### 3. edits.json → PowerPoint
```rust
SessionEdits::marker_settings.shape
  ↓ Deserialize
MarkerShape::RoundedRectangle
  ↓ to_pptx_shape()
"roundRect"
  ↓ generate_marker_xml()
<a:prstGeom prst="roundRect">
```

---

## Testing Strategy

### Manual Testing Checklist
1. **UI表示**:
   - [ ] 図形選択ボタンが3つ表示される
   - [ ] 各ボタンのプレビュー図形が正しい（円/矩形/角丸矩形）
   - [ ] 選択状態が視覚的に明確

2. **状態保存**:
   - [ ] 角丸矩形を選択して保存
   - [ ] edits.json に `"shape": "roundedrectangle"` が保存される
   - [ ] ページリロード後も選択状態が維持される

3. **PowerPoint出力**:
   - [ ] 角丸矩形マーカーでエクスポート
   - [ ] PowerPoint上で角丸矩形が表示される
   - [ ] 位置、サイズ、色が正しい

4. **後方互換性**:
   - [ ] 既存の円・矩形マーカーが正常動作
   - [ ] 古いedits.jsonも読み込める

---

## Implementation Notes

### PowerPoint roundRect について
- PowerPointの `roundRect` プリセット図形は自動的に適切な角丸半径を持つ
- 角丸半径の調整は不要（将来的に必要なら `<a:avLst>` で調整可能）

### CSS borderRadius の選択
- Circle: `50%` - 完全な円
- Rounded Rectangle: `30%` - 明確な角丸（視覚的に区別しやすい）
- Rectangle: `20%` - わずかな角丸（Tailwindの `rounded` デフォルト）

### レイアウトの考慮
- 3ボタンでも `flex-1` により均等幅を維持
- `gap-2` で適切な間隔
- モバイル対応は既存のレスポンシブデザインに従う

---
**Created**: 2025-11-13
