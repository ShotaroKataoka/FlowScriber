# Requirements: プロジェクト名編集のUI即時反映修正

## Background & Context

### User Problems
- All ProjectsタブとTrashタブでプロジェクト名を編集しても、その場でUIに反映されない
- 実際にはバックエンドで保存されているが、モーダルを再度開くまで変更が見えない
- Trashタブでは名前編集が完全に動作しない（エラー発生）

### Related Issues
- SearchProjectsModalのローカル状態が更新されていない
- Trashのプロジェクトに対するrename_projectコマンドが失敗（"Project not found"）

## Objectives
- プロジェクト名編集後、UIに即座に反映されるようにする
- All ProjectsタブとTrashタブの両方で正常に動作させる

## Scope

### In Scope
- SearchProjectsModalのローカル状態更新ロジック追加
- Trashプロジェクトに対するrename_project対応
- エラーハンドリング追加

### Out of Scope
- 他のプロジェクト編集機能
- バックエンドのプロジェクト管理ロジックの大幅な変更

## Detailed Requirements

### フロントエンド
1. **handleRenameProject関数**: All Projectsタブ用
   - renameProjectを呼び出し
   - 成功後、allProjects状態を即座に更新
   - エラーハンドリング

2. **handleRenameTrashProject関数**: Trashタブ用
   - rename_projectを直接invoke
   - 成功後、trashedProjects状態を即座に更新
   - エラーハンドリング

### バックエンド
3. **rename_projectコマンド拡張**
   - 通常のパスで見つからない場合、trashディレクトリもチェック
   - Trashのプロジェクトでも名前変更可能に

---
**Created**: 2025-11-13
