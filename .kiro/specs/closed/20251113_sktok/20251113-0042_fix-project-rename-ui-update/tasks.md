# Tasks: プロジェクト名編集のUI即時反映修正

## Implementation Checklist

### フロントエンド
- [x] handleRenameProject関数を追加（All Projectsタブ用）
- [x] handleRenameTrashProject関数を追加（Trashタブ用）
- [x] All ProjectsタブでhandleRenameProjectを使用
- [x] TrashタブでhandleRenameTrashProjectを使用
- [x] エラーハンドリング追加

### バックエンド
- [x] rename_projectコマンドでtrashディレクトリもチェック

### Testing
- [x] All Projectsタブで名前編集が即座に反映されることを確認
- [x] Trashタブで名前編集が即座に反映されることを確認
- [x] エラーが発生しないことを確認

---
**Created**: 2025-11-13
