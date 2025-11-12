# Tasks: UI Color Hierarchy & Visual Weight Refinement
**Related SPECs**: 20251113-0021_ui-color-hierarchy-refinement

## Implementation Checklist

### Phase 1: Export Button (Primary Action)
- [ ] グラデーションを単色に変更（`bg-accent hover:bg-accent-hover`）
- [ ] Shadowを控えめに調整（`shadow-[0_4px_16px_rgba(255,153,0,0.3)]`）
- [ ] Shimmer効果を維持
- [ ] Confetti効果を維持
- [ ] アニメーション速度を150msに統一

### Phase 2: Add Frame Button (Secondary Action)
- [ ] 背景を白/グレー系に変更（`bg-white/10 hover:bg-white/15`）
- [ ] 枠線を追加（`border border-white/20 hover:border-white/30`）
- [ ] テキスト色を白に変更（`text-white`）
- [ ] Shadowを控えめに変更（`shadow-sm hover:shadow-md`）
- [ ] Plusアイコンの回転アニメーションを維持
- [ ] アニメーション速度を150msに統一

### Phase 3: Play/Pause Button (Tertiary Action)
- [ ] Glow ringのspin animationを削除
- [ ] 背景を白/グレー系に変更（`bg-white/10 hover:bg-white/15`）
- [ ] hover時の枠線をオレンジに変更（`hover:border-accent/50`）
- [ ] アイコンのscaleアニメーションを維持
- [ ] アニメーション速度を150msに統一

### Phase 4: Playback Speed Buttons (Tertiary Action)
- [ ] 選択状態の背景を白/グレー系に変更（`bg-white/20 border-white/30`）
- [ ] 非選択状態の背景を白/グレー系に変更（`bg-white/10`）
- [ ] Pulse animationを削除
- [ ] アニメーション速度を150msに統一

### Phase 5: Frame Count Badge (Static Info)
- [ ] 背景を白/グレー系に変更（`bg-white/10`）
- [ ] 枠線を白/グレー系に変更（`border-white/20`）
- [ ] テキスト色を`text-text-secondary`に変更
- [ ] Glowを削除

### Phase 6: Frame Card (Closest to Current Time)
- [ ] オレンジの枠を維持（`border-accent`）
- [ ] Shadowを控えめに調整（`shadow-[0_0_12px_rgba(255,153,0,0.2)]`）
- [ ] hover効果を維持（scale-105、大きなshadow）

### Phase 7: Frame Card (Adjusting)
- [ ] オレンジの枠を削除
- [ ] 白い枠に変更（`border-white/40`）
- [ ] 微妙な背景色を追加（`bg-white/5`）
- [ ] 調整UIの表示条件を維持

### Phase 8: Adjustment Buttons (±0.1s, Cancel, Apply)
- [ ] 基本背景を白/グレー系に変更（`bg-white/10 hover:bg-white/20`）
- [ ] hover時の枠線をオレンジに変更（`hover:border-accent/50`）
- [ ] Cancelボタンのhover時に赤を表示（`hover:border-status-error`）
- [ ] Applyボタンのhover時に緑を表示（`hover:border-status-success`）
- [ ] Chevronアニメーションを維持
- [ ] アニメーション速度を150msに統一

### Phase 9: Delete Button (Frame Card)
- [ ] 赤色を維持（`bg-status-error/20`）
- [ ] Glowを控えめに調整（`shadow-[0_0_12px_rgba(255,87,87,0.4)]`）
- [ ] hover時のみ表示を維持
- [ ] アニメーション速度を150msに統一

### Phase 10: Animation Timing Unification
- [ ] すべてのボタンhoverを150msに統一
- [ ] すべてのscale変化を150msに統一
- [ ] フレームカードのhoverを200msに維持
- [ ] Shimmer effectを1000msに維持
- [ ] Easing関数を`cubic-bezier(0.16,1,0.3,1)`に統一

### Phase 11: Testing & Validation
- [ ] すべてのボタンのhover状態を確認
- [ ] すべてのアニメーションが滑らかに動作することを確認
- [ ] オレンジが2箇所のみ（最も近いフレーム枠、Exportボタン）であることを確認
- [ ] 視覚的階層が明確であることを確認
- [ ] 可愛いアニメーションが維持されていることを確認

## Implementation Order

### 優先度: 高 🔴
1. **Export Button** - 最重要アクション、最も目立つ要素
2. **Add Frame Button** - 重要アクション、Exportより控えめに
3. **Frame Card (Closest)** - 現在位置の表示、重要な情報

### 優先度: 中 🟡
4. **Playback Speed Buttons** - 頻繁に使う操作
5. **Play/Pause Button** - 頻繁に使う操作
6. **Frame Card (Adjusting)** - 編集中の状態表示

### 優先度: 低 🟢
7. **Frame Count Badge** - 静的な情報表示
8. **Adjustment Buttons** - 調整時のみ使用
9. **Delete Button** - 削除時のみ使用

## File Changes

### Modified Files
- `src/features/timeline/components/TimelineCanvas.tsx` - すべてのUI要素の変更

### No New Files
- 新しいファイルは作成しない
- 既存のコンポーネントを修正するのみ

## Testing Strategy

### Visual Testing
- [ ] すべてのボタンのhover状態を目視確認
- [ ] すべてのアニメーションを目視確認
- [ ] オレンジの使用箇所を目視確認（2箇所のみ）
- [ ] 視覚的階層を目視確認（Export > Add Frame > その他）

### Functional Testing
- [ ] すべてのボタンが正常に動作することを確認
- [ ] アニメーションが滑らかに動作することを確認
- [ ] hover/active状態が正常に動作することを確認

### Accessibility Testing
- [ ] キーボードナビゲーションが正常に動作することを確認
- [ ] focus-visible状態が正常に表示されることを確認
- [ ] 色のコントラストがWCAG AA基準を満たすことを確認

## Rollback Plan

### If Issues Occur
1. Git commitを作成してから変更を開始
2. 問題が発生した場合は`git revert`で元に戻す
3. 各Phaseごとにcommitを作成し、段階的にrollback可能にする

### Backup
- 変更前のTimelineCanvas.tsxをバックアップ
- `.kiro/specs/20251113-0021_ui-color-hierarchy-refinement/backup/`に保存

---
**Created**: 2025-11-13
