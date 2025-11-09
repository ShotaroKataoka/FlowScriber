# Notes: ファイルパス方式サポート（Hotfix）

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-09 18:06] Hotfix SPEC作成

**背景**: Base64方式では動画を扱えない

**問題**:
- サムネイル: 10-13KB/枚（100枚で1.3MB）
- 動画: 数MB〜数十MB → Base64は現実的でない

**方針**:
1. Option 1: `.flowscriber` → `flowscriber`リネーム（30分）
2. Option 2: Asset Protocolスコープ設定（1時間）
3. Option 3: HTTP Server（2-3時間、最終手段）

**次のステップ**: Option 1を試す

---
**Created**: 2025-11-09


### [2025-11-09 18:10] Option 1成功 ✅

**実装**: `.flowscriber` → `flowscriber`リネーム

**変更箇所**:
1. SessionManager: `.flowscriber` → `flowscriber`
2. VideoProcessor: `.flowscriber` → `flowscriber`
3. commands/video.rs: `.flowscriber` → `flowscriber`
4. FrameInfo: `thumbnail_base64` → `thumbnail_path`
5. useFrames: base64 → `convertFileSrc(thumbnail_path)`

**結果**: ✅ サムネイル画像が表示された

**理由**: ドットで始まるディレクトリ名がTauriのassetプロトコルでブロックされていた

**次のステップ**: 
- tasks.md更新
- report.md作成
- commit
