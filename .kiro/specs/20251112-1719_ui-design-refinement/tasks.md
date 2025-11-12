# Tasks: UI Design Refinement

## Implementation Checklist

### 1. Button.tsx
- [x] Primary Button: グラデーション削除、白背景に変更
- [x] Primary Button: rounded-full → rounded-lg
- [x] Primary Button: hover -translate-y-0.5 → -translate-y-1
- [x] Primary Button: duration-200 → duration-250
- [x] Primary Button: shadow調整（shadow-md → shadow-lg on hover）
- [x] Secondary Button: 既存スタイル維持（微調整のみ）

### 2. ProjectCard.tsx
- [x] hover: -translate-y-2 → -translate-y-1
- [x] hover: scale-[1.02] 削除
- [x] hover: shadow-xl shadow-accent/30 → shadow-lg
- [x] rounded-lg → rounded-2xl
- [x] duration-200 → duration-250
- [x] Delete button: 洗練されたデザインに変更

### 3. EmptyState.tsx
- [x] Start Recordingボタン: duration統一（200ms → 250ms）
- [x] カスタムスタイル確認（既にButtonと同じスタイル使用）

### 4. Testing
- [ ] Button: Primary/Secondaryの表示確認
- [ ] ProjectCard: ホバー効果の確認
- [ ] ProjectCard: 削除ボタンの動作確認
- [ ] EmptyState: Start Recordingボタンの動作確認
- [ ] 全体: アニメーションの滑らかさ確認

---
**Created**: 2025-11-12
