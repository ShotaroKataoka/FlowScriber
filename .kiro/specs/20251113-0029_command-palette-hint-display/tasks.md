# Tasks: コマンドパレットヒント表示

## Implementation Checklist

### Phase 1: Core Component
- [ ] CommandPaletteHint.tsxを作成
  - [ ] 基本レイアウト（⌘K Commands）
  - [ ] スタイリング（半透明、控えめ）
  - [ ] Hoverアニメーション
  - [ ] クリックハンドラー（グローバルイベント発火）
  - [ ] アクセシビリティ（role, aria-label, tabIndex）
  - [ ] キーボードフォーカス対応（Enter/Space）

### Phase 2: Toast Integration
- [ ] Toast.tsxに `data-toast` 属性を追加
- [ ] CommandPaletteHintにMutationObserver実装
  - [ ] Toast表示検知
  - [ ] isToastVisible state管理
  - [ ] 位置調整（top-4 ↔ top-[88px]）
  - [ ] Transitionアニメーション（300ms ease-out）

### Phase 3: Global Integration
- [ ] App.tsxにCommandPaletteHintを追加
  - [ ] CommandPaletteと同じレベルに配置
  - [ ] 全画面で表示されることを確認

### Phase 4: Testing & Refinement
- [ ] 全画面でHint表示を確認
  - [ ] EmptyState
  - [ ] RecordingScreen
  - [ ] TimelineCanvas
- [ ] インタラクションテスト
  - [ ] Hintクリック → コマンドパレット起動
  - [ ] ⌘K → コマンドパレット起動
  - [ ] Hover → アニメーション
  - [ ] キーボードフォーカス → Enter/Space起動
- [ ] Toast連携テスト
  - [ ] Toast表示 → Hint下にスライド
  - [ ] Toast消失 → Hint元の位置に戻る
  - [ ] Toast連続表示 → スムーズな動き
- [ ] パフォーマンス確認
  - [ ] 60fps維持
  - [ ] GPU acceleration確認
- [ ] アクセシビリティ確認
  - [ ] スクリーンリーダー対応
  - [ ] キーボードナビゲーション

### Phase 5: Documentation
- [ ] notes.mdに実装詳細を記録
- [ ] glossary.mdにCommandPaletteHintを追加（必要に応じて）

---
**Created**: 2025-11-13
