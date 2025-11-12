# Design: 録画画面のAmbient UI改善

## Design Philosophy

**Ambient UI**: 背景と一体化したUI
- 透明度を上げる
- Orbsの色を反映
- 境界を曖昧に
- 有機的、流動的

**階層的な形**: 要素ごとに異なる角丸
- カード: 1.5rem（柔らかい）
- インナー: 1rem（階層）
- ボタン: pill（流動的）

**高級感**: 控えめ、洗練、機能美
- 微妙なglow
- 過度なアニメーションなし
- 既存デザインを尊重

---

## Component Design

### RecordingScreen.tsx

#### レイアウト（変更なし）

```
┌─────────────────────────────────┐
│                                 │
│     ┌─────────────────┐         │
│     │  🔴 Recording   │         │ ← カード（rounded-3xl）
│     │                 │         │
│     │     02:34       │         │
│     │                 │         │
│     │  ┌──────────┐   │         │
│     │  │12 clicks │   │         │ ← インナー（rounded-2xl）
│     │  └──────────┘   │         │
│     │                 │         │
│     │   ┌────────┐    │         │
│     │   │  Stop  │    │         │ ← ボタン（rounded-full）
│     │   └────────┘    │         │
│     └─────────────────┘         │
│                                 │
└─────────────────────────────────┘
```

#### スタイル変更

**カード**:
```tsx
<Card className="w-96 p-8 text-center rounded-3xl">
  {/* ... */}
</Card>

// Card.tsx の変更
className="bg-white/3 backdrop-blur-[32px] border border-white/8 rounded-3xl shadow-[0_0_40px_rgba(255,255,255,0.05)]"
```

**クリック数エリア**:
```tsx
<div className="mb-8 py-4 px-6 bg-white/5 rounded-2xl shadow-[inset_0_0_20px_rgba(255,153,0,0.1)]">
  <div className="text-text-tertiary text-sm mb-1">Click count</div>
  <div className="text-3xl font-semibold text-text-primary">{clickCount}</div>
</div>
```

**ボタン**:
```tsx
<Button className="w-full rounded-full">
  <Square className="w-5 h-5 inline mr-2" />
  Stop
</Button>

// Button.tsx の変更
background: linear-gradient(135deg, #ff9900 0%, #ff3b30 100%)
box-shadow: 0 4px 12px rgba(255, 153, 0, 0.3)
hover: box-shadow: 0 6px 20px rgba(255, 153, 0, 0.4), 0 0 30px rgba(255, 153, 0, 0.3)
```

---

### Card.tsx 修正

#### 変更内容

```tsx
export default function Card({ children, hover = false, className = '', ...props }: CardProps) {
  const baseStyles = 'bg-white/3 backdrop-blur-[32px] border border-white/8 rounded-3xl shadow-[0_0_40px_rgba(255,255,255,0.05)] transition-all duration-300';
  
  const hoverStyles = hover 
    ? 'cursor-pointer hover:-translate-y-1 hover:bg-white/5 hover:border-white/12 hover:shadow-[0_0_60px_rgba(255,255,255,0.08)]' 
    : '';

  return (
    <div 
      className={`${baseStyles} ${hoverStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
```

**変更点**:
- `bg-white/5` → `bg-white/3`（より透明）
- `blur(24px)` → `blur(32px)`（より強いぼかし）
- `border-white/10` → `border-white/8`（より曖昧な境界）
- `rounded-lg` → `rounded-3xl`（より大きな角丸）
- glow追加（`0 0 40px rgba(255,255,255,0.05)`）

---

### Button.tsx 修正

#### Primary Variant（録画画面用）

```tsx
if (variant === 'primary') {
  return (
    <button 
      className={`${baseStyles} text-white rounded-full shadow-[0_4px_12px_rgba(255,153,0,0.3)] hover:shadow-[0_6px_20px_rgba(255,153,0,0.4),0_0_30px_rgba(255,153,0,0.3)] focus:ring-accent ${className}`}
      style={{
        background: 'linear-gradient(135deg, #ff9900 0%, #ff3b30 100%)',
      }}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </button>
  );
}
```

**変更点**:
- 単色 → グラデーション（`#ff9900` → `#ff3b30`）
- `rounded-lg` → `rounded-full`（pill形状）
- Shine effect 削除（古い、安っぽい）
- glow追加（hover時に強化）
- onMouseEnter/Leave 削除（シンプルに）

#### Secondary Variant（変更なし）

```tsx
return (
  <button 
    className={`${baseStyles} bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white backdrop-blur-xl rounded-full hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] focus:ring-white/30 ${className}`}
    {...props}
  >
    <span className="relative z-10">{children}</span>
  </button>
);
```

**変更点**:
- `rounded-lg` → `rounded-full`（pill形状）
- Shine effect 削除

---

## Visual Specifications

### 透明度

| 要素 | Before | After |
|------|--------|-------|
| Card | `bg-white/5` | `bg-white/3` |
| Card border | `border-white/10` | `border-white/8` |
| Click count area | `bg-white/5` | `bg-white/5` |

### 角丸

| 要素 | Before | After |
|------|--------|-------|
| Card | `rounded-lg` (0.5rem) | `rounded-3xl` (1.5rem) |
| Click count area | `rounded-lg` (0.5rem) | `rounded-2xl` (1rem) |
| Button | `rounded-lg` (0.5rem) | `rounded-full` (pill) |

### Glow

| 要素 | Effect |
|------|--------|
| Card | `0 0 40px rgba(255,255,255,0.05)` |
| Click count area | `inset 0 0 20px rgba(255,153,0,0.1)` |
| Button (default) | `0 4px 12px rgba(255,153,0,0.3)` |
| Button (hover) | `0 6px 20px rgba(255,153,0,0.4), 0 0 30px rgba(255,153,0,0.3)` |

### ぼかし

| 要素 | Before | After |
|------|--------|-------|
| Card | `blur(24px)` | `blur(32px)` |

---

## Implementation Notes

### 最小限の変更

- タイマーサイズ: 変更なし
- レイアウト: 変更なし
- アニメーション: 変更なし（既存のまま）
- カウントダウン: 追加しない

### 高級感の維持

- 控えめな透明度変化
- 微妙なglow
- 過度なアニメーションなし
- 既存デザインを尊重

### テーマの統一

- ボタンの色: 背景のOrbsの色（オレンジ-赤）
- グラデーション: 背景と調和
- pill形状: 流動的、有機的

---
**Created**: 2025-11-12
**Updated**: 2025-11-12 08:50
