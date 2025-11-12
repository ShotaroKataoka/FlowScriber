# Requirements: Onboarding Design Refinement

## Background & Context

### User Problems
- Onboardingページのデザインが最先端のUI/UXレベルに達していない
- ボタンにグラデーションを使用（今回のデザインシステムと不一致）
- カスタムCSSで独自のデザインシステムを使用（統一感の欠如）

### Related Issues
- 今回改善したButton、ProjectCardのデザインシステムとの統一性
- ui-ux-principles.mdの原則への準拠

## Objectives

Onboardingページを最先端のUI/UXレベルに引き上げる：
- 200以上のOnboarding flowの調査結果を反映
- 2025年のButton Design Best Practicesに準拠
- カスタムデザインを維持しつつ、洗練されたデザインに

## Scope

### In Scope
1. **ボタンデザイン**: グラデーション削除、単色に変更
2. **アニメーション**: より滑らかで自然な動き（duration: 250ms統一）
3. **タイポグラフィ**: 階層の明確化
4. **カラー**: Accent単色使用（グラデーション削除）
5. **Micro-interactions**: 洗練されたホバー効果

### Out of Scope
- Onboarding flowの変更（ステップ数、内容）
- 機能の追加・削除
- Backgroundの変更

## Detailed Requirements

### 調査結果（200+ Onboarding Flows）

**ベストプラクティス**:
1. **Golden Rule**: ユーザーを理解せずにOnboardingはできない
2. **Success Definition**: ユーザーにとっての成功を定義する
3. **Business Alignment**: ビジネスモデルと整合させる

**Notion's Onboarding**:
- ユーザータイプを自己識別（Team/Personal/School）
- 限定的な選択肢（ドロップダウン）
- Walkthrough tooltips

### Button Design Best Practices 2025

**Primary Button**:
- Solid fill（単色）、high contrast、larger size
- No gradient（グラデーション削除）
- Micro-interactions: hover時に-2px translateY、shadow変化
- transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1)

**Secondary Button**:
- Outlined or ghost style、medium emphasis
- 控えめなホバー効果

**Visual Hierarchy**:
- Primary: 最も目立つ
- Secondary: 中程度の強調
- Tertiary: 最小限の強調

### 改善内容

**1. ボタンデザイン**:
```css
/* 変更前 */
background: linear-gradient(135deg, var(--color-accent-start) 0%, var(--color-accent-end) 100%);

/* 変更後 */
background: var(--color-accent); /* 単色 */
```

**2. アニメーション**:
- duration: 250ms統一
- easing: cubic-bezier(0.4, 0, 0.2, 1)（より自然）
- hover: translateY(-2px)（控えめ）

**3. カラー**:
- グラデーション削除
- Accent単色（#ff9900）使用

**4. Micro-interactions**:
- hover時のshadow変化
- 滑らかなtransition

---
**Created**: 2025-11-12
