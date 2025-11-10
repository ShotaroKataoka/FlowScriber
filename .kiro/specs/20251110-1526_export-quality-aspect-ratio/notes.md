# Notes: Export画質・アスペクト比改善

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-10 15:26] SPEC作成

小SPEC-16: Export画質・アスペクト比改善のSPECを作成。

**背景**:
- 小SPEC-15でExport UX完了
- Export機能は動作するが、画質とアスペクト比に問題

**問題**:
1. アスペクト比が変（画像が歪む）
2. 画質が極めて悪い（文字が読めない）

**原因**:
1. PowerPointスライドのアスペクト比設定なし
2. ffmpegの画質設定なし

**実装内容**:
1. ffmpeg画質設定追加（`-q:v 1`, `-compression_level 0`）
2. PowerPointスライドサイズ: 16:9（9144000 x 5143500 EMU）
3. テンプレート更新（presentation.xml）

**次のステップ**: Phase 1から実装開始

### [2025-11-10 16:52] 原因分析完了

**症状**:
- ぼやけている、解像度が低い
- 4:3のアスペクト比に見える

**原因判明**:
1. ffmpegに画質設定なし（デフォルト品質）
2. スライドサイズ: 12192000 x 6858000 (16:9) ← テンプレート
3. 画像サイズ: 9144000 x 6858000 (4:3) ← コード内ハードコード
4. presentation.xml: 9144000 x 6858000 (4:3) ← コード内ハードコード

→ スライドと画像のアスペクト比が不一致！

**修正方針**:
- 録画元の解像度を基準にする
- ffprobeで画像解像度取得
- その解像度でPowerPoint生成

### [2025-11-10 17:00] Phase 1-3完了

**Phase 1: ffmpeg画質設定**:
- ✅ `-q:v 1`追加（最高品質）

**Phase 2: 動画解像度取得**:
- ✅ `get_image_dimensions_emu()`関数追加
- ✅ ffprobeで画像解像度取得
- ✅ ピクセル→EMU変換（9525倍）

**Phase 3: スライド生成改善**:
- ✅ `generate()`に解像度取得追加
- ✅ `generate_slides()`に動的サイズ適用
- ✅ `update_presentation()`に動的サイズ適用

**次のステップ**: Phase 4（動作確認）

---
**Created**: 2025-11-10
