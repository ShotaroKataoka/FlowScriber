# Tasks: プロジェクト削除機能

## Phase 1: DeleteConfirmDialog作成

- [x] DeleteConfirmDialog基本構造
- [x] タイトル、説明文
- [x] プロジェクトID表示
- [x] 削除対象表示
- [x] 警告文
- [x] CancelボタンとDeleteボタン
- [x] on_delete()実装

## Phase 2: SessionManager拡張

- [x] delete_project()メソッド追加
- [x] セッションデータ削除
- [x] 出力ファイル削除
- [x] エラーハンドリング

## Phase 3: ProjectCard改修

- [x] 削除ボタン追加
- [x] ホバーイベント実装
  - [x] on_enter()
  - [x] on_leave()
- [x] show_delete_confirm()実装
- [x] on_deleteコールバック追加

## Phase 4: ProjectsView改修

- [x] on_delete_project()実装
- [x] refresh_projects()実装
- [x] ProjectCard作成時にon_delete渡す

## Phase 5: 統合テスト

- [x] 削除ボタン表示確認（ホバー時）
- [x] 削除確認ダイアログ表示確認
- [x] プロジェクト削除確認
- [x] プロジェクト一覧更新確認

## Phase 6: バグ修正

- [x] ホバー判定修正（サムネイル、ラベル）
- [x] ホバー状態管理（is_hovering）
- [x] 重複したrefresh_projects削除
- [x] pack_forget()追加
- [x] ダイアログサイズ調整
