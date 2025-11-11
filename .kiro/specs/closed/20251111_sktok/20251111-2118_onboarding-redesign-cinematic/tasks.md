# Tasks: Onboarding画面デザイン刷新（Cinematic Minimalism）

**Related SPEC**: 20251111-2118_onboarding-redesign-cinematic

## Implementation Checklist

### Phase 1: Preparation
- [x] バックアップ: 現在のOnboarding関連ファイルを確認
- [x] 依存関係確認: confetti関連のパッケージ確認

### Phase 2: Onboarding.tsx - Confetti削除
- [x] confetti import削除
- [x] celebrateLight, celebrateColorful, celebrateStrong, celebrateGrandFinale関数削除
- [x] onCelebrate propsを全て削除
- [x] シンプルなステップ管理のみに変更

### Phase 3: WelcomeStep.tsx - Hero画面刷新
- [x] タイトルサイズを72pxに変更
- [x] サブタイトルを簡潔に変更
- [x] Feature Cardsのスタイル更新
- [x] ボタンスタイルを白背景・黒テキストに変更
- [x] ProgressDotsコンポーネント統合

### Phase 4: PermissionStep.tsx - 権限画面簡素化
- [x] onCelebrate props削除
- [x] アイコンサイズを120pxに変更
- [x] タイトルサイズを48pxに変更
- [x] 説明文を簡潔に変更
- [x] ボタンスタイルを白背景・黒テキストに変更
- [x] "I'll do this later"リンクのスタイル更新

### Phase 5: CompletionStep.tsx - 完了画面刷新
- [x] onCelebrate props削除
- [x] チェックマークアニメーションをシンプルに変更
- [x] タイトルサイズを48pxに変更
- [x] ボタンスタイルを白背景・黒テキストに変更
- [x] 自動遷移機能追加（1秒後）

### Phase 6: Onboarding.css - CSS完全書き直し
- [x] 既存のOnboarding.cssをバックアップ
- [x] 新しいOnboarding.cssを作成
- [x] 紫系グラデーション削除
- [x] Confetti関連スタイル削除
- [x] 新しいデザインシステムに基づくスタイル追加
- [x] アニメーション定義を簡素化
- [x] レスポンシブデザイン追加

### Phase 7: Testing & Refinement
- [ ] 各ステップの表示確認
- [ ] アニメーションの動作確認
- [ ] ボタンのhover効果確認
- [ ] プログレスドットの動作確認
- [ ] レスポンシブデザイン確認（モバイル、タブレット）
- [ ] 画面遷移の滑らかさ確認

### Phase 8: Cleanup
- [x] 不要なコード削除
- [x] canvas-confettiパッケージ削除
- [ ] console.log削除
- [ ] コメント整理
- [x] ファイルサイズ確認（CSS 6KB - 目標達成）

### Phase 9: Documentation
- [x] notes.mdに実装内容を記録
- [ ] 変更点のスクリーンショット保存（任意）
- [ ] 発見した問題点を記録

---
**Created**: 2025-11-11
