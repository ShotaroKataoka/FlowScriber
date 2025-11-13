# Design: UI Design Refinement

## Architecture

### 変更対象ファイル
```
poc-tauri/src/components/
├── common/
│   ├── Button.tsx          # Primary変更
│   └── ProjectCard.tsx     # Primary変更
└── pages/
    └── EmptyState.tsx      # Secondary変更（Buttonの使用箇所）
```

## Component Design

### Button.tsx

**変更前**:
```tsx
// Primary
background: 'linear-gradient(135deg, #ff9900 0%, #ff3b30 100%)'
rounded-full
hover:-translate-y-0.5
duration-200
```

**変更後**:
```tsx
// Primary
bg-white text-gray-900
rounded-lg
hover:-translate-y-1
duration-250
shadow-md hover:shadow-lg

// Secondary
bg-white/5 text-white
border border-white/10
rounded-lg
hover:bg-white/10 hover:border-white/20
```

### ProjectCard.tsx

**変更前**:
```tsx
hover:-translate-y-2
hover:scale-[1.02]
hover:shadow-xl hover:shadow-accent/30
rounded-lg
duration-200
```

**変更後**:
```tsx
hover:-translate-y-1
// scale削除
hover:shadow-lg
rounded-2xl
duration-250
```

### EmptyState.tsx

**変更箇所**: Start Recordingボタン
- Buttonコンポーネントを使用（統一）
- カスタムスタイル削除

## Design Tokens

### Border Radius
```
rounded-lg: 8px   (Buttons)
rounded-2xl: 16px (Cards)
rounded-3xl: 24px (Large Cards - 既存)
```

### Shadow
```
shadow-md: default state
shadow-lg: hover state
shadow-xl: active/selected state
```

### Animation
```
duration-250: 全コンポーネント統一
ease-out: デフォルト
```

### Spacing
```
hover translate: -translate-y-1 (4px)
```

## Implementation Notes

- 既存の機能は維持（onClick、onDelete、onRenameなど）
- アニメーションのみ変更
- カラー戦略: Accent（オレンジ）+ Semantic Colors（赤/緑/青）

---
**Created**: 2025-11-12
