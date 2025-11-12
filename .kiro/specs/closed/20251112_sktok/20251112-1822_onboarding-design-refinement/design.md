# Design: Onboarding Design Refinement

## Architecture

### 変更対象ファイル
```
poc-tauri/src/components/onboarding/
├── Onboarding.css          # Primary変更
├── WelcomeStep.tsx         # ボタンクラス名確認
├── PermissionStep.tsx      # ボタンクラス名確認
└── CompletionStep.tsx      # ボタンクラス名確認
```

## Design Changes

### 1. Button Design (Onboarding.css)

**変更前**:
```css
.cta-button {
  background: linear-gradient(135deg, var(--color-accent-start) 0%, var(--color-accent-end) 100%);
  transition: all 0.3s var(--ease-smooth);
}
```

**変更後**:
```css
.cta-button {
  background: var(--color-accent);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
}

.cta-button:active {
  transform: translateY(0);
  box-shadow: 0 5px 10px rgba(0, 0, 0, 0.15);
}
```

### 2. Color Variables

**削除**:
```css
--color-accent-start: #ff9900;
--color-accent-end: #ffac31;
```

**追加**:
```css
--color-accent: #ff9900;
```

### 3. Animation Timing

**統一**:
- duration: 250ms（全アニメーション）
- easing: cubic-bezier(0.4, 0, 0.2, 1)

### 4. Secondary Button

**変更後**:
```css
.cta-button.secondary {
  background: transparent;
  border: 1px solid var(--glass-border);
  color: var(--color-text-primary);
}

.cta-button.secondary:hover {
  background: var(--glass-bg);
  border-color: var(--color-accent);
}
```

## Implementation Notes

- カスタムCSSを維持（Onboardingは特別なページ）
- グラデーション削除、単色に統一
- Micro-interactionsを洗練
- 既存のアニメーション（transition-zoom、transition-slideなど）は維持

---
**Created**: 2025-11-12
