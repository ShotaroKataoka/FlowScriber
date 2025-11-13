# Tasks: ゴミ箱機能の実装

**Related SPECs**: trash-feature

## Implementation Status: ✅ COMPLETED

### Phase 1: バックエンド（Rust） - ✅ 完了

#### 1. データモデルの追加
- [x] `TrashMetadata` structを定義
- [x] `TrashedProject` structを定義
- [x] `extract_trashed_project_info`関数を実装

#### 2. ゴミ箱コマンドの実装
- [x] `move_to_trash`コマンドを実装
  - [x] `trash/`ディレクトリの作成（`.trash`から変更）
  - [x] プロジェクトの移動
  - [x] `.trash_metadata.json`の作成
- [x] `restore_from_trash`コマンドを実装
- [x] `delete_permanently`コマンドを実装
- [x] `list_trash`コマンドを実装
- [x] `empty_trash`コマンドを実装

#### 3. 既存コマンドの変更
- [x] `delete_project`を`move_to_trash`を呼ぶように変更
- [x] `list_projects`で`trash/`ディレクトリを除外

#### 4. lib.rsへの登録
- [x] 新しいコマンドを`tauri::Builder`に登録

---

### Phase 2: フロントエンド（React/TypeScript） - ✅ 完了

#### 1. 型定義の追加
- [x] `TrashedProject`型を定義
- [x] `TrashMetadata`型を定義

#### 2. SearchProjectsModal の拡張
- [x] タブのstate管理を追加
- [x] タブUIの実装（All Projects / Trash）
- [x] Trashタブの読み込み処理
- [x] 削除処理の変更（即座に`move_to_trash`実行、Undo機能）
- [x] 復元処理の実装
- [x] 完全削除処理の実装（確認ダイアログ）
- [x] Empty Trash処理の実装（確認ダイアログ）
- [x] Trashタブのコンテンツ実装
  - [x] プロジェクト一覧（グリッドレイアウト）
  - [x] RestoreとDeleteボタン（各カード下に配置）
  - [x] Empty Trashボタン（ヘッダー）

#### 3. EmptyState の拡張
- [x] 削除処理の変更（即座に`move_to_trash`実行、Undo機能）
- [x] ゴミ箱アイコンを削除（不要と判断）

#### 4. 共通コンポーネントの実装
- [x] `ConfirmDialog`コンポーネント実装

---

### Phase 3: 統合とテスト - ✅ 基本動作確認済み

#### 1. 動作確認
- [x] プロジェクトを削除→ゴミ箱に移動
- [x] Undoで復元（5秒以内）
- [x] Trashタブでゴミ箱一覧表示
- [x] ゴミ箱から復元
- [x] 完全削除（確認ダイアログ）
- [x] Empty Trash（確認ダイアログ）
- [x] アプリ再起動後もゴミ箱の状態が保持される

---

## 実装の設計変更

### 1. ディレクトリ名の変更
- `.trash` → `trash`（Tauriの隠しディレクトリ制限を回避）

### 2. Undo機構の改善
- 当初: 5秒後に`move_to_trash`実行
- 変更後: 即座に`move_to_trash`実行、Undo時に`restore_from_trash`実行

### 3. ProjectCardの設計
- 当初: `isTrash`, `onRestore`, `onDeletePermanently` propsを追加
- 変更後: SearchProjectsModal内で直接RestoreとDeleteボタンをレンダリング
- 理由: よりシンプルで、Trash専用のUIを実現

### 4. 確認ダイアログ
- カスタム`ConfirmDialog`コンポーネントを実装
- `window.confirm`の代わりに使用

### 5. EmptyStateのゴミ箱アイコン
- 当初: ヘッダーにゴミ箱アイコンとバッジを配置
- 変更後: 削除（不要と判断）
- 理由: SearchProjectsModal（Cmd+K）からのアクセスで十分

---

## 未実装項目（将来の拡張）

以下は現時点では実装しない：

- アニメーション（削除/復元時のフェード）
- 自動削除（30日後など）
- ストレージ管理
- キーボードショートカット
- 複数選択

---

**Created**: 2025-11-12
**Completed**: 2025-11-12
