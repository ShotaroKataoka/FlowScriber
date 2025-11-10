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

## UI Patterns

### Horizontal Scroll Carousel

**Netflix/Spotify/Arc Browserパターン**

**When to Use**:
- 多数のアイテムを表示（10件以上）
- 視覚的なブラウジングが重要
- スペース効率が必要

**Key Features**:
1. **Navigation Arrows**: Hover時にフェードイン
2. **Progress Indicators**: ドット or サムネイル
3. **Visual Cues**: 右端グラデーション（more content）
4. **Smooth Scroll**: scroll-behavior: smooth
5. **Card Hover**: Lift + Glow + Scale

**Implementation**:
```tsx
<div className="overflow-x-auto scroll-smooth scrollbar-hide">
  <div className="flex gap-4">
    {items.map(item => (
      <div className="flex-shrink-0 w-[240px]">
        <Card />
      </div>
    ))}
  </div>
</div>
```

### Empty State Design

**Best Practices**:

1. **Answer "What now?"**
   - ユーザーの次のアクションを明確に
   - 曖昧な表現を避ける

2. **No Blank Questions**
   - ❌ "What do you need?"
   - ✅ "Start recording to create your first project"

3. **Visual Hierarchy**
   - Title → Subtitle → CTA
   - 明確な優先順位

4. **No Unnecessary Explanation**
   - Feature Cardsは不要
   - 使えばわかる

### Search vs Sort

**Search**: ユーザーが意図的に名前を付けている場合に有効

**例**:
- "Handson - DynamoDB Nintendo様"
- "Demo - API Gateway Microsoft様"

**Sort**: デフォルト順（日時、アルファベット）で十分な場合が多い

**判断基準**:
- ユーザーは名前を工夫するか？
- 検索で見つける方が速いか？
- ソートで何を得られるか？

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

## Testing Checklist

### Visual Testing

- [ ] 全ての状態を確認（Empty, Loading, Error, Success）
- [ ] Hover effectsが滑らか
- [ ] Animationsが60fps
- [ ] Spacingが一貫している
- [ ] Typographyが読みやすい

### Interaction Testing

- [ ] クリック反応が即座
- [ ] Loadingが適切に表示
- [ ] Errorが分かりやすい
- [ ] Successフィードバックがある

### Accessibility Testing

- [ ] Keyboard navigationが動作
- [ ] Focus statesが明確
- [ ] Contrast ratiosが適切
- [ ] Screen readerで読める

---

## Anti-Patterns

### 避けるべきこと

❌ **過度なアニメーション**
- 500ms以上のアニメーション
- 複数の要素が同時に動く
- 装飾のためだけのアニメーション

❌ **不要な機能**
- Feature Cards（説明不要）
- 使われないソート
- 過剰な設定項目

❌ **一貫性のない設計**
- バラバラなSpacing
- 異なるAnimation duration
- 統一感のないColor

❌ **曖昧な表現**
- "No data"（何をすべきか不明）
- "Error"（何が起きたか不明）
- "Loading..."（何を待っているか不明）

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

---

## Key Takeaways

1. **Empty State ≠ Normal State** - 完全に異なる画面として設計
2. **Action-First** - 最優先アクションを前面に
3. **Microinteractions** - 200-300ms, ease-out, 控えめ
4. **Minimalism** - 黒・白・グレー、1つのAccent
5. **YAGNI** - 不要な機能は削除
6. **Smooth & Natural** - 60fps, 物理法則に従う
7. **User-Friendly Errors** - 明確なメッセージ + Retry
8. **Accessibility** - WCAG 2.1準拠

---

## Implementation Checklist

### 新しいUI要素を追加する時

- [ ] この要素は本当に必要か？（YAGNI）
- [ ] 最優先アクションか？（Action-First）
- [ ] Animationは200-300msか？
- [ ] Hover effectsは3つ（Lift, Glow, Scale）か？
- [ ] Spacingは4の倍数か？
- [ ] Colorは一貫しているか？
- [ ] Accessibilityは考慮したか？
- [ ] Loading/Error stateはあるか？

---

**Created**: 2025-11-10  
**Source**: 世界トップクラスのUI/UX調査  
**Level**: Production-Ready Principles
