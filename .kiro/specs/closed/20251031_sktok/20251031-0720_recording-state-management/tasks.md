# Tasks: 録画状態管理とUI改善

## 実装タスク

### 1. App.pyの修正
- [x] グローバル録画状態変数を追加（is_recording, recording_session_id, recording_project_name）
- [x] on_workflow_change()を修正（録画中の判定を追加）
- [x] update_workflow_bar_state()メソッドを追加（タブの有効/無効制御）
- [x] show_recording_view()メソッドを追加（録画中の画面に戻る）
- [x] on_open_project()でupdate_workflow_bar_state()を呼び出し
- [x] on_recording_complete()でupdate_workflow_bar_state()を呼び出し

### 2. WorkflowBarの修正
- [x] プロジェクト名ラベルを追加
- [x] set_project_name()メソッドを追加
- [x] set_tab_enabled()メソッドを追加
- [x] グレーアウトスタイルを実装
- [x] SegmentedButtonから個別ボタンに変更（個別制御のため）

### 3. RecordViewの修正
- [x] __init__にsession_idパラメータを追加
- [x] start_recording()でapp.is_recordingをTrueに設定
- [x] process_recording()でapp.is_recordingをFalseに設定
- [x] 録画開始/停止時にapp.update_workflow_bar_state()を呼び出し

### 4. テスト
- [ ] 録画中にRecordタブをクリック → 録画画面に戻る
- [ ] 録画中にSelect/Exportタブがグレーアウト
- [ ] 録画未実施プロジェクトでSelect/Exportタブがグレーアウト
- [ ] プロジェクト名が表示される
- [ ] 録画中に別プロジェクトを開いてRecordタブで戻れる
