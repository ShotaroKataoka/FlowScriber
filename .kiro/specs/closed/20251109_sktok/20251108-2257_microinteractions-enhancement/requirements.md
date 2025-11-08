# Requirements: Microinteractions Enhancement

**Related SPECs**: 20251108-1902_ui-redesign-world-class

## Background & Context

### 2025 UI Trend: Microinteractions
> "Small but meaningful animations on components that add personality and feedback."
> — Pixelmatters, 2025 UI Design Trends

### Current State
FlowScriberは基本的なホバーエフェクトのみ。世界トップクラスのアプリ（Linear, Notion, Discord）は、すべてのインタラクションに意味のあるフィードバックを提供している。

### User Problems
- ボタンを押したかどうか分かりにくい
- 操作の結果が即座に伝わらない
- UIが静的で生き生きとしていない

## Objectives

すべてのインタラクティブ要素に、小さく意味のあるアニメーションを追加し、UIを生き生きとさせる。

## Scope

### In Scope

**1. Button Interactions**
- Press animation（押下時の沈み込み）
- Success ripple（成功時の波紋）
- Loading state（処理中の状態）

**2. Card Interactions**
- Lift on hover（ホバー時の浮き上がり）
- Tilt effect（微妙な傾き）
- Border glow（ボーダーの光）

**3. Input Interactions**
- Focus ring animation（フォーカス時のリング）
- Label float（ラベルの浮き上がり）
- Validation feedback（バリデーションフィードバック）

**4. List Interactions**
- Stagger animation（段階的な表示）
- Drag preview（ドラッグプレビュー）
- Delete swipe（スワイプ削除）

**5. Modal Interactions**
- Scale in/out（拡大縮小）
- Backdrop blur animation（背景ぼかし）
- Slide from edge（端からスライド）

### Out of Scope
- 3D transformations（パフォーマンス懸念）
- 音声フィードバック
- ハプティックフィードバック

## Detailed Requirements

### R1: Button Microinteractions

**背景**: ボタンは最も頻繁に使われる要素

**要件**:
1. **Press Animation**
   - クリック時に`scale(0.95)`で沈み込む
   - 50ms以内の即座のフィードバック
   - `active:scale-95`で実装

2. **Success Ripple**
   - 成功時に緑の波紋が広がる
   - 中心から外側へ
   - 500msで完了

3. **Loading State**
   - スピナーアニメーション
   - ボタンテキストがフェードアウト
   - 無効化状態

**例**:
```tsx
<Button 
  onClick={handleSave}
  className="active:scale-95 transition-transform"
>
  Save
</Button>
```

### R2: Card Microinteractions

**背景**: カードは情報のコンテナ

**要件**:
1. **Lift on Hover**
   - ホバー時に`translateY(-4px)`で浮き上がる
   - 影が濃くなる
   - 200msのスムーズな遷移

2. **Tilt Effect**
   - マウス位置に応じて微妙に傾く
   - 最大3度の傾き
   - 3D transform使用

3. **Border Glow**
   - ホバー時にボーダーが光る
   - グラデーションボーダー
   - パルスアニメーション

**例**:
```tsx
<Card className="hover:-translate-y-1 hover:shadow-2xl transition-all duration-200">
  Content
</Card>
```

### R3: Input Microinteractions

**背景**: 入力フィールドはユーザーとの対話

**要件**:
1. **Focus Ring Animation**
   - フォーカス時にリングが拡大
   - 0から2pxへ
   - 青い光

2. **Label Float**
   - 入力開始時にラベルが上に浮く
   - フォントサイズが小さくなる
   - 色が変わる

3. **Validation Feedback**
   - エラー時に赤く光る
   - 成功時に緑のチェックマーク
   - シェイクアニメーション（エラー時）

### R4: List Microinteractions

**背景**: リストは複数の要素を表示

**要件**:
1. **Stagger Animation**
   - 要素が順番に表示される
   - 50msずつ遅延
   - フェードイン + スライドアップ

2. **Drag Preview**
   - ドラッグ時に半透明のプレビュー
   - 元の位置に影
   - スムーズな移動

3. **Delete Swipe**
   - 左スワイプで削除ボタン表示
   - 赤い背景
   - 確認なしで削除

### R5: Modal Microinteractions

**背景**: モーダルは重要な情報を表示

**要件**:
1. **Scale In/Out**
   - 開く時に`scale(0.9)`から`scale(1)`
   - 閉じる時に`scale(0.9)`へ
   - 200msの遷移

2. **Backdrop Blur Animation**
   - 背景が徐々にぼやける
   - 0から20pxへ
   - 300msの遷移

3. **Slide from Edge**
   - 右端からスライドイン
   - `translateX(100%)`から`translateX(0)`
   - イージング: `cubic-bezier(0.4, 0, 0.2, 1)`

## Design Principles

### 1. Purposeful Motion
- すべてのアニメーションに意味がある
- 装飾ではなくフィードバック

### 2. Fast & Responsive
- 50-200msの即座のフィードバック
- 500ms以上のアニメーションは避ける

### 3. Subtle & Elegant
- 控えめで洗練されている
- 派手すぎない

### 4. Consistent
- 同じ要素は同じアニメーション
- 予測可能な動き

## Success Criteria

- [ ] すべてのボタンにpress animation
- [ ] すべてのカードにlift on hover
- [ ] すべての入力にfocus ring
- [ ] リストにstagger animation
- [ ] モーダルにscale in/out
- [ ] 60fps維持
- [ ] アクセシビリティ対応（prefers-reduced-motion）

---
**Created**: 2025-11-08
