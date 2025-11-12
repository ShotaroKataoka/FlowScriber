# Tasks: 録画画面のAmbient UI改善

## Implementation Checklist

### Phase 1: Card.tsx 修正

- [x] `bg-white/5` → `bg-white/3`（透明度を上げる）
- [x] `backdrop-blur-[24px]` → `backdrop-blur-[32px]`（ぼかしを強化）
- [x] `border-white/10` → `border-white/8`（境界を曖昧に）
- [x] `rounded-lg` → `rounded-3xl`（角丸を大きく）
- [x] glow追加（`shadow-[0_0_40px_rgba(255,255,255,0.05)]`）
- [x] hover時のglow強化（`shadow-[0_0_60px_rgba(255,255,255,0.08)]`）

### Phase 2: Button.tsx 修正

#### Primary Variant
- [x] 単色 → グラデーション（`linear-gradient(135deg, #ff9900 0%, #ff3b30 100%)`）
- [x] `rounded-lg` → `rounded-full`（pill形状）
- [x] Shine effect 削除
- [x] onMouseEnter/Leave 削除
- [x] glow追加（`shadow-[0_4px_12px_rgba(255,153,0,0.3)]`）
- [x] hover時のglow強化（`shadow-[0_6px_20px_rgba(255,153,0,0.4),0_0_30px_rgba(255,153,0,0.3)]`）

#### Secondary Variant
- [x] `rounded-lg` → `rounded-full`（pill形状）
- [x] Shine effect 削除

### Phase 3: RecordingScreen.tsx 修正

- [x] Card に `rounded-3xl` クラス追加（Card.tsxで対応）
- [x] クリック数エリアに `rounded-2xl` クラス追加
- [x] クリック数エリアに glow追加（`shadow-[inset_0_0_20px_rgba(255,153,0,0.1)]`）
- [x] Button に `rounded-full` クラス追加（Button.tsxで対応）

### Phase 4: RecordingPrep.tsx 削除

- [x] RecordingPrep.tsx を削除

### Phase 5: テスト

- [ ] 透明度の確認（Orbsが透けて見えるか）
- [ ] 角丸の確認（階層的か）
- [ ] ボタンの色の確認（グラデーション、テーマと調和）
- [ ] glow効果の確認（控えめか）
- [ ] hover時の動作確認
- [ ] 全体の雰囲気の確認（背景と一体化しているか）

### Phase 6: クリーンアップ

- [ ] 不要なコメント削除
- [ ] コードフォーマット
- [ ] 型エラーチェック

---

## Implementation Notes

### 優先順位

**High Priority**:
- Phase 1: Card.tsx 修正
- Phase 2: Button.tsx 修正
- Phase 3: RecordingScreen.tsx 修正

**Low Priority**:
- Phase 4: RecordingPrep.tsx 削除
- Phase 5: テスト
- Phase 6: クリーンアップ

### 注意点

- **最小限の変更**: タイマーサイズ、レイアウトは変更しない
- **高級感の維持**: 控えめ、洗練、機能美
- **テーマの統一**: 背景のOrbsの色を使う
- **前回の失敗を繰り返さない**: 派手すぎない、チープにならない

---
**Created**: 2025-11-12
**Updated**: 2025-11-12 08:50
