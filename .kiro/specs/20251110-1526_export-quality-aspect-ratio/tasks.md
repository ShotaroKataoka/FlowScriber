# Tasks: Export画質・アスペクト比改善

## Phase 1: ffmpeg画質設定 ✅

- [x] video_processor.rs確認
- [x] extract_frame()に画質設定追加
  - [x] `-q:v 1`追加（最高品質）
- [x] 動作確認（次フェーズで）

## Phase 2: 動画解像度取得 ✅

- [x] get_image_dimensions_emu()関数追加
- [x] ffprobeで画像解像度取得
- [x] ピクセル→EMU変換（9525倍）

## Phase 3: スライド生成改善 ✅

- [x] generate()に解像度取得追加
- [x] generate_slides()にwidth_emu, height_emu追加
- [x] スライドXMLに動的サイズ適用
- [x] update_presentation()にwidth_emu, height_emu追加
- [x] presentation.xmlに動的サイズ適用

## Phase 4: Testing

- [ ] 高解像度動画で録画
- [ ] フレーム抽出確認
- [ ] Export実行
- [ ] PowerPointで確認
  - [ ] 画質確認
  - [ ] アスペクト比確認
  - [ ] 歪みなし確認

## Phase 5: Documentation

- [ ] notes.md更新
- [ ] report.md作成

---
**Created**: 2025-11-10
