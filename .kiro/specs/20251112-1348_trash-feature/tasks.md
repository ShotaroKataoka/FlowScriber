# Tasks: ゴミ箱機能の実装

**Related SPECs**: trash-feature

## Implementation Checklist

### Phase 1: バックエンド（Rust）

#### 1. データモデルの追加
- [x] `TrashMetadata` structを定義（`src-tauri/src/models/project.rs`）
- [x] `TrashedProject` structを定義（`src-tauri/src/models/project.rs`）
- [x] `extract_trashed_project_info`関数を実装

#### 2. ゴミ箱コマンドの実装
- [x] `move_to_trash`コマンドを実装（`src-tauri/src/commands/projects.rs`）
  - [x] `.trash/`ディレクトリの作成
  - [x] プロジェクトの移動
  - [x] `.trash_metadata.json`の作成
- [x] `restore_from_trash`コマンドを実装
  - [x] プロジェクトの復元
  - [x] `.trash_metadata.json`の削除
- [x] `delete_permanently`コマンドを実装
  - [x] プロジェクトの完全削除
- [x] `list_trash`コマンドを実装
  - [x] ゴミ箱内のプロジェクト一覧取得
  - [x] 削除日時でソート
- [x] `empty_trash`コマンドを実装
  - [x] `.trash/`内の全プロジェクトを削除

#### 3. 既存コマンドの変更
- [x] `delete_project`を`move_to_trash`を呼ぶように変更
- [x] `list_projects`で`.trash/`ディレクトリを除外

#### 4. main.rsへの登録
- [x] 新しいコマンドを`tauri::Builder`に登録

---

### Phase 2: フロントエンド（React/TypeScript）

#### 1. 型定義の追加
- [x] `TrashedProject`型を定義（`src/types/project.ts`）
- [x] `TrashMetadata`型を定義（`src/types/project.ts`）

#### 2. SearchProjectsModal の拡張
- [x] タブのstate管理を追加
  - [x] `activeTab: 'all' | 'trash'`
  - [x] `trashedProjects: TrashedProject[]`
  - [x] `trashCount: number`
- [x] タブUIの実装
  - [x] All Projectsタブ
  - [x] Trashタブ（バッジ付き）
- [x] Trashタブの読み込み処理
  - [x] `loadTrash`関数の実装
  - [x] タブ切り替え時の読み込み
- [x] 削除処理の変更
  - [x] Undo機能の実装（5秒間）
  - [x] 楽観的更新
  - [x] `move_to_trash`コマンドの呼び出し
- [x] 復元処理の実装
  - [x] `handleRestore`関数
  - [x] `restore_from_trash`コマンドの呼び出し
- [x] 完全削除処理の実装
  - [x] `handleDeletePermanently`関数
  - [x] 確認ダイアログ
  - [x] `delete_permanently`コマンドの呼び出し
- [x] Empty Trash処理の実装
  - [x] `handleEmptyTrash`関数
  - [x] 確認ダイアログ
  - [x] `empty_trash`コマンドの呼び出し
- [x] Trashタブのコンテンツ実装
  - [x] プロジェクト一覧（グリッドレイアウト）
  - [x] Empty Trashボタン（ヘッダー）
  - [x] フッター（"N items in trash"）
- [x] 既存のUndo関連コードの削除
  - [x] `deletedProjects` stateの削除（再利用）
  - [x] `showUndo` stateの削除（再利用）
  - [x] `undoProjectId` stateの削除（再利用）
  - [x] 古い`handleDelete`ロジックの削除

#### 3. EmptyState の拡張
- [x] ゴミ箱アイコンの追加
  - [x] ヘッダーに配置
  - [x] バッジ（件数表示）
  - [ ] クリックでSearchModalのTrashタブを開く（現在はプロジェクト一覧を開くのみ）
- [x] 削除処理の変更
  - [x] Undo機能の実装（5秒間）
  - [x] 楽観的更新
  - [x] `move_to_trash`コマンドの呼び出し
- [x] 2回クリック確認の削除
  - [x] `deleteConfirm` stateの削除
  - [x] 古い`handleDelete`ロジックの削除
- [ ] SearchModalを開く処理
  - [ ] `openSearchModal`関数の実装
  - [ ] 初期タブの指定

#### 4. ProjectCard の拡張
- [ ] Propsの拡張
  - [ ] `isTrash?: boolean`
  - [ ] `onRestore?: () => void`
  - [ ] `onDeletePermanently?: () => void`
- [ ] Trash対応のUI実装
  - [ ] 通常の削除ボタン（Trashでない場合のみ）
  - [ ] Restoreボタン（Trashの場合）
  - [ ] Delete Foreverボタン（Trashの場合）
  - [ ] クリック無効化（Trashの場合）
  - [ ] オーバーレイ非表示（Trashの場合）

#### 5. 共通コンポーネントの実装
- [ ] `ConfirmDialog`コンポーネント
  - [ ] タイトル、メッセージ、ボタン
  - [ ] `danger`スタイル対応
- [ ] `UndoToast`コンポーネント
  - [ ] メッセージ表示
  - [ ] Undoボタン
  - [ ] 閉じるボタン
  - [ ] アニメーション

#### 6. アニメーションの実装
- [ ] 削除時のフェードアウト
- [ ] 復元時のフェードイン
- [ ] タブ切り替えアニメーション

---

### Phase 3: 統合とテスト

#### 1. 動作確認
- [ ] プロジェクトを削除→ゴミ箱に移動
- [ ] Undoで復元（5秒以内）
- [ ] Trashタブでゴミ箱一覧表示
- [ ] ゴミ箱から復元
- [ ] 完全削除（確認ダイアログ）
- [ ] Empty Trash（確認ダイアログ）
- [ ] EmptyStateのゴミ箱アイコンからTrashタブを開く
- [ ] アプリ再起動後もゴミ箱の状態が保持される

#### 2. エラーハンドリングの確認
- [ ] ゴミ箱への移動失敗
- [ ] 復元失敗（同名プロジェクト存在）
- [ ] 完全削除失敗
- [ ] Empty Trash失敗

#### 3. パフォーマンスの確認
- [ ] 大量のプロジェクトを削除
- [ ] ゴミ箱の読み込み速度
- [ ] サムネイルの遅延ロード

#### 4. UI/UXの確認
- [ ] アニメーションの滑らかさ
- [ ] トーストの表示タイミング
- [ ] 確認ダイアログの文言
- [ ] ゴミ箱アイコンのバッジ表示

---

### Phase 4: クリーンアップ

#### 1. 不要なコードの削除
- [ ] SearchProjectsModalの古いUndo実装
- [ ] EmptyStateの2回クリック確認実装

#### 2. コードレビュー
- [ ] Rustコードのレビュー
- [ ] TypeScriptコードのレビュー
- [ ] エラーハンドリングの確認

#### 3. ドキュメント更新
- [ ] glossary.mdの更新（ゴミ箱機能の追加）
- [ ] READMEの更新（必要に応じて）

---

## Implementation Order

推奨実装順序：

1. **バックエンド基盤**
   - データモデル定義
   - `move_to_trash`、`restore_from_trash`の実装
   - `list_projects`の変更

2. **基本的な削除フロー**
   - SearchProjectsModalの削除処理変更
   - EmptyStateの削除処理変更
   - Undo機能の実装

3. **Trashタブ**
   - タブUIの実装
   - `list_trash`の実装
   - Trashタブのコンテンツ

4. **復元と完全削除**
   - 復元機能
   - 完全削除機能
   - Empty Trash機能

5. **UI/UX改善**
   - アニメーション
   - 確認ダイアログ
   - エラーハンドリング

6. **クリーンアップ**
   - 不要なコード削除
   - テスト
   - ドキュメント更新

---

## Notes

- 実装中に気づいたこと、問題、解決策を記録する
- 各タスク完了時にチェックを入れる
- 必要に応じてタスクを追加・変更する

---

**Created**: 2025-11-12
