# Report: ゴミ箱機能の実装

**SPEC**: 20251112-1348_trash-feature  
**Created**: 2025-11-12  
**Completed**: 2025-11-12  
**Status**: ✅ Completed

---

## 概要

プロジェクト削除機能を改善し、誤削除を防ぐゴミ箱機能を実装した。

---

## 実装内容

### バックエンド（Rust）

**新規コマンド**:
- `move_to_trash`: プロジェクトを`trash/`ディレクトリに移動
- `restore_from_trash`: ゴミ箱からプロジェクトを復元
- `delete_permanently`: プロジェクトを完全削除
- `list_trash`: ゴミ箱内のプロジェクト一覧を取得
- `empty_trash`: ゴミ箱を空にする

**データモデル**:
- `TrashMetadata`: 削除日時と元のパスを記録
- `TrashedProject`: ゴミ箱内のプロジェクト情報

**既存コマンドの変更**:
- `delete_project`: `move_to_trash`を呼ぶように変更
- `list_projects`: `trash/`ディレクトリを除外

### フロントエンド（TypeScript）

**SearchProjectsModal**:
- Trashタブを追加（All Projects / Trash）
- ゴミ箱一覧表示（グリッドレイアウト）
- 各プロジェクトにRestoreとDeleteボタン
- Empty Trashボタン（ヘッダー）
- カスタムConfirmDialogコンポーネント

**削除フロー**:
1. 削除ボタンをクリック
2. 即座に`move_to_trash`実行
3. 5秒間Undoトーストを表示
4. Undoクリックで`restore_from_trash`実行

**EmptyState**:
- 削除処理を`move_to_trash`に変更
- Undo機能を実装

---

## 設計の特徴

### 1. 2段階の保護
- **第1段階**: 5秒間のUndo機能
- **第2段階**: ゴミ箱からの復元

### 2. シンプルなUI
- 確認ダイアログは完全削除のみ
- 通常の削除は確認不要（Undoで対応）
- SearchProjectsModal内で完結

### 3. 即座の反映
- 削除は即座に実行（5秒待たない）
- Undoで復元する設計
- UIの応答性が向上

### 4. 技術的な工夫
- `trash/`ディレクトリ使用（`.trash`はTauriの制限で403エラー）
- メタデータで削除日時と元のパスを記録
- カスタムConfirmDialogでアプリ内完結

---

## 設計変更

### 当初の計画からの変更

1. **ディレクトリ名**: `.trash` → `trash`
   - 理由: Tauriの隠しディレクトリ制限を回避

2. **Undo機構**: 5秒後に削除 → 即座に削除 + Undo時に復元
   - 理由: UIの応答性向上

3. **ProjectCardの設計**: props拡張 → SearchProjectsModal内で直接ボタン配置
   - 理由: よりシンプルで、Trash専用のUIを実現

4. **EmptyStateのゴミ箱アイコン**: 実装 → 削除
   - 理由: SearchProjectsModalからのアクセスで十分

---

## 成果

### 実装された機能
- ✅ プロジェクトの論理削除（ゴミ箱）
- ✅ 5秒間のUndo機能
- ✅ ゴミ箱からの復元
- ✅ 完全削除（確認ダイアログ）
- ✅ ゴミ箱を空にする（確認ダイアログ）
- ✅ SearchProjectsModalのTrashタブ

### ユーザー体験の向上
- 誤削除のリスクが大幅に減少
- 削除操作が安心して行える
- シンプルで直感的なUI

---

## 未実装項目（将来の拡張候補）

以下は現時点では実装しない：

- アニメーション（削除/復元時のフェード）
- 自動削除（30日後など）
- ストレージ管理
- キーボードショートカット
- 複数選択

これらは必要に応じて将来のSPECで実装する。

---

## 学び

### 技術的な発見

1. **Tauriの隠しディレクトリ制限**
   - `.`で始まるディレクトリは403エラー
   - `trash/`に変更することで解決

2. **Undo機構の設計**
   - 即座に実行 + Undo時に復元の方が応答性が良い
   - エラーハンドリングでUIを元に戻す

3. **カスタムダイアログの重要性**
   - `window.confirm`はTauriでシステムダイアログにリダイレクト
   - カスタムダイアログでアプリ内完結

### 設計の教訓

1. **シンプルさの追求**
   - 当初の計画より実装をシンプルに
   - ProjectCardのprops拡張ではなく、直接ボタン配置

2. **段階的な実装**
   - まず動作させることを優先
   - 必要に応じて改善

3. **ユーザーフィードバックの重要性**
   - EmptyStateのゴミ箱アイコンは不要と判断
   - 実装後の見直しで削除

---

## 関連コミット

- `3e41281` - 🧹 cleanup(trash-feature): remove legacy Python implementation
- その他のゴミ箱機能実装コミット

---

**Closed**: 2025-11-12
