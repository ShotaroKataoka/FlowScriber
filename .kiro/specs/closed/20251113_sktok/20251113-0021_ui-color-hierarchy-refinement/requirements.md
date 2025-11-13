# Requirements: UI Color Hierarchy & Visual Weight Refinement
**Related SPECs**: 20251113-0021_ui-color-hierarchy-refinement

## Background & Context

### User Problems
FlowScriberは世界を獲るアプリを目指しているが、現在のTimelineCanvas UIには以下の課題がある:

1. **カラーテーマの過剰使用**: アクセントカラー（オレンジ）が多くの要素に使われ、本当に重要なアクション（Export）が埋もれている
2. **視覚的階層の不明確さ**: すべてのUI要素が同じ視覚的重みを持ち、重要度による差別化が不足
3. **世界最高レベルとのギャップ**: Linear, Figma, Arcなどのトップアプリと比較して、視覚的階層が弱い

### 現状の良い点（維持すべき）
- **アニメーション**: 現在のアニメーション（hover効果、rotate、pulse等）は可愛くて気に入っている → **維持**
- **インタラクション**: ユーザーフィードバックは丁寧で、使いやすい

### 2024-2025 UI Design Trends（世界を獲るために）

#### 1. Intentional Color Usage（意図的な色使い）
- **Single Accent Rule**: 1画面に1つの強いアクセントカラー
- **Semantic Colors**: 色は意味を持つ（Primary = 最重要、Secondary = 重要、Tertiary = 補助）
- **例**: Linear（紫1色）、Notion（黒+1アクセント）、Arc（カラフルだが階層は明確）

#### 2. Visual Hierarchy 2.0
- **Size + Color + Position**: 3つの要素で階層を作る
- **Contrast is King**: 重要な要素は周囲と明確に区別
- **例**: Figma（青いボタンは常に1つ）、Stripe（緑のCTAは1つ）

#### 3. Glassmorphism Evolution
- **Subtle Backgrounds**: 白/グレーの半透明背景が主流
- **Minimal Borders**: 枠線は控えめ、または不要
- **例**: macOS Sonoma, iOS 17のデザイン言語

#### 4. Micro-interactions
- **Playful but Purposeful**: アニメーションは楽しいが、意味がある
- **Fast & Smooth**: 150ms以下の高速アニメーション
- **例**: Stripe（カード入力時のアニメーション）、Linear（タスク完了時の効果）

### Related Issues
- 現在のデザインは「派手で目を引く」が、「シンプルで力強い」世界最高レベルには届いていない

## Objectives

### Primary Goal
TimelineCanvas UIのカラーテーマと視覚的階層を改善し、**世界最高レベルのアプリ品質**を実現する

### Success Criteria
1. **明確な視覚的階層**: 一目で最重要アクション（Export）が分かる
2. **意図的な色使い**: オレンジは最も近いフレーム枠とExportボタンのみ
3. **アニメーションの維持**: 現在の可愛いアニメーションは基本的に維持
4. **世界レベルの品質**: Linear, Figma, Arcと並ぶデザイン品質

## Scope

### In Scope

#### 1. カラーテーマの最適化
**オレンジ（accent）を使う要素（2つのみ）**:
- ✅ 最も近いフレーム枠（`border-accent`）- 現在位置の表示
- ✅ Exportボタン（`bg-accent`）- 最重要アクション

**白/グレー系に変更する要素**:
- Add Frameボタン → `bg-white/10 hover:bg-white/15`
- 再生速度ボタン（選択状態）→ `bg-white/20`
- フレーム数バッジ → `bg-white/10 border-white/20`
- 調整中のフレーム枠 → `border-white/40`（調整UIの出現で判断可能）

#### 2. 視覚的階層の明確化
**Primary（最重要）**:
- Exportボタン: 大きい、オレンジ、目立つ位置

**Secondary（重要）**:
- Add Frameボタン: 中サイズ、白/グレー、控えめ

**Tertiary（補助）**:
- 再生/速度ボタン: 小さい、白/グレー、最小限の装飾

#### 3. アニメーションの維持・調整
**維持するアニメーション**:
- Plusアイコンの回転（`group-hover:rotate-90`）
- ボタンのscale変化（`hover:scale-110`）
- Shimmer効果（Exportボタン）
- Confetti効果（Export成功時）

**微調整するアニメーション**:
- Glow shadowの強度を調整（削除ではなく、控えめに）
- Pulse animationの頻度を調整（常時ではなく、必要時のみ）

#### 4. 2024-2025トレンドの適用
- **Glassmorphism**: 白/グレーの半透明背景を活用
- **Intentional Color**: オレンジは2箇所のみ、意図的に使用
- **Micro-interactions**: 既存のアニメーションを維持・強化

### Out of Scope
- レイアウトの変更（位置、サイズは基本的に維持）
- 新しいUI要素の追加
- 他の画面（RecordingScreen, EmptyState等）の変更
- アニメーションの削除（維持が前提）

## Detailed Requirements

### R1: カラーテーマの最適化

#### R1.1 Exportボタン
**現状**:
```tsx
bg-gradient-to-r from-accent via-accent-hover to-accent
shadow-[0_8px_32px_rgba(255,153,0,0.4)]
```

**改善後**:
```tsx
bg-accent hover:bg-accent-hover
shadow-[0_4px_16px_rgba(255,153,0,0.3)]
hover:shadow-[0_6px_20px_rgba(255,153,0,0.4)]
```

**理由**: グラデーションを単色に変更し、shadowを控えめに。ただし、shimmer効果は維持（可愛いアニメーション）

#### R1.2 Add Frameボタン
**現状**:
```tsx
bg-gradient-to-r from-accent via-accent-hover to-accent
```

**改善後**:
```tsx
bg-white/10 hover:bg-white/15
border border-white/20 hover:border-white/30
text-white
shadow-sm hover:shadow-md
```

**理由**: Exportより控えめに。Plusアイコンの回転アニメーションは維持

#### R1.3 再生速度ボタン（選択状態）
**現状**:
```tsx
bg-accent text-white
shadow-[0_0_20px_rgba(255,153,0,0.4)]
```

**改善後**:
```tsx
bg-white/20 text-white
border border-white/30
```

**理由**: オレンジを削除し、白系に。選択状態は色ではなく、背景の明度で表現

#### R1.4 フレーム数バッジ
**現状**:
```tsx
bg-accent/20 border-accent/30
text-accent
shadow-[0_0_12px_rgba(255,153,0,0.2)]
```

**改善後**:
```tsx
bg-white/10 border-white/20
text-text-secondary
```

**理由**: 静的な情報表示なので、オレンジは不要

#### R1.5 調整中のフレーム枠
**現状**:
```tsx
border-2 border-accent
```

**改善後**:
```tsx
border-2 border-white/40
bg-white/5
```

**理由**: 調整UIの出現で判断できるため、オレンジは不要

#### R1.6 最も近いフレーム枠
**現状**:
```tsx
border-2 border-accent
shadow-[0_0_20px_rgba(255,153,0,0.3)]
```

**改善後**:
```tsx
border-2 border-accent
shadow-[0_0_12px_rgba(255,153,0,0.2)]
```

**理由**: オレンジを維持。Shadowを控えめに調整

### R2: 視覚的階層の明確化

#### R2.1 サイズによる階層
- **Primary（Export）**: `px-6 py-4` - 大きい
- **Secondary（Add Frame）**: `px-5 py-2.5` - 中サイズ（現状維持）
- **Tertiary（再生/速度）**: `w-12 h-12` / `px-3 py-1.5` - 小さい（現状維持）

#### R2.2 色による階層
- **Primary**: オレンジ（accent）
- **Secondary**: 白/グレー（white/10-20）
- **Tertiary**: 白/グレー（white/10-20）

#### R2.3 位置による階層
- **Primary（Export）**: 右サイドバー下部 - 目立つ位置（現状維持）
- **Secondary（Add Frame）**: ビデオプレビュー下部右 - アクセスしやすい位置（現状維持）
- **Tertiary（再生/速度）**: ビデオプレビュー下部左 - 補助的な位置（現状維持）

### R3: アニメーションの維持・調整

#### R3.1 維持するアニメーション
- ✅ Plusアイコンの回転（`group-hover:rotate-90`）
- ✅ ボタンのscale変化（`hover:scale-110 active:scale-95`）
- ✅ Shimmer効果（Exportボタンの`translate-x-[-100%] group-hover:translate-x-[100%]`）
- ✅ Confetti効果（Export成功時の12個のパーティクル）
- ✅ フレームカードのfade-in（`animate-fade-in`）
- ✅ 調整ボタンのChevronアニメーション（`group-hover/adj:-translate-x-0.5`）

#### R3.2 調整するアニメーション
**再生ボタンのGlow ring**:
- 現状: `animate-spin-slow` - 常時回転
- 改善: 削除または静的に変更（回転は気が散る可能性）

**再生速度ボタンのPulse**:
- 現状: `animate-pulse` - 常時pulse
- 改善: 削除（選択状態は背景色で十分）

**理由**: 常時動くアニメーションは注意を奪う。必要時のみ動かす

### R4: 2024-2025トレンドの適用

#### R4.1 Glassmorphism
- 白/グレーの半透明背景（`bg-white/10`）を活用
- Backdrop blur（`backdrop-blur-md`）は維持
- 枠線は控えめ（`border-white/20`）

#### R4.2 Intentional Color Usage
- オレンジは2箇所のみ（最も近いフレーム枠、Exportボタン）
- 他の要素は白/グレー系で統一
- 色は意味を持つ（オレンジ = 注目すべき要素）

#### R4.3 Micro-interactions
- 既存のアニメーションを維持・強化
- アニメーション速度は150ms（`duration-150`）に統一
- Easing関数は`cubic-bezier(0.16,1,0.3,1)`を維持（滑らかな動き）

## Acceptance Criteria

### AC1: カラーテーマ
- [ ] オレンジは最も近いフレーム枠とExportボタンのみに使用
- [ ] Add Frameボタンは白/グレー系
- [ ] 再生速度ボタン（選択状態）は白/グレー系
- [ ] フレーム数バッジは白/グレー系
- [ ] 調整中のフレーム枠は白/グレー系

### AC2: 視覚的階層
- [ ] Exportボタンが一目で最重要アクションと分かる
- [ ] Add Frameボタンは控えめだが、アクセスしやすい
- [ ] 再生/速度ボタンは補助的な位置・デザイン

### AC3: アニメーション
- [ ] Plusアイコンの回転は維持
- [ ] ボタンのscale変化は維持
- [ ] Shimmer効果は維持
- [ ] Confetti効果は維持
- [ ] 常時動くアニメーション（spin, pulse）は削除または調整

### AC4: 世界レベルの品質
- [ ] Linear, Figma, Arcと並ぶデザイン品質
- [ ] 明確な視覚的階層
- [ ] 意図的な色使い
- [ ] 楽しいが意味のあるアニメーション

---
**Created**: 2025-11-13
