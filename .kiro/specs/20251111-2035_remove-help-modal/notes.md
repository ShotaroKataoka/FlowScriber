# Notes: Remove Help Modal

## Log

### [2025-11-11 20:35] SPEC作成

**背景**:
- Help modalに存在しないショートカットが記載
- 情報が古い/不正確
- 世界トップクラスのアプリを目指す中で価値が低い

**判断**:
世界トップクラスのアプリ（Loom、CleanShot X）を参考に、Help modalを削除。
代わりにOnboardingを「いつでも見返せる」ようにする。

**実装方針**:
1. Help modal完全削除
2. Settings に "View Tutorial" ボタン追加
3. Onboarding再生機能

**理由**:
- FlowScriberは直感的（録画ボタン押すだけ）
- Onboardingで十分
- シンプル = 世界クラス

### [2025-11-11 20:39] Phase 1完了 - Help Modal削除

**実装**:
- showHelp state削除
- Help Modal JSX削除
- Cmd+/ショートカット削除
- CommandPaletteからHelp command削除

**ビルド結果**:
- 警告のみ、正常動作

### [2025-11-11 20:40] Phase 2完了 - View Tutorial追加

**実装**:
- SettingsModalに onViewTutorial prop追加
- Help sectionに "View Tutorial" ボタン追加
- App.tsxで handleViewTutorial実装
- Settings閉じる → Onboarding表示

**ビルド結果**:
- 警告のみ、正常動作

次: テストして完了

---
**Created**: 2025-11-11
