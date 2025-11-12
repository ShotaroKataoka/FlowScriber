# Requirements: ゴミ箱機能の実装

**Related SPECs**: trash-feature

## Background & Context

### User Problems

現在のプロジェクト削除機能には以下の問題がある：

1. **SearchProjectsModalの削除バグ**
   - Undo方式を実装しているが、実際には削除が実行されない
   - `setTimeout`内の条件判定が常にfalseになるバグ

2. **一貫性の欠如**
   - EmptyState: 2回クリック確認方式
   - SearchProjectsModal: Undo方式（バグあり）
   - 同じアプリ内で削除の挙動が異なり、ユーザーが混乱

3. **誤削除のリスク**
   - 録画データは貴重（再録画は大変）
   - 一度削除すると復元不可能
   - 安全機構が不十分

4. **大量削除の非効率性**
   - プロジェクト一覧で大量に整理したい場合
   - 2回クリック確認は効率が悪い

### Related Issues

- プロジェクト削除後、総数が更新されない
- Recent Projectsに削除済みプロジェクトが表示される
- 削除の実装が2箇所で異なる

## Objectives

世界基準のゴミ箱機能を実装し、以下を実現する：

1. **安全性**: 誤削除を防ぎ、いつでも復元可能にする
2. **一貫性**: 2箇所の削除を統一した挙動にする
3. **効率性**: 大量削除を高速に行えるようにする
4. **世界基準**: Notion、Google Drive、macOSと同等のUXを提供

## Scope

### In Scope

**Phase 1: 基本機能（今回実装）**

1. **バックエンド（Rust）**
   - `.trash/`ディレクトリの作成
   - ゴミ箱関連コマンドの実装
     - `move_to_trash`: プロジェクトをゴミ箱へ移動
     - `restore_from_trash`: ゴミ箱から復元
     - `delete_permanently`: 完全削除
     - `list_trash`: ゴミ箱内のプロジェクト一覧
     - `empty_trash`: ゴミ箱を空にする
   - `TrashMetadata`の実装（`.trash_metadata.json`）
   - 既存の`delete_project`を`move_to_trash`に変更

2. **SearchProjectsModal**
   - タブの追加: [All Projects] [Trash (N)]
   - All Projectsタブ
     - 削除ボタン→即座にゴミ箱へ移動
     - フェードアウトアニメーション
     - トースト: "Moved to trash" + Undo（5秒）
   - Trashタブ
     - ゴミ箱内のプロジェクト一覧表示
     - 各カードに「Restore」ボタン
     - ヘッダーに「Empty Trash」ボタン
   - 2回クリック確認の削除
   - Undo関連の既存コードの削除

3. **EmptyState**
   - 削除ボタン→即座にゴミ箱へ移動
   - フェードアウトアニメーション
   - トースト: "Moved to trash" + Undo（5秒）
   - ヘッダーにゴミ箱アイコン（バッジ付き）
   - ゴミ箱アイコンクリック→SearchProjectsModalのTrashタブを開く
   - 2回クリック確認の削除

4. **共通機能**
   - Undo機能（5秒間）
   - 復元機能
   - 完全削除（確認ダイアログ）
   - Empty Trash（確認ダイアログ）

### Out of Scope

**Phase 2: 高度な機能（将来実装）**

- 自動削除（30日後）
- ストレージ管理画面
- ゴミ箱のサイズ表示
- 自動削除の日数設定

**Phase 3: 最適化（将来実装）**

- キーボードショートカット（Delete/Backspace）
- 複数選択→一括削除
- ゴミ箱内の検索機能

## Detailed Requirements

### 1. ファイルシステム構造

```
~/Movies/FlowScriber/
├── session_20251112_120000/          # アクティブなプロジェクト
├── session_20251111_150000/
└── .trash/                            # ゴミ箱ディレクトリ
    ├── session_20251110_100000/       # 削除されたプロジェクト
    │   ├── recording.mp4
    │   └── flowscriber/
    │       ├── clicks.json
    │       ├── edits.json
    │       ├── thumbnails/
    │       └── .trash_metadata.json   # ゴミ箱メタデータ
    └── session_20251109_080000/
        └── flowscriber/
            └── .trash_metadata.json
```

**理由**: 
- `.trash/`を隠しディレクトリにすることで、通常のプロジェクト一覧から除外しやすい
- プロジェクトの構造をそのまま保持することで、復元が容易

### 2. TrashMetadata

```json
{
  "deletedAt": "2025-11-12T13:30:00Z",
  "deletedFrom": "search_modal",
  "originalPath": "session_20251110_100000"
}
```

**フィールド**:
- `deletedAt`: 削除日時（ISO 8601形式）
- `deletedFrom`: 削除元（"search_modal" or "empty_state"）
- `originalPath`: 元のパス（復元時に使用）

**理由**:
- 削除日時を記録することで、将来の自動削除機能に対応
- 削除元を記録することで、分析や改善に活用

### 3. 削除フロー

#### 通常の削除（ゴミ箱へ移動）

```
ユーザーが削除ボタンをクリック
  ↓
即座にUIから削除（フェードアウトアニメーション）
  ↓
バックエンドでmove_to_trashを実行
  ↓
トースト表示: "Moved to trash" + Undoボタン（5秒間）
  ↓
[Undoクリック] → restore_from_trashを実行 → 元の場所に復元
[タイムアウト] → ゴミ箱に確定
```

**理由**:
- 楽観的更新でUIの応答性を向上
- Undoで誤操作をカバー
- 確認ダイアログ不要（復元可能だから）

#### 完全削除（ゴミ箱から削除）

```
ユーザーがDelete Foreverボタンをクリック
  ↓
確認ダイアログ表示: "Delete permanently? This cannot be undone."
  ↓
[OK] → delete_permanentlyを実行 → ファイルシステムから削除
[Cancel] → 何もしない
  ↓
トースト表示: "Deleted permanently"
```

**理由**:
- 完全削除は復元不可能なので、確認ダイアログが必須
- ユーザーに重大な操作であることを認識させる

#### Empty Trash（全削除）

```
ユーザーがEmpty Trashボタンをクリック
  ↓
確認ダイアログ表示: "Empty trash? All items will be permanently deleted."
  ↓
[OK] → empty_trashを実行 → .trash/内の全プロジェクトを削除
[Cancel] → 何もしない
  ↓
トースト表示: "Trash emptied"
```

**理由**:
- 大量のプロジェクトを一度に削除する重大な操作
- 確認ダイアログで誤操作を防ぐ

### 4. UI/UX要件

#### SearchProjectsModal

**タブ構造**:
- All Projectsタブ: 既存の機能
- Trashタブ: ゴミ箱内のプロジェクト一覧

**All Projectsタブ**:
- 削除ボタン: ゴミ箱アイコン
- クリック→即座にゴミ箱へ移動
- フェードアウトアニメーション（300ms）
- トースト: "Moved to trash" + Undoボタン（5秒間）

**Trashタブ**:
- プロジェクト一覧（グリッドレイアウト）
- 各カードに「Restore」ボタン
- カードクリック→何もしない（開けない）
- ヘッダーに「Empty Trash」ボタン
- フッター: "N items in trash"

**Trashタブのカード**:
- 通常のProjectCardを再利用
- `isTrash={true}`プロップで動作を変更
- Restoreボタン: 緑色、復元アイコン
- Delete Foreverボタン: 赤色、完全削除アイコン

#### EmptyState

**削除ボタン**:
- ゴミ箱アイコン
- クリック→即座にゴミ箱へ移動
- フェードアウトアニメーション（300ms）
- トースト: "Moved to trash" + Undoボタン（5秒間）

**ゴミ箱アイコン**:
- ヘッダー右上に配置
- バッジ付き（ゴミ箱内の件数表示）
- クリック→SearchProjectsModalのTrashタブを開く

### 5. エラーハンドリング

#### ゴミ箱への移動失敗
- **原因**: ディスク容量不足、権限エラー
- **対応**: エラートースト表示、プロジェクトは元の場所に残る
- **メッセージ**: "Failed to move to trash: [error message]"

#### 復元失敗
- **原因**: 同名のプロジェクトが既に存在
- **対応**: 確認ダイアログ「A project with this name already exists. Replace?」
- **選択肢**: Replace / Keep Both / Cancel

#### 完全削除失敗
- **原因**: ファイルが使用中
- **対応**: エラートースト「Cannot delete: file in use」

### 6. パフォーマンス要件

- ファイル移動は非同期処理
- UIは即座に更新（楽観的更新）
- ゴミ箱一覧の読み込みは遅延読み込み（Trashタブを開いたときのみ）
- サムネイルの遅延ロード

### 7. 既存機能への影響

#### list_projects
- `.trash/`ディレクトリを除外
- アクティブなプロジェクトのみ返す

#### セッション管理
- 影響なし（録画開始・停止は既存のまま）

#### エクスポート
- 影響なし（ゴミ箱内のプロジェクトはエクスポート不可）

---
**Created**: 2025-11-12
