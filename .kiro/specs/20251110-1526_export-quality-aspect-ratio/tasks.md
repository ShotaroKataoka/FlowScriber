# Tasks: Export画質・アスペクト比改善

## Phase 1: ffmpeg画質設定

- [ ] video_processor.rs確認
- [ ] extract_frame()に画質設定追加
  - [ ] `-q:v 1`追加
  - [ ] `-compression_level 0`追加
- [ ] 動作確認（フレーム抽出）

## Phase 2: テンプレート更新

- [ ] template_dark.pptx展開
- [ ] presentation.xml修正
  - [ ] `<p:sldSz>`を16:9に変更
- [ ] テンプレート再圧縮
- [ ] resources/template_dark.pptx更新

## Phase 3: スライド生成改善

- [ ] pptx_generator.rs確認
- [ ] generate_slides()修正
  - [ ] スライドサイズ: 9144000 x 5143500
  - [ ] 画像配置: 全体表示
- [ ] 動作確認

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
