# Report: 録画状態管理とUI改善

## 概要

録画中に別タブに移動してRecordタブに戻ると新規録画ダイアログが表示される問題を修正。
グローバル録画状態管理、タブの有効/無効制御、プロジェクト名表示を実装。

## 実装内容

### 1. グローバル録画状態管理
- `App.is_recording`, `recording_session_id`, `recording_project_name`で管理
- 録画中はどのプロジェクトを開いていても、Recordタブで録画画面に戻る
- `App.recording_view`でRecordViewインスタンスを保持

### 2. タブの有効/無効制御
- WorkflowBarに`set_tab_enabled()`メソッドを追加
- 録画中: Select/Exportタブをグレーアウト
- 録画未実施プロジェクト: Select/Exportタブをグレーアウト
- 録画完了プロジェクト: すべてのタブ有効

### 3. プロジェクト名表示
- WorkflowBarの上部に「📁 プロジェクト名」を表示
- `Session.display_name`プロパティを使用
- Projectsタブでは非表示

### 4. WorkflowBarの改善
- SegmentedButtonから個別ボタンに変更（個別制御のため）
- グレーアウトスタイルを実装

## 修正したバグ

1. 録画中にRecordタブをクリックすると新規録画ダイアログが表示される
2. FONTSに'heading'がない
3. Session.statusが存在しない
4. RecordViewインスタンスが破棄される
5. プロジェクト名が日時になる
6. Projectsタブでプロジェクトが閉じられない

## テスト結果

✅ 録画中にRecordタブをクリック → 録画画面に戻る
✅ 録画中にSelect/Exportタブがグレーアウト
✅ 録画未実施プロジェクトでSelect/Exportタブがグレーアウト
✅ プロジェクト名が表示される
✅ 録画中に別プロジェクトを開いてRecordタブで戻れる
✅ Projectsタブでプロジェクトが閉じられる

## コミット

- ece6a41 ✨ feat(recording-state): add global recording state management and UI improvements
- 40b78f6 🐛 fix(theme): add missing 'heading' font to FONTS
- 3f0fc3c 🐛 fix(recording-state): preserve RecordView instance during recording
- bcda4e8 🐛 fix(app): use has_recording property instead of status attribute
- b69d0d5 🐛 fix(app): clear current_project when switching to Projects tab
- a1330af 🐛 fix(app): use display_name property for project name display
- 7c657c9 🧹 cleanup: remove research and test files

## 成果

- 録画中の操作が直感的になった
- タブの状態が明確になった
- プロジェクト管理が改善された
- リポジトリがクリーンになった

## 完了日

2025-10-31
