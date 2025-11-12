# Design: コマンドパレットヒント表示
**Related SPECs**: command-palette-hint-display

## Architecture Overview

### Component Structure
```
CommandPaletteHint (新規)
├─ 位置: 右上固定 (top-4 right-4)
├─ 表示: 全画面共通
└─ 動作: Toast表示時に下にスライド

Toast (既存)
├─ 位置: 右上固定 (top-6 right-6)
└─ 優先度: Hintより上
```

### Integration Points
- `CommandPalette`: 既存のコマンドパレット（⌘K）
- `Toast`: 既存の通知コンポーネント
- 全画面: EmptyState, RecordingScreen, TimelineCanvas

---

## Component Design

### CommandPaletteHint Component

**Location**: `/src/shared/components/ui/CommandPaletteHint.tsx`

**Props**:
```typescript
interface CommandPaletteHintProps {
  onOpen: () => void;  // コマンドパレットを開く関数
}
```

**State**:
- なし（完全にステートレス）

**Styling**:
```typescript
// Base
- Position: fixed top-4 right-4
- Background: bg-surface-elevated/80 (半透明)
- Border: border border-border-subtle
- Shadow: shadow-md
- Padding: px-3 py-2
- Border radius: rounded-lg
- Backdrop blur: backdrop-blur-sm
- Z-index: z-50 (Toastより下)

// Text
- Font size: text-xs
- Font weight: font-medium
- Color: text-text-secondary

// Hover
- Background: bg-surface-elevated
- Shadow: shadow-lg
- Transform: -translate-y-0.5
- Cursor: cursor-pointer

// Animation
- Transition: all 200ms ease-out
- Slide in: animate-in slide-in-from-right-3 fade-in
```

**Layout**:
```
┌─────────────────────┐
│  ⌘K  Commands       │  ← 小さく、控えめ
└─────────────────────┘
```

**Accessibility**:
- `role="button"`
- `aria-label="Open command palette (⌘K)"`
- `tabIndex={0}`
- キーボードフォーカス対応（Enter/Spaceで起動）

---

## Toast Integration

### Position Management

**Toast表示なし**:
```
┌─────────────────────┐
│  ⌘K  Commands       │  ← top-4
└─────────────────────┘
```

**Toast表示あり**:
```
┌─────────────────────┐
│  🎉 Success!        │  ← top-6 (Toast)
└─────────────────────┘
  ↓ gap-2
┌─────────────────────┐
│  ⌘K  Commands       │  ← 自動的に下に移動
└─────────────────────┘
```

### Implementation Strategy

**Option 1: CSS-based (推奨)**
- Toastが表示されたら、Hintに `top-[88px]` を追加
- Transition: `transition-all duration-300 ease-out`
- シンプルで保守しやすい

**Option 2: Absolute positioning**
- Toastの高さを計算して動的に配置
- 複雑、不要

**決定**: Option 1を採用

---

## Global Integration

### App.tsx Integration

**現在の構造**:
```tsx
<App>
  <Router>
    <Routes>
      <Route path="/" element={<EmptyState />} />
      <Route path="/recording" element={<RecordingScreen />} />
      <Route path="/timeline/:sessionId" element={<TimelineCanvas />} />
    </Routes>
  </Router>
  <CommandPalette />  // 既存
</App>
```

**新しい構造**:
```tsx
<App>
  <Router>
    <Routes>
      <Route path="/" element={<EmptyState />} />
      <Route path="/recording" element={<RecordingScreen />} />
      <Route path="/timeline/:sessionId" element={<TimelineCanvas />} />
    </Routes>
  </Router>
  <CommandPalette />  // 既存
  <CommandPaletteHint onOpen={openCommandPalette} />  // 新規
</App>
```

### CommandPalette State Management

**課題**: CommandPaletteの `open` stateは内部管理されている

**解決策**:
1. CommandPaletteに `openRef` を追加
2. `useImperativeHandle` でHintから制御可能に
3. または、グローバルイベント（`window.dispatchEvent`）を使用

**推奨**: グローバルイベント（シンプル）
```typescript
// Hint側
const handleClick = () => {
  window.dispatchEvent(new KeyboardEvent('keydown', {
    key: 'k',
    metaKey: true,
  }));
};

// CommandPalette側（既存のリスナーが反応）
```

---

## Toast Position Detection

### Implementation

**Toast表示検知**:
```typescript
// CommandPaletteHint.tsx
const [isToastVisible, setIsToastVisible] = useState(false);

useEffect(() => {
  const observer = new MutationObserver(() => {
    // Toastの存在をチェック
    const toast = document.querySelector('[data-toast]');
    setIsToastVisible(!!toast);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  return () => observer.disconnect();
}, []);
```

**スタイル適用**:
```tsx
<div className={`
  fixed right-4
  ${isToastVisible ? 'top-[88px]' : 'top-4'}
  transition-all duration-300 ease-out
  ...
`}>
```

**Toast側の変更**:
```tsx
// Toast.tsx
<div data-toast className="...">  // data-toast属性を追加
```

---

## Animation Details

### Transitions

**Initial Load**:
- `animate-in slide-in-from-right-3 fade-in`
- Duration: 300ms
- Easing: ease-out

**Hover**:
- Transform: `-translate-y-0.5`
- Shadow: `shadow-md` → `shadow-lg`
- Duration: 200ms
- Easing: ease-out

**Toast Slide**:
- Position: `top-4` → `top-[88px]`
- Duration: 300ms
- Easing: ease-out

### Performance
- GPU acceleration: `transform`, `opacity`のみ使用
- Layout thrashing回避: `top`の変更は最小限
- 60fps維持

---

## File Structure

```
src/
├── shared/
│   └── components/
│       └── ui/
│           ├── CommandPaletteHint.tsx  (新規)
│           └── Toast.tsx               (変更: data-toast追加)
│
├── features/
│   └── command-palette/
│       └── components/
│           └── CommandPalette.tsx      (変更なし)
│
└── App.tsx                             (変更: Hint追加)
```

---

## Technical Decisions

### Why MutationObserver?
- **理由**: Toastの表示/非表示を検知する最もシンプルな方法
- **代替案**: グローバルstate管理（過剰）
- **トレードオフ**: わずかなパフォーマンスコスト vs シンプルさ

### Why Global Event?
- **理由**: CommandPaletteの既存実装を変更せずに済む
- **代替案**: Ref forwarding（複雑）
- **トレードオフ**: 疎結合 vs 型安全性

### Why CSS Transition?
- **理由**: 60fps保証、GPU acceleration
- **代替案**: JavaScript animation（不要）
- **トレードオフ**: なし（CSS最適）

---

## Testing Strategy

### Manual Testing
1. 全画面でHintが表示されることを確認
2. Hintクリックでコマンドパレットが開くことを確認
3. ⌘Kでコマンドパレットが開くことを確認
4. Toast表示時にHintが下にスライドすることを確認
5. Toast消失時にHintが元の位置に戻ることを確認
6. Hover時のアニメーションを確認
7. キーボードフォーカスを確認

### Edge Cases
- Toast連続表示時の動作
- 画面サイズ変更時の位置
- 複数Toast同時表示（現状は1つのみ）

---

## UI/UX Principles Alignment

### Progressive Disclosure ✅
- 常に見えるが邪魔にならない
- Hoverで詳細情報

### Keyboard-First Navigation ✅
- ショートカットキーを前面に
- クリックでも起動可能

### Minimalism ✅
- 小さく、控えめ
- 半透明、シンプルなテキスト

### Smooth, Natural, Purposeful ✅
- 200-300ms transitions
- ease-out easing
- 目的のあるアニメーション（Toast回避）

---
**Created**: 2025-11-13
