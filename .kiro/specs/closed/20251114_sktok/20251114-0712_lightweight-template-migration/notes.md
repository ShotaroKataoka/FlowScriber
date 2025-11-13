# Notes: Lightweight Template Migration

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-14 07:12] SPEC Created

SPEC作成完了。

**背景**:
- 新しい軽量テンプレート（36KB）が追加された
- 旧テンプレート（2.7MB）は大量の不要ファイルを含む
- 新テンプレートに切り替えるとPowerPointエラーが発生

**問題分析**:
1. PNG定義がない → PowerPointが画像を認識できない
2. slideLayout8を使用 → 余計な要素が含まれる

**解決策**:
1. `update_content_types`でPNG定義を追加
2. `slideLayout7`（blank）に変更
3. テンプレートファイル名を`template.pptx`に統一

**テンプレート比較結果**:
- NEW (36KB): 36ファイル、ミニマル構成
- OLD (2.7MB): 200+ファイル、17個のメディアファイル、67個のレイアウト

**レイアウト確認**:
- slideLayout7: type="blank" ← 使用
- slideLayout8: type="objTx" ← 現在

### [2025-11-14 07:14] Implementation Completed

コード修正とファイル操作を完了。

**実装内容**:

1. **pptx_generator.rs**:
   - `update_content_types`: PNG定義を追加（冪等性あり）
   - `generate_slides`: slideLayout8 → slideLayout7 (blank) に変更

2. **export.rs**:
   - テンプレートパス: `template_dark.pptx` → `template.pptx`

3. **tauri.conf.json**:
   - resources: `template_dark.pptx` → `template.pptx`

4. **ファイル操作**:
   - `template_dark.pptx` (36KB) → `template.pptx` にリネーム
   - `template_dark＿.pptx` (2.7MB) を削除

**変更ファイル**:
```
 D src-tauri/resources/template_dark.pptx
 M src-tauri/src/commands/export.rs
 M src-tauri/src/core/pptx_generator.rs
 M src-tauri/tauri.conf.json
?? src-tauri/resources/template.pptx
```

次: テスト実行

---
**Created**: 2025-11-14
