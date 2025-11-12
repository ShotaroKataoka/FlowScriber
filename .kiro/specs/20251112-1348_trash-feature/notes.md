# Notes: ゴミ箱機能の実装

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-12 13:48] SPEC作成完了

Q-SPECフレームワークに基づくインタビューを実施し、ゴミ箱機能の仕様を確定した。

**インタビューの経緯**:
1. 当初の問題: プロジェクト削除が機能していない（SearchProjectsModal）
2. 調査の結果: Undo方式のバグが原因（`setTimeout`内の条件判定が常にfalse）
3. 俯瞰的な評価: 2つの異なる削除UXが混在（EmptyState vs SearchProjectsModal）
4. 最初の提案: シンプルな2回クリック確認方式に統一
5. ユーザーからの追加要件: 大量削除のユースケース、削除モードの提案
6. 世界基準の評価: Notion、Google Drive、macOSと比較
7. 最終決定: ゴミ箱機能（Option B: 最小限のゴミ箱UI）

**設計のポイント**:
- 論理削除（ゴミ箱）により、誤削除を防ぐ
- Undo機能（5秒間）でさらに安心感を提供
- SearchProjectsModalにTrashタブを追加
- EmptyStateにゴミ箱アイコンを追加
- 2箇所の削除を統一した挙動に
- 確認ダイアログは完全削除のみ（通常の削除は確認不要）

**実装の優先度**:
- Phase 1: 基本機能（今回実装）
- Phase 2: 自動削除、ストレージ管理（将来実装）
- Phase 3: キーボードショートカット、複数選択（将来実装）

**次のステップ**:
- バックエンド（Rust）の実装から開始
- データモデル定義 → コマンド実装 → フロントエンド実装の順

---
**Created**: 2025-11-12

### [2025-11-12 14:10] バックエンド実装完了

Rustのバックエンド実装を完了した。

**実装内容**:
1. データモデル追加（`TrashMetadata`, `TrashedProject`）
2. 5つのゴミ箱コマンド実装
   - `move_to_trash`: プロジェクトを`.trash/`へ移動、メタデータ作成
   - `restore_from_trash`: ゴミ箱から復元、メタデータ削除
   - `delete_permanently`: 完全削除
   - `list_trash`: ゴミ箱一覧取得、削除日時でソート
   - `empty_trash`: ゴミ箱を空にする
3. 既存コマンドの変更
   - `delete_project`: `move_to_trash`を呼ぶように変更
   - `list_projects`: `.trash/`ディレクトリを除外
4. lib.rsへのコマンド登録

**ビルド結果**:
- ビルド成功（10.17秒）
- 未使用のimportを削除（`AppState`, `Manager`, `State`）

**次のステップ**:
- フロントエンド（TypeScript）の実装
- 型定義の追加から開始

### [2025-11-12 14:15] フロントエンド実装開始

型定義を追加し、SearchProjectsModalの実装を開始した。

**完了した作業**:
1. 型定義追加（`TrashedProject`, `TrashMetadata`）
2. SearchProjectsModalのimport更新
3. `initialTab` propの追加

**課題**:
- SearchProjectsModalが275行と大きく、全面的な書き直しが必要
- 段階的な実装が複雑

**次のアプローチ**:
SearchProjectsModalは大きすぎるため、以下の戦略で進める：
1. まず、既存の削除処理を最小限の変更でゴミ箱対応に変更
2. 動作確認後、Trashタブを追加
3. 最後にUI/UXの改善

**実装の優先順位**:
1. 削除処理の変更（`move_to_trash`を呼ぶ、Undo機能）
2. EmptyStateの削除処理変更
3. 動作確認
4. Trashタブの追加
5. UI/UXの改善

**次のステップ**:
- 既存の`handleDelete`を最小限の変更で`move_to_trash`対応に
- EmptyStateも同様に変更
- まず動作させることを優先

### [2025-11-12 14:20] 最小限の削除機能実装完了

既存の削除処理を`move_to_trash`対応に変更した。

**実装内容**:
1. SearchProjectsModalの削除処理
   - Undoバグを修正（`setTimeout`内の条件判定）
   - `move_to_trash`コマンドを呼ぶように変更
   - トーストメッセージを"Moved to trash"に変更

2. EmptyStateの削除処理
   - 2回クリック確認を削除
   - Undo方式に変更（5秒間）
   - `move_to_trash`コマンドを呼ぶように変更
   - トーストメッセージを"Moved to trash"に変更

3. 楽観的更新
   - UIから即座に削除（`deletedProjects` Set）
   - 5秒後に実際の`move_to_trash`を実行
   - Undoで復元可能

**ビルド状況**:
- TypeScriptエラーあり（framer-motionの型エラー、既存の問題）
- 動作には影響しないと判断

**次のステップ**:
- 動作確認（アプリを起動して削除→Undo→ゴミ箱確認）
- Trashタブの実装
- ゴミ箱からの復元機能
