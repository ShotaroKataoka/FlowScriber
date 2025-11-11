# Notes: Settings Integration

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-11 17:07] SPEC作成完了

設定値を実際の録画処理に反映させるSPECを作成しました。

**実装方針**:
- Option 1（推奨）: フロントエンドから設定を引数として渡す
- シンプルで理解しやすい
- テストしやすい

**統合内容**:
1. Frame Rate → ffmpegの`-r`オプション
2. Quality → ffmpegの`-crf`と`-preset`オプション
3. Save Location → 録画ファイルの保存先

**次のステップ**: 実装開始

---
**Created**: 2025-11-11
