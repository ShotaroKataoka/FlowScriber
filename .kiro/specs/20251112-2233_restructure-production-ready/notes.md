# Notes: プロダクションレベルのディレクトリ構造への再編成

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-12 22:33] SPEC作成完了

Q-SPECフレームワークに従って推論ベースインタビューを実施し、SPECを作成した。

**背景**:
- POCから継続実装でプロダクトレベルに成長
- ディレクトリ構造がPOC時代のまま（poc-tauri/）
- React側のcomponents/が肥大化（27ファイル）
- 不要ファイルが散在

**決定事項**:
1. プロジェクトルートをpoc-tauri/からルート直下に展開
2. React側をfeatures/ベースの構造に変更
3. 不要ファイル・ディレクトリを削除
4. Rust側は既に良好な構造のため変更なし

**SPEC構成**:
- requirements.md: 詳細な要件定義（現状分析、目標構造、移動マッピング）
- design.md: 設計仕様（アーキテクチャ決定、移行戦略、リスク評価）
- tasks.md: 実装タスク（60タスク、7フェーズ）

**次のステップ**:
Phase 1（準備）から順次実装を開始する。

---
**Created**: 2025-11-12
