# Tasks: Onboarding Design Refinement

## Implementation Checklist

### 1. Onboarding.css - Color Variables
- [x] グラデーション削除（実装で不要と判明）

### 2. Onboarding.css - Primary Button (.cta-button)
- [x] グラデーション削除 → background: #ffffff
- [x] transition: 250ms cubic-bezier(0.4, 0, 0.2, 1)
- [x] hover: translateY(-2px) + shadow
- [x] active: translateY(0) + shadow
- [x] ::after（gradient overlay）削除

### 3. Onboarding.css - Secondary Button (.cta-button.secondary)
- [x] hover: border-color変化（accent color）
- [x] hover: translateY(-2px)

### 4. Onboarding.css - Animation Timing
- [x] Primary buttonのtransitionを250msに統一

### 5. Testing
- [ ] WelcomeStep: "Let's Go"ボタンの表示確認
- [ ] PermissionStep: "Open Settings"、"I've enabled"ボタンの表示確認
- [ ] CompletionStep: "Start Creating"ボタンの表示確認
- [ ] ホバー効果の確認
- [ ] アニメーションの滑らかさ確認

---
**Created**: 2025-11-12
