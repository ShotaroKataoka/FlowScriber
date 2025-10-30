# Design: プロジェクト削除機能

## DeleteConfirmDialog

### クラス設計
```python
class DeleteConfirmDialog(ctk.CTkToplevel):
    def __init__(self, parent, project_id, on_confirm_callback):
        self.project_id = project_id
        self.on_confirm_callback = on_confirm_callback
```

### UI構成
```python
# タイトル
title = ctk.CTkLabel(text="Delete Project")

# 説明文
message = ctk.CTkLabel(
    text="Are you sure you want to delete\nthis project?"
)

# プロジェクトID
project_label = ctk.CTkLabel(
    text=f"Project: {project_id}"
)

# 削除対象
targets = ctk.CTkLabel(
    text="This will delete:\n- Session data\n- Output files"
)

# 警告
warning = ctk.CTkLabel(
    text="This action cannot be undone.",
    text_color='#dc3545'
)

# ボタン
cancel_button = ctk.CTkButton(
    text="Cancel",
    command=self.destroy
)

delete_button = ctk.CTkButton(
    text="Delete",
    fg_color='#dc3545',
    command=self.on_delete
)
```

### on_delete()
```python
def on_delete(self):
    """削除実行"""
    self.on_confirm_callback(self.project_id)
    self.destroy()
```

## ProjectCard改修

### 削除ボタン追加
```python
class ProjectCard(ctk.CTkFrame):
    def __init__(self, parent, project, on_click, on_delete):
        self.on_delete = on_delete
        
        # 削除ボタン
        self.delete_button = ctk.CTkButton(
            self,
            text="🗑️",
            width=30,
            height=30,
            fg_color='#dc3545',
            hover_color='#c82333',
            command=self.show_delete_confirm
        )
        # 初期状態では非表示
        
        # ホバーイベント
        self.bind("<Enter>", self.on_enter)
        self.bind("<Leave>", self.on_leave)
```

### ホバー処理
```python
def on_enter(self, event):
    """マウスホバー時"""
    self.delete_button.place(x=self.winfo_width()-40, y=10)

def on_leave(self, event):
    """マウスホバー解除時"""
    self.delete_button.place_forget()
```

### 削除確認表示
```python
def show_delete_confirm(self):
    """削除確認ダイアログ表示"""
    DeleteConfirmDialog(
        self,
        project_id=self.project.id,
        on_confirm_callback=self.on_delete
    )
```

## SessionManager拡張

### delete_project()
```python
def delete_project(self, project_id: str) -> bool:
    """プロジェクト削除"""
    import shutil
    
    # セッションデータ削除
    session_dir = os.path.join('data', 'sessions', project_id)
    if os.path.exists(session_dir):
        shutil.rmtree(session_dir)
    
    # 出力ファイル削除
    output_dir = os.path.join('output', project_id)
    if os.path.exists(output_dir):
        shutil.rmtree(output_dir)
    
    return True
```

## ProjectsView改修

### on_delete_project()
```python
def on_delete_project(self, project_id):
    """プロジェクト削除"""
    # SessionManagerで削除
    self.session_manager.delete_project(project_id)
    
    # プロジェクト一覧更新
    self.refresh_projects()
```

### refresh_projects()
```python
def refresh_projects(self):
    """プロジェクト一覧更新"""
    # 既存のProjectCardを削除
    for widget in self.projects_container.winfo_children():
        widget.destroy()
    
    # プロジェクト一覧を再読み込み
    self.projects = self.session_manager.list_projects()
    
    # ProjectCardを再作成
    for project in self.projects:
        card = ProjectCard(
            self.projects_container,
            project,
            on_click=lambda p=project: self.on_open_project(p),
            on_delete=self.on_delete_project
        )
        card.pack(fill='x', pady=10)
```

## データフロー

```
1. ユーザーがProjectCardにホバー
2. 🗑️ボタン表示
3. 🗑️ボタンクリック
4. DeleteConfirmDialog表示
5. Deleteボタンクリック
6. on_confirm_callback呼び出し
7. SessionManager.delete_project()
8. セッションデータ削除
9. 出力ファイル削除
10. ProjectsView.refresh_projects()
11. プロジェクト一覧更新
```

## エラーハンドリング

### ディレクトリ削除失敗
- 例外をキャッチ、エラーメッセージ表示
- ユーザーに通知

### 現在開いているプロジェクトの削除
- 将来的に対応（現在は削除可能）
