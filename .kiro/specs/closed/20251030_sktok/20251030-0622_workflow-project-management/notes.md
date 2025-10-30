# Notes: ワークフロー方式 + プロジェクト管理開発ログ

## 2025-10-30 06:22 - SPEC作成

### 背景
DaVinci Resolveのように、作業フローごとに画面を分けて、タブで切り替えられるようにしたい。
また、プロジェクト管理機能を追加し、過去のプロジェクトを再編集できるようにする。

### 要件
- ワークフロー：Projects, Record, Select, Export
- プロジェクト管理：一覧表示、新規作成、既存を開く、削除
- セッション = プロジェクト

### 設計方針
- WorkflowBarで画面切り替え
- Appクラスでワークフロー管理
- SessionManagerを拡張してプロジェクト管理
- 既存のコア機能は変更しない

### 将来の拡張
- 音声文字起こし機能
- その他のワークフロー追加


## 2025-10-30 06:48 - 実装完了

### 実装内容
- Workflow Enum定義（Projects, Record, Select, Export）
- WorkflowBar実装（SegmentedButton）
- ProjectsView実装（プロジェクト一覧、新規作成）
- ProjectCard実装（サムネイル、メタデータ、リネーム機能）
- SelectView作成（EditViewから分離）
- ExportView実装（PowerPoint生成専用画面）
- App改修（ワークフロー方式に統一）

### データモデル拡張
- Session.name追加（プロジェクト名）
- Session.has_recording, screenshot_count, duration_str プロパティ追加
- SessionManager.get_all_sessions(), update_project_name(), delete_session()追加

### ユーザーフィードバック対応
1. 新規録画確認ダイアログ
   - プロジェクト編集中にRecordボタンを押すと確認ダイアログ表示
   - モーダルダイアログで強制力を持たせる
   - キャンセル時はワークフローバーを元に戻す

2. プロジェクト名リネーム
   - 鉛筆アイコンボタン追加
   - モーダルダイアログで編集
   - エンターキーで確定

### 動作確認
- ✅ プロジェクト一覧表示
- ✅ 新規プロジェクト作成
- ✅ 既存プロジェクトを開く
- ✅ ワークフロー切り替え
- ✅ 新規録画確認ダイアログ
- ✅ プロジェクト名変更
- ✅ PowerPoint生成
