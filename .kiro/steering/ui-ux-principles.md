# UI/UX Principles: 世界トップクラスの極意

**Based on**: Linear, Notion, Figma, Netflix, Spotify, Arc Browser, Stripe  
**Created**: 2025-11-10  
**Source**: 20251110-1735_project-management-world-class

---

## Core Philosophy

### Delightful Efficiency
効率性と喜びの両立。速いだけでなく、使っていて心地よい。

**3つの柱**:
1. **Intuitive Interactions** - 直感的なインタラクション
2. **Surprising Details** - 驚きのディテール
3. **Beautiful by Default** - デフォルトで美しい

---

## Design Principles

### 1. Match the Message to the Moment

**Empty State ≠ Normal State**

異なる状態は、完全に異なる画面として設計すべき。同じレイアウトを使い回すのはUXの基本原則違反。

**例**:
- First Launch（プロジェクト0件）: フルスクリーン、中央配置、シンプル
- Normal State（プロジェクトあり）: ダッシュボード、一覧表示

**理由**:
- ユーザーの状況が異なる
- 求められるアクションが異なる
- 心理状態が異なる

### 2. Action-First Design

**最優先アクションを前面に**

ユーザーが最も頻繁に行うアクションを、常に目立つ位置に配置する。

**実装例**:
- 録画ボタン: 中央配置、大きく、目立つ
- 検索: 控えめ、右上
- ソート: 不要なら削除

**判断基準**:
- このアクションは毎回使うか？
- 他のアクションより重要か？
- 目立たせる価値があるか？

### 3. YAGNI for Features

**"You Aren't Gonna Need It"**

機能は必要になるまで実装しない。特にUI要素は、不要なものを削除することで洗練される。

**削除すべきもの**:
- Feature Cards（使えばわかる）
- 不要なソート（デフォルト順で十分）
- 過剰な説明文

**残すべきもの**:
- ユーザーが実際に使う機能
- 明確な価値がある機能

### 4. Microinteractions Matter

**細部が全体の印象を決める**

200-300msの滑らかなアニメーションが、世界トップクラスとそうでないものを分ける。

**ゴールデンルール**:
- **Duration**: 200-300ms（速すぎず、遅すぎず）
- **Easing**: ease-out（自然な減速）
- **Purpose**: 全てのアニメーションに理由がある
- **Subtlety**: 控えめ（1-2px移動）

**実装例**:
```css
transition: all 200ms ease-out;
hover:-translate-y-1
hover:shadow-lg
```

---

## Visual Design

### Minimalism

**黒・白・グレーのパレット**

**Color Usage**:
- Background: Dark
- Text: White, Grey (階層的)
- Accent: 1色のみ（AWS Orange）
- No bright colors on buttons（白ボタンが洗練）

**Typography**:
- Title: text-6xl, font-bold
- Subtitle: text-xl, text-secondary
- Body: text-base, text-primary
- Meta: text-sm, text-secondary

### Shadows & Depth

**多層シャドウ**:
```css
shadow-md: 控えめ（デフォルト）
shadow-lg: 中程度（Hover）
shadow-xl: 強い（Active/Focus）
```

**Glow Effects**:
```css
shadow-accent/20: 控えめなグロー
shadow-accent/30: 中程度のグロー
```

### Spacing

**一貫性が重要**:
- Gap: 4の倍数（gap-4, gap-6, gap-8）
- Padding: 4の倍数（p-4, p-6, p-8）
- Margin: 4の倍数（mb-4, mb-6, mb-8）

---

## Animation Principles

### Smooth, Natural, Purposeful

**Smooth**:
- 200-300ms duration
- 60fps維持
- GPU acceleration

**Natural**:
- ease-out timing
- 物理法則に従う
- 予測可能

**Purposeful**:
- 全てのアニメーションに理由
- 装飾のためのアニメーションは避ける
- ユーザーの理解を助ける

### Stagger Animation

**段階的な表示**:
```tsx
style={{ animationDelay: `${index * 50}ms` }}
```

**効果**:
- 視覚的な流れ
- 情報の階層化
- 心地よいリズム

### Hover Effects

**3つの変化**:
1. **Lift**: -translate-y-1 or -translate-y-2
2. **Glow**: shadow-lg or shadow-xl
3. **Scale**: scale-[1.01] or scale-[1.02]

**実装**:
```css
hover:-translate-y-2
hover:shadow-xl
hover:scale-[1.02]
transition-all duration-300 ease-out
```

---

## Interaction Design

### Focus States

**Accessibility + Beauty**:
```css
focus:outline-none
focus:border-accent
focus:shadow-sm focus:shadow-accent/20
```

### Loading States

**3つの状態**:
1. **Idle**: 通常状態
2. **Loading**: スピナー + メッセージ
3. **Success/Error**: フィードバック

**実装**:
```tsx
{isLoading && <Spinner />}
{error && <ErrorMessage />}
{success && <SuccessMessage />}
```

### Error Handling

**User-Friendly**:
- 明確なエラーメッセージ
- Retryボタン
- 次のアクションを提示

**例**:
```tsx
<div>
  <h2>Failed to load projects</h2>
  <p>{error}</p>
  <button onClick={retry}>Retry</button>
</div>
```

---

## Performance

### 60fps Animations

**GPU Acceleration**:
```css
transform: translateZ(0);
will-change: transform, opacity;
```

**Avoid**:
- Layout thrashing
- Excessive repaints
- Heavy computations during animation

### Lazy Loading

**画像の遅延読み込み**:
```tsx
<img loading="lazy" />
```

### Debouncing

**検索入力**:
```tsx
const debouncedSearch = debounce(search, 300);
```

---

## Accessibility

### WCAG 2.1 Compliance

**Contrast Ratios**:
- text-primary: 高コントラスト（7:1以上）
- text-secondary: 中コントラスト（4.5:1以上）
- text-tertiary: 低コントラスト（3:1以上）

**Keyboard Navigation**:
- Tab順序が論理的
- Focus statesが明確
- Escape/Enterで操作可能

### Screen Reader Support

**Semantic HTML**:
```tsx
<button aria-label="Start recording">
  <Circle />
</button>
```

---

## World-Class References

### Linear
- **Minimalism**: 黒・白・グレー
- **Smooth Transitions**: 心地よいアニメーション
- **Action-driven CTA**: 明確なアクション

### Netflix
- **Horizontal Carousel**: 効率的なブラウジング
- **Card Design**: 視覚的な魅力
- **Hover Effects**: 情報の段階的表示

### Spotify
- **Card Carousel**: 音楽ブラウジング
- **Smooth Scroll**: 滑らかな操作
- **Visual Hierarchy**: 明確な優先順位

### Arc Browser
- **Tab Carousel**: 横スクロール
- **Minimal UI**: 必要最小限
- **Fast Interactions**: 即座の反応

### Notion
- **Clean Layout**: シンプルで明確
- **Centered Design**: 中央配置
- **Subtle Animations**: 控えめな動き

### Figma
- **Microinteractions**: 細部へのこだわり
- **Fast Performance**: 60fps維持
- **Intuitive UI**: 直感的な操作

