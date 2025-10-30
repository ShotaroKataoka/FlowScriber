# Report: プロジェクト削除機能完了

## 実施内容

### 問題点
プロジェクト一覧画面でプロジェクトを削除する手段がなかった。
不要なプロジェクトが溜まっていく。

### 解決策

#### 削除UI
- **ProjectCard上に×ボタン**: ホバー時に右上に表示
- **削除確認ダイアログ**: 誤削除防止
- **セッションデータと出力ファイル削除**: 完全削除

## 技術的な実装

### DeleteConfirmDialog
```python
class DeleteConfirmDialog(ctk.CTkToplevel):
    def __init__(self, parent, project_id, on_confirm_callback):
        # 削除確認ダイアログ
        # プロジェクトID、削除対象、警告文を表示
        # Cancel / Deleteボタン
```

### SessionManager拡張
```python
def delete_session(self, session_id: str) -> bool:
    """セッションを削除"""
    # セッションデータ削除
    session_dir = os.path.join(self.data_dir, session_id)
    if os.path.exists(session_dir):
        shutil.rmtree(session_dir)
    
    # 出力ファイル削除
    output_dir = os.path.join('output', session_id)
    if os.path.exists(output_dir):
        shutil.rmtree(output_dir)
```

### ProjectCard改修
```python
# 削除ボタン（ホバー時に表示）
self.delete_button = ctk.CTkButton(
    text="×",
    fg_color='#dc3545',
    command=self.show_delete_confirm
)

# ホバー状態管理
self.is_hovering = False

def on_enter(self, event):
    if not self.is_hovering:
        self.is_hovering = True
        self.delete_button.place(x=260, y=10)

def on_leave(self, event):
    # カード外に出たかチェック
    if not self.is_ancestor(widget):
        self.is_hovering = False
        self.delete_button.place_forget()
```

### ProjectsView改修
```python
def on_delete_project(self, project_id):
    """プロジェクト削除"""
    self.session_manager.delete_session(project_id)
    self.refresh_projects()

def refresh_projects(self):
    """プロジェクト一覧更新"""
    if self.content_frame:
        self.content_frame.pack_forget()
        self.content_frame.destroy()
    
    self.content_frame = ctk.CTkScrollableFrame(self, fg_color='transparent')
    self.content_frame.pack(fill='both', expand=True, padx=20, pady=(0, 20))
    self.load_projects(self.content_frame)
```

## バグ修正

### ホバー判定
- **問題**: サムネイル画像やラベルにホバー判定がない
- **解決**: すべての子ウィジェットにホバーイベントをバインド

### 削除ボタンが消える
- **問題**: 子ウィジェット間を移動するたびにon_enter/on_leaveが呼ばれる
- **解決**: is_hoveringフラグでホバー状態を管理、is_ancestor()でカード内判定

### 画面分割
- **問題**: 削除後、Projects画面が上下に分割される
- **原因**: refresh_projects()が重複、pack_forget()不足
- **解決**: 重複削除、pack_forget()追加

### ダイアログサイズ
- **問題**: ボタンが見切れる
- **解決**: 400x350 → 450x400に拡大

## ユーザー体験の向上

### Before
- プロジェクトを削除できない
- 不要なプロジェクトが溜まる

### After
- プロジェクトカードにホバー → ×ボタン表示
- ×ボタンクリック → 削除確認ダイアログ
- Deleteボタンクリック → プロジェクト削除
- プロジェクト一覧が即座に更新

## 成果物

### 変更ファイル
- `src/gui/delete_confirm_dialog.py`: 削除確認ダイアログ（新規）
- `src/storage/session_manager.py`: delete_session()拡張
- `src/gui/projects_view.py`: ProjectCard改修、on_delete_project(), refresh_projects()

## 結論

プロジェクト削除機能により、不要なプロジェクトを安全に削除できるようになった。
ホバー時に×ボタンが表示され、削除確認ダイアログで誤削除を防止。
セッションデータと出力ファイルを完全削除し、プロジェクト一覧が即座に更新される。
