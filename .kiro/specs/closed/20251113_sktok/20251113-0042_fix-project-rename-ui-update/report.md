# Report: プロジェクト名編集のUI即時反映修正

## Summary
All ProjectsタブとTrashタブでプロジェクト名編集が即座にUIに反映されない問題を修正しました。

## Problem
- プロジェクト名編集後、バックエンドでは保存されるがUIに即座に反映されない
- Trashタブでは"Project not found"エラーが発生し、名前編集が完全に動作しない

## Root Cause
1. **フロントエンド**: SearchProjectsModalのローカル状態（allProjects, trashedProjects）が更新されていない
2. **バックエンド**: rename_projectコマンドがtrashディレクトリをチェックしていない

## Solution

### フロントエンド修正
- **handleRenameProject**: All Projectsタブ用、renameProject成功後にallProjects状態を更新
- **handleRenameTrashProject**: Trashタブ用、rename_project成功後にtrashedProjects状態を更新
- エラーハンドリング追加

### バックエンド修正
- **rename_projectコマンド**: 通常のパスで見つからない場合、trashディレクトリもチェック

## Files Changed
- `src/features/projects/components/SearchProjectsModal.tsx`
- `src-tauri/src/commands/projects.rs`

## Testing
- All Projectsタブで名前編集が即座に反映されることを確認 ✅
- Trashタブで名前編集が即座に反映されることを確認 ✅
- エラーが発生しないことを確認 ✅

## Impact
- ユーザーエクスペリエンスの向上
- 名前編集のフィードバックが即座に得られる

---
**Completed**: 2025-11-13
