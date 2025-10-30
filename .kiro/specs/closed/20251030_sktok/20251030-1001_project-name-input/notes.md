# Notes: プロジェクト名入力機能開発ログ

## 2025-10-30 10:00 - 議論

### 背景
New Projectをクリックすると即座に録画が開始される。
プロジェクト名を事前に決めたい。

### UI
- New Projectクリック→ダイアログ表示
- デフォルト値: `YYYYMMDD-HHMMSS`
- 編集可能
- OK/Cancelボタン

### 入力検証
- 空文字→デフォルト値を使用
- 特殊文字→自動置換

## 2025-10-30 10:01 - SPEC作成

### 要件
- New Projectクリック→ダイアログ表示
- デフォルト値が全選択状態で表示
- プロジェクト名を入力して録画開始
- 特殊文字を自動置換

### 設計方針
- NewProjectDialog: モーダルダイアログ
- sanitize_name(): 特殊文字置換
- ProjectsView: show_new_project_dialog()
- App: on_new_project(project_name)
- RecordView: project_name引数追加

## 2025-10-30 10:07 - 実装完了

### 実装内容
- NewProjectDialog作成
- ProjectsView: show_new_project_dialog()
- App: on_new_project(project_name), pending_project_name
- RecordView: project_name引数、start_recording()でプロジェクト名設定

## 2025-10-30 10:07 - 追加要件

### "New Recording"からも同様の命名
"Start a new recording?"ダイアログから"New Recording"を選んだ時にも同様の命名をしたい。

### 実装
- on_confirm_new_recording()改修
- NewProjectDialog表示
- start_new_recording()実装

## 完成

プロジェクト名入力機能が完全に動作。
- New Projectクリック→ダイアログ表示
- デフォルト値が全選択状態
- プロジェクト名を入力して録画開始
- "New Recording"からも同様に動作
