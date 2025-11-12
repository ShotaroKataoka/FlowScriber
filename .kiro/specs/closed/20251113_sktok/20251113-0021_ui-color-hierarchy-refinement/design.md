# Design: UI Color Hierarchy & Visual Weight Refinement
**Related SPECs**: 20251113-0021_ui-color-hierarchy-refinement

## Design Philosophy

### Core Principles
1. **Intentional Color Usage**: 色は意図的に、意味を持って使う
2. **Visual Hierarchy First**: 重要度が一目で分かる階層
3. **Playful but Purposeful**: 楽しいアニメーションは維持、ただし意味がある
4. **World-Class Quality**: Linear, Figma, Arcと並ぶ品質

### Design Language (2024-2025 Trends)
- **Glassmorphism**: 白/グレーの半透明背景
- **Minimal Borders**: 枠線は控えめ
- **Single Accent**: 1画面に1つの強いアクセントカラー
- **Fast Micro-interactions**: 150ms以下の高速アニメーション

## Component Design

### 1. Export Button (Primary Action)

#### Visual Design
```tsx
<button className="
  group relative w-full
  px-6 py-4 rounded-xl
  bg-accent hover:bg-accent-hover
  text-gray-900 font-bold text-base
  border border-accent/20
  shadow-[0_4px_16px_rgba(255,153,0,0.3)]
  hover:shadow-[0_6px_20px_rgba(255,153,0,0.4)]
  transition-all duration-150
  hover:-translate-y-1 active:translate-y-0
">
  {/* Shimmer effect - 維持 */}
  <div className="
    absolute inset-0
    bg-gradient-to-r from-transparent via-white/30 to-transparent
    translate-x-[-100%] group-hover:translate-x-[100%]
    transition-transform duration-1000
  " />
  
  <div className="relative flex items-center justify-center gap-3">
    <Download className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
    <span>Export to PowerPoint</span>
  </div>
</button>
```

#### Design Rationale
- **単色背景**: グラデーションを削除し、シンプルに
- **控えめなshadow**: 過剰なglowを削減、ただし存在感は維持
- **Shimmer効果維持**: 可愛いアニメーションは維持
- **アニメーション速度**: 150msに統一（高速でスムーズ）

#### States
- **Idle**: オレンジ背景、控えめなshadow
- **Hover**: 明るいオレンジ、shadowが大きくなる、上に移動
- **Exporting**: `bg-accent/50`、Loader2アイコン
- **Success**: `bg-status-success`、Checkアイコン、Confetti効果（維持）
- **Error**: `bg-status-error`、Xアイコン

### 2. Add Frame Button (Secondary Action)

#### Visual Design
```tsx
<button className="
  group relative
  flex items-center gap-2.5
  px-5 py-2.5 rounded-xl
  bg-white/10 hover:bg-white/15
  border border-white/20 hover:border-white/30
  text-white font-semibold text-sm
  shadow-sm hover:shadow-md
  transition-all duration-150
  hover:scale-105 active:scale-95
">
  <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-150" />
  <span>Add Frame</span>
</button>
```

#### Design Rationale
- **白/グレー系**: Exportより控えめに
- **Plusアイコンの回転維持**: 可愛いアニメーション
- **控えめなshadow**: 過剰なglowを削除
- **アニメーション速度**: 150msに統一

#### States
- **Idle**: 白/グレー背景、控えめな枠線
- **Hover**: 明るい背景、枠線が濃くなる、scale-105
- **Active**: scale-95

### 3. Play/Pause Button (Tertiary Action)

#### Visual Design
```tsx
<button className="
  group relative
  w-12 h-12 rounded-full
  bg-white/10 hover:bg-white/15
  border border-white/20 hover:border-accent/50
  flex items-center justify-center
  transition-all duration-150
  hover:scale-110 active:scale-95
">
  {isPlaying ? (
    <Pause className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
  ) : (
    <Play className="w-5 h-5 ml-0.5 text-white group-hover:scale-110 transition-transform" />
  )}
</button>
```

#### Design Rationale
- **Glow ring削除**: 常時回転するアニメーションは削除（気が散る）
- **シンプルな円形**: 機能性を優先
- **hover時のみアクセント**: 枠線がオレンジに変化（控えめな強調）

#### States
- **Idle**: 白/グレー背景、白い枠線
- **Hover**: 明るい背景、オレンジの枠線、scale-110
- **Active**: scale-95

### 4. Playback Speed Buttons (Tertiary Action)

#### Visual Design
```tsx
{[0.25, 0.5, 1, 1.5, 2].map((speed) => (
  <button
    key={speed}
    className={`
      relative px-3 py-1.5 rounded-lg
      transition-all duration-150
      hover:scale-110 active:scale-95
      ${playbackSpeed === speed
        ? 'bg-white/20 border border-white/30 text-white'
        : 'bg-white/10 hover:bg-white/15 text-text-secondary'
      }
    `}
  >
    <span className="text-sm font-medium">{speed}x</span>
  </button>
))}
```

#### Design Rationale
- **オレンジ削除**: 選択状態は白/グレーで表現
- **Pulse削除**: 常時pulseは削除（視覚的ノイズ）
- **背景の明度で区別**: 選択状態は`bg-white/20`、非選択は`bg-white/10`

#### States
- **Selected**: `bg-white/20 border-white/30`
- **Unselected**: `bg-white/10`
- **Hover**: `bg-white/15 scale-110`

### 5. Frame Count Badge (Static Info)

#### Visual Design
```tsx
<div className="
  px-3 py-1 rounded-full
  bg-white/10 border border-white/20
  text-sm font-medium text-text-secondary
  transition-all duration-150
">
  {selectedFrames.length}
</div>
```

#### Design Rationale
- **オレンジ削除**: 静的な情報表示なので不要
- **白/グレー系**: 控えめに表示
- **Glow削除**: 視覚的ノイズを削減

### 6. Frame Card (Closest to Current Time)

#### Visual Design
```tsx
<div className={`
  group rounded-lg
  transition-all duration-200
  hover:scale-105
  hover:shadow-[0_20px_40px_rgba(0,0,0,0.3),0_0_30px_rgba(255,255,255,0.08)]
  ${isClosest 
    ? 'bg-accent/20 border-2 border-accent shadow-[0_0_12px_rgba(255,153,0,0.2)]' 
    : 'bg-white/5 hover:bg-white/10 border-2 border-transparent hover:border-white/20'
  }
`}>
  {/* Thumbnail */}
</div>
```

#### Design Rationale
- **オレンジ維持**: 現在位置を明確に表示（重要な情報）
- **Shadow控えめに**: `0_0_20px` → `0_0_12px`に削減
- **hover効果維持**: scale-105、大きなshadowは維持（可愛い）

#### States
- **Closest**: オレンジの枠、オレンジの背景、控えめなglow
- **Normal**: 白/グレーの背景、透明な枠線
- **Hover**: 明るい背景、白い枠線、scale-105、大きなshadow

### 7. Frame Card (Adjusting)

#### Visual Design
```tsx
<div className={`
  group rounded-lg
  transition-all duration-200
  hover:scale-105
  ${frame.originalTimestamp !== undefined
    ? 'bg-white/5 border-2 border-white/40'
    : 'bg-white/5 hover:bg-white/10 border-2 border-transparent hover:border-white/20'
  }
`}>
  {/* Thumbnail */}
  
  {/* Adjustment controls - 調整中のみ表示 */}
  {frame.originalTimestamp !== undefined && (
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
      {/* -0.1s, +0.1s, Delta, Cancel, Apply buttons */}
    </div>
  )}
</div>
```

#### Design Rationale
- **オレンジ削除**: 調整UIの出現で判断できるため不要
- **白い枠**: 調整中であることを控えめに表現
- **微妙な背景色**: `bg-white/5`で区別

#### States
- **Adjusting**: 白い枠、調整UIが表示
- **Normal**: 透明な枠線、調整UIは非表示

### 8. Adjustment Buttons (±0.1s, Cancel, Apply)

#### Visual Design
```tsx
{/* -0.1s / +0.1s */}
<button className="
  group/adj
  w-8 h-8 rounded-lg
  bg-white/10 hover:bg-white/20
  border border-white/20 hover:border-accent/50
  flex items-center justify-center
  transition-all duration-150
  hover:scale-110 active:scale-95
">
  <ChevronLeft className="w-4 h-4 text-white group-hover/adj:-translate-x-0.5 transition-transform" />
</button>

{/* Cancel */}
<button className="
  group/cancel
  w-8 h-8 rounded-lg
  bg-white/10 hover:bg-status-error/20
  border border-white/20 hover:border-status-error
  flex items-center justify-center
  transition-all duration-150
  hover:scale-110 active:scale-95
">
  <X className="w-4 h-4 text-white group-hover/cancel:text-status-error transition-colors" />
</button>

{/* Apply */}
<button className="
  group/apply
  w-8 h-8 rounded-lg
  bg-white/10 hover:bg-status-success/20
  border border-white/20 hover:border-status-success
  flex items-center justify-center
  transition-all duration-150
  hover:scale-110 active:scale-95
">
  <Check className="w-4 h-4 text-white group-hover/apply:text-status-success transition-colors" />
</button>
```

#### Design Rationale
- **白/グレー系**: 基本は控えめに
- **hover時のみ色**: Cancel（赤）、Apply（緑）はhover時のみ表示
- **Chevronアニメーション維持**: 可愛い動き

### 9. Delete Button (Frame Card)

#### Visual Design
```tsx
<button className="
  group/delete
  absolute top-2 right-2
  w-8 h-8 rounded-lg
  bg-status-error/20 hover:bg-status-error/30
  border border-status-error/40 hover:border-status-error
  flex items-center justify-center
  opacity-0 group-hover:opacity-100
  transition-all duration-150
  hover:scale-110 active:scale-95
  hover:shadow-[0_0_12px_rgba(255,87,87,0.4)]
">
  <X className="w-4 h-4 text-status-error group-hover/delete:scale-110 transition-transform" />
</button>
```

#### Design Rationale
- **赤色維持**: 削除は危険な操作なので、赤で警告
- **hover時のみ表示**: 通常時は非表示、hoverで表示
- **Glow控えめに**: `0_0_16px` → `0_0_12px`に削減

## Animation Specifications

### Maintained Animations (可愛いアニメーション)
1. **Plus Icon Rotation**: `group-hover:rotate-90 duration-150`
2. **Button Scale**: `hover:scale-110 active:scale-95 duration-150`
3. **Shimmer Effect**: `translate-x-[-100%] group-hover:translate-x-[100%] duration-1000`
4. **Confetti Effect**: Export成功時の12個のパーティクル
5. **Frame Fade-in**: `animate-fade-in` with staggered delay
6. **Chevron Animation**: `group-hover/adj:-translate-x-0.5 duration-150`
7. **Icon Scale**: `group-hover:scale-110 duration-150`

### Removed/Adjusted Animations
1. **Glow Ring Spin**: 再生ボタンの`animate-spin-slow` → 削除（気が散る）
2. **Pulse Animation**: 再生速度ボタンの`animate-pulse` → 削除（視覚的ノイズ）

### Animation Timing
- **Fast interactions**: 150ms（ボタンhover、scale変化）
- **Smooth transitions**: 200ms（フレームカードのhover）
- **Shimmer effect**: 1000ms（Exportボタンのshimmer）
- **Easing**: `cubic-bezier(0.16,1,0.3,1)` - 滑らかな動き

## Color Palette

### Accent Color (Orange) - 2箇所のみ
```css
--accent: #FF9900
--accent-hover: #FFB84D
```

**Usage**:
- 最も近いフレーム枠（`border-accent`）
- Exportボタン（`bg-accent`）

### White/Gray Scale - その他すべて
```css
--white-10: rgba(255, 255, 255, 0.1)
--white-15: rgba(255, 255, 255, 0.15)
--white-20: rgba(255, 255, 255, 0.2)
--white-30: rgba(255, 255, 255, 0.3)
--white-40: rgba(255, 255, 255, 0.4)
```

**Usage**:
- Add Frameボタン（`bg-white/10`）
- 再生速度ボタン（`bg-white/20`）
- フレーム数バッジ（`bg-white/10`）
- 調整中のフレーム枠（`border-white/40`）

### Semantic Colors - 状態表示
```css
--status-success: #00D9A3
--status-error: #FF5757
```

**Usage**:
- Export成功（`bg-status-success`）
- 削除ボタン（`bg-status-error/20`）
- Applyボタンhover（`border-status-success`）
- Cancelボタンhover（`border-status-error`）

## Shadow Specifications

### Subtle Shadows (控えめ)
```css
shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05)
shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1)
```

**Usage**:
- Add Frameボタン
- 調整ボタン

### Accent Shadows (オレンジのglow)
```css
shadow-[0_4px_16px_rgba(255,153,0,0.3)]: Exportボタン（idle）
shadow-[0_6px_20px_rgba(255,153,0,0.4)]: Exportボタン（hover）
shadow-[0_0_12px_rgba(255,153,0,0.2)]: 最も近いフレーム枠
```

**Usage**:
- Exportボタン
- 最も近いフレーム枠

### Dramatic Shadows (hover時の強調)
```css
shadow-[0_20px_40px_rgba(0,0,0,0.3),0_0_30px_rgba(255,255,255,0.08)]
```

**Usage**:
- フレームカードのhover

## Responsive Behavior

### Desktop (現状維持)
- すべてのUI要素は現在のサイズ・位置を維持
- hoverアニメーションは有効

### Mobile (将来対応)
- hoverアニメーションは無効化
- タップ時のactive状態を強調

## Accessibility

### Color Contrast
- すべてのテキストはWCAG AA基準を満たす
- オレンジ（`#FF9900`）+ 黒（`#1A1A1A`）= 4.5:1以上

### Focus States
- すべてのボタンにfocus-visible状態を追加
- キーボードナビゲーションをサポート

### Animation Preferences
- `prefers-reduced-motion`を尊重
- アニメーションを無効化するオプション

## Implementation Notes

### Tailwind CSS Classes
- 既存のTailwind設定を活用
- カスタムアニメーションは`tailwind.config.js`で定義済み
- `duration-150`を基本とし、必要に応じて調整

### Performance
- `will-change-transform`を使用してGPUアクセラレーションを有効化
- アニメーションは`transform`と`opacity`のみ（高速）
- 不要なre-renderを避ける

### Browser Support
- モダンブラウザ（Chrome, Firefox, Safari, Edge）
- CSS Grid, Flexbox, Backdrop Filterをサポート

---
**Created**: 2025-11-13
