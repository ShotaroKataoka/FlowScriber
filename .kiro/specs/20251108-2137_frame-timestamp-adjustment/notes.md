# Notes: Frame Timestamp Adjustment

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-08 21:37] SPEC作成

**背景**:
- Pythonバージョンには◀▶ボタンでタイムスタンプ調整機能がある
- 世界トップクラスのUIで実装したい

**Q-SPECインタビュー結果**:
- **Scope**: フレームリストに調整機能を追加
- **Pathfinding**: ホバー時表示が最適（45%の確率）
  - 常時表示は煩雑（30%）
  - 選択時のみは発見しにくい（20%）
- **Elicit**: Linear/Notionのようなホバーインタラクション
- **Constrain**: Phase 1はフロントエンドのみ、Phase 2でRust実装

**設計判断**:
- ホバー時にボタンをフェードイン表示
- ±0.1秒で調整
- 動画プレビューと連動
- 元のタイムスタンプを保存

**技術的制約**:
- フレーム再抽出はRust実装が必要
- 今回はタイムスタンプ変更とUI更新のみ

---
**Created**: 2025-11-08
