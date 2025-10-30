# Tasks: プロジェクト名入力機能

## Phase 1: NewProjectDialog作成

- [x] NewProjectDialog基本構造
- [x] タイトル、ラベル
- [x] 入力フィールド
  - [x] デフォルト値設定
  - [x] 全選択
  - [x] フォーカス
  - [x] Enterキーバインド
- [x] Cancel / Start Recordingボタン
- [x] on_start()実装
- [x] sanitize_name()実装

## Phase 2: ProjectsView改修

- [x] on_new_project()改修
  - [x] NewProjectDialog表示
  - [x] show_new_project_dialog()実装

## Phase 3: App改修

- [x] on_new_project()改修
  - [x] project_name引数追加
  - [x] プロジェクト名設定
- [x] on_confirm_new_recording()改修
  - [x] NewProjectDialog表示
  - [x] start_new_recording()実装

## Phase 4: RecordView改修

- [x] project_name引数追加
- [x] start_recording()でプロジェクト名設定

## Phase 5: 統合テスト

- [x] New Projectクリック→ダイアログ表示
- [x] デフォルト値が全選択状態
- [x] プロジェクト名入力→録画開始
- [x] プロジェクト一覧で名前表示確認
- [x] 特殊文字置換確認
- [x] 空文字→デフォルト値確認
- [x] "New Recording"からも同様に動作
