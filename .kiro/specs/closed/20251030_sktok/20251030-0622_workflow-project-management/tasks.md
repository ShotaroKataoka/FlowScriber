# Tasks: ワークフロー方式 + プロジェクト管理実装

## Phase 1: データモデル拡張

- [x] Projectモデル拡張
  - [x] nameフィールド追加
  - [x] has_recording プロパティ
  - [x] screenshot_count プロパティ
  - [x] duration_str プロパティ
- [x] SessionManager拡張
  - [x] get_all_sessions()実装
  - [x] update_project_name()実装
  - [x] delete_session()実装
  - [x] プロジェクト名をsession.jsonに保存

## Phase 2: WorkflowBar実装

- [x] Workflow Enum定義
- [x] WorkflowBar実装
  - [x] SegmentedButton配置
  - [x] ワークフロー切り替えイベント
- [x] App統合
  - [x] WorkflowBar配置
  - [x] show_workflow()メソッド
  - [x] ワークフロー状態管理

## Phase 3: ProjectsView実装

- [x] ProjectsView実装
  - [x] 新規作成ボタン
  - [x] プロジェクト一覧表示
  - [x] グリッドレイアウト
- [x] ProjectCard実装
  - [x] サムネイル表示
  - [x] プロジェクト名
  - [x] メタデータ表示
  - [x] クリックイベント
  - [x] ホバーエフェクト
- [x] プロジェクト読み込み
  - [x] SessionManagerから取得
  - [x] ソート（作成日時降順）

## Phase 4: 既存画面の改修

- [x] RecordView改修
  - [x] on_recording_completeコールバック追加
  - [x] 録画完了後、Selectワークフローに遷移
- [x] SelectView作成
  - [x] EditViewをコピー
  - [x] アクションバー削除
- [x] App改修
  - [x] ワークフロー方式に統一

## Phase 5: ExportView実装

- [x] ExportView実装
  - [x] 左右分割レイアウト
  - [x] 選択スクリーンショットプレビュー
  - [x] 生成ボタン
- [x] PowerPoint生成
  - [x] PPTGenerator呼び出し
  - [x] 完了ダイアログ
  - [x] ファイルを開くボタン

## Phase 6: 画面遷移統合

- [x] ワークフロー遷移実装
  - [x] Projects → Record (新規作成)
  - [x] Projects → Select (既存を開く)
  - [x] Record → Select (録画完了)
  - [x] Select → Export
- [x] 新規録画確認ダイアログ
  - [x] プロジェクト編集中のRecord切り替え確認
  - [x] モーダルダイアログ
  - [x] キャンセル時にワークフローバー戻す

## Phase 7: プロジェクト管理機能

- [x] プロジェクト名編集
  - [x] 鉛筆アイコンボタン
  - [x] リネームダイアログ
  - [x] 保存処理
- [x] サムネイル生成
  - [x] 最初のスクリーンショットを使用

## Phase 8: 統合テスト

- [x] 新規プロジェクト作成フロー
- [x] 既存プロジェクト編集フロー
- [x] ワークフロー切り替え
- [x] プロジェクト名変更
- [x] PowerPoint生成
