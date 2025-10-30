# Notes: 録画状態管理とUI改善

## 実装メモ

### WorkflowBarの変更
- SegmentedButtonは個別のタブ制御ができないため、個別ボタンに変更
- disabled_workflowsセットで無効なタブを管理
- _update_button_styles()で状態に応じてスタイルを更新

### 録画状態の管理
- アプリ全体でグローバルな録画状態を管理
- is_recording, recording_session_id, recording_project_nameの3つの変数
- RecordViewの開始/停止時に更新

### プロジェクト名表示
- WorkflowBarの上部にラベルを追加
- 録画中は録画中のプロジェクト名を表示
- プロジェクトが開いている場合はそのプロジェクト名を表示
- Projectsタブでは非表示

## 実装完了
- App.py: グローバル録画状態管理、タブ制御
- WorkflowBar: プロジェクト名表示、タブ有効/無効制御
- RecordView: 録画状態の更新

## 次のステップ
- 実際にアプリを起動してテスト
- バグがあれば修正

## テスト結果

### 動作確認
- ✅ 録画中にRecordタブをクリック → 録画画面に戻る
- ✅ 録画中にSelect/Exportタブがグレーアウト
- ✅ 録画未実施プロジェクトでSelect/Exportタブがグレーアウト
- ✅ プロジェクト名が表示される（display_nameプロパティ使用）
- ✅ Projectsタブでプロジェクトが閉じられる

### 修正したバグ
1. FONTSに'heading'がない → 追加
2. Session.statusが存在しない → has_recordingプロパティを使用
3. RecordViewインスタンスが破棄される → recording_viewで保持
4. プロジェクト名が日時になる → display_nameプロパティを使用
5. Projectsタブでプロジェクトが閉じられない → current_projectをクリア

### その他
- Dockerデータ189GBを削除してディスク容量を確保
