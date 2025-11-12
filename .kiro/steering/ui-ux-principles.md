# UI/UX Principles: 世界トップクラスの極意

**Based on**: Linear, Notion, Figma, Raycast, Spotify, Arc Browser  
**Updated**: 2025-11-12

---

## Core Philosophy

### Delightful Efficiency
効率性と喜びの両立。速いだけでなく、使っていて心地よい。

**3つの柱**:
1. **Intuitive** - 説明不要で使える
2. **Responsive** - 即座に反応する
3. **Beautiful** - デフォルトで美しい

---

## Design Principles

### 1. Context-Driven Design

**状態に応じて最適なUIを**

異なる状態は、異なるUIで表現する。同じレイアウトを使い回さない。

**原則**:
- Empty State: フルスクリーン、中央配置、シンプル
- Normal State: 効率的なレイアウト、情報密度高め
- Error State: 明確なメッセージ、次のアクション提示

**理由**: ユーザーの状況・心理状態・求めるアクションが異なる

### 2. Progressive Disclosure

**必要な情報を、必要な時に**

全てを一度に見せない。段階的に情報を開示する。

**実装**:
- 初期表示: 最小限の情報
- Hover: 追加情報
- Click/Focus: 詳細情報

**効果**: 認知的負荷の軽減、視覚的なクリーンさ

### 3. Action-First Design

**最優先アクションを前面に**

ユーザーが最も頻繁に行うアクションを、最も目立つ位置に。

**判断基準**:
- 使用頻度が高いか？
- 他より重要か？
- 目立たせる価値があるか？

**実装**: サイズ、位置、色、コントラストで優先度を表現

### 4. YAGNI (You Aren't Gonna Need It)

**必要になるまで実装しない**

機能もUI要素も、必要性が明確になるまで追加しない。

**削除すべき**:
- 使われない機能
- 過剰な説明文
- 装飾的な要素

**残すべき**: 実際に使われる、明確な価値がある要素のみ

---

## Visual Design

### Minimalism

**少ないほど良い**

**Color Palette**:
- Background: Dark
- Text: White → Grey（階層的）
- Accent: 1色のみ
- Buttons: 白背景が洗練

**Typography**:
- 階層を明確に（サイズ、太さ、色）
- 読みやすさ優先
- 装飾的なフォントは避ける

### Depth & Hierarchy

**視覚的な階層**

**Shadows**:
- Default: 控えめ（shadow-md）
- Hover: 中程度（shadow-lg）
- Active/Focus: 強い（shadow-xl）

**Spacing**:
- 一貫性: 4の倍数（4, 8, 12, 16...）
- 関連性: 近いほど関連が強い
- 呼吸: 余白が美しさを生む

---

## Animation Principles

### Smooth, Natural, Purposeful

**Smooth（滑らか）**:
- Duration: 200-300ms
- 60fps維持
- GPU acceleration

**Natural（自然）**:
- Easing: ease-out（減速）
- 物理法則に従う
- 予測可能な動き

**Purposeful（目的がある）**:
- 装飾のためのアニメーションは避ける
- ユーザーの理解を助ける
- フィードバックを提供する

### Microinteractions

**細部が全体の印象を決める**

**ゴールデンルール**:
- 控えめ（1-2px移動）
- 速い（200-300ms）
- 一貫性（同じ要素は同じ動き）

**実装例**:
```css
transition: all 200ms ease-out;
hover:-translate-y-1
hover:shadow-lg
```

### Stagger Animation

**段階的な表示**

複数の要素を一度に表示する時、少しずつ時間差をつける。

**効果**:
- 視覚的な流れ
- 情報の階層化
- 心地よいリズム

**実装**: 30-50ms間隔、最大10要素まで

---

## Interaction Design

### Immediate Feedback

**即座の反応**

ユーザーのアクションに対して、即座にフィードバックを返す。

**原則**:
- Click: 即座に視覚的変化
- Hover: 100ms以内に反応
- Loading: 200ms以上かかる場合は表示

### Visual Feedback

**状態を明確に**

現在の状態を視覚的に表現する。

**実装**:
- Selected: 色、影、スケール、位置の変化
- Disabled: 透明度、色の変化
- Loading: スピナー、プログレスバー

**強度**: 重要度に応じて調整（控えめ → 劇的）

### Keyboard Navigation

**キーボードだけで完結**

マウスなしで全ての操作が可能に。

**原則**:
- Tab順序が論理的
- Focus statesが明確
- Escape/Enterで操作可能
- 矢印キーで移動

**実装**: 検索 → 選択 → 実行の流れをキーボードで

### Error Handling

**User-Friendly**

エラーは明確に、次のアクションを提示。

**原則**:
- 何が起きたか（明確なメッセージ）
- なぜ起きたか（理由）
- どうすればいいか（次のアクション）

---

## Performance

### 60fps Animations

**滑らかさの維持**

**原則**:
- GPU accelerationを使う（transform, opacity）
- Layout thrashingを避ける
- 重い計算はアニメーション外で

### Perceived Performance

**体感速度の向上**

**テクニック**:
- Optimistic UI（先に表示、後で確認）
- Skeleton screens（ローディング中も構造を表示）
- Debouncing（不要な処理を減らす）

---

## Accessibility

### WCAG 2.1 Compliance

**全てのユーザーに使いやすく**

**Contrast**:
- Primary text: 7:1以上
- Secondary text: 4.5:1以上
- Interactive elements: 3:1以上

**Keyboard**:
- Tab順序が論理的
- Focus statesが明確
- ショートカットキー提供

**Screen Reader**:
- Semantic HTML
- ARIA labels
- 状態の読み上げ

---

## World-Class References

### Linear
- Minimalism（黒・白・グレー）
- Smooth transitions
- Action-driven design

### Raycast
- Keyboard-first navigation
- Instant feedback
- Progressive disclosure

### Notion
- Clean layout
- Centered design
- Subtle animations

### Figma
- Microinteractions
- 60fps performance
- Intuitive UI

### Spotify
- Card-based design
- Smooth scrolling
- Visual hierarchy

### Arc Browser
- Minimal UI
- Fast interactions
- Context-aware design

---

## Key Takeaways

1. **Context matters** - 状態に応じて最適なUIを
2. **Less is more** - 必要最小限が美しい
3. **Feedback is instant** - 即座の反応が重要
4. **Details matter** - 細部が全体の印象を決める
5. **Accessible by default** - 全てのユーザーに使いやすく
6. **Performance is UX** - 速さは体験の一部

---
**Last Updated**: 2025-11-12
