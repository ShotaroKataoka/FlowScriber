# Design: プロジェクト名入力機能

## NewProjectDialog

### クラス設計
```python
class NewProjectDialog(ctk.CTkToplevel):
    def __init__(self, parent, on_confirm_callback):
        self.on_confirm_callback = on_confirm_callback
        self.default_name = datetime.now().strftime('%Y%m%d-%H%M%S')
```

### UI構成
```python
# タイトル
title = ctk.CTkLabel(text="New Project")

# ラベル
label = ctk.CTkLabel(text="Project Name:")

# 入力フィールド
entry = ctk.CTkEntry(width=350, height=40)
entry.insert(0, self.default_name)
entry.select_range(0, 'end')  # 全選択
entry.focus()  # フォーカス

# Enterキーで録画開始
entry.bind("<Return>", lambda e: self.on_start())

# ボタン
cancel_button = ctk.CTkButton(
    text="Cancel",
    command=self.destroy
)

start_button = ctk.CTkButton(
    text="Start Recording",
    command=self.on_start
)
```

### on_start()
```python
def on_start(self):
    """録画開始"""
    project_name = self.entry.get().strip()
    
    # 空文字チェック
    if not project_name:
        project_name = self.default_name
    
    # 特殊文字置換
    project_name = self.sanitize_name(project_name)
    
    # コールバック呼び出し
    self.on_confirm_callback(project_name)
    self.destroy()
```

### sanitize_name()
```python
def sanitize_name(self, name):
    """ファイル名として使えない文字を置換"""
    invalid_chars = ['/', '\\', ':', '*', '?', '"', '<', '>', '|']
    for char in invalid_chars:
        name = name.replace(char, '-')
    return name
```

## ProjectsView改修

### on_new_project()
```python
def on_new_project(self):
    """新規プロジェクト作成"""
    NewProjectDialog(
        self,
        on_confirm_callback=self.start_recording
    )

def start_recording(self, project_name):
    """録画開始"""
    # プロジェクト名を渡して録画開始
    self.on_new_project_callback(project_name)
```

## App改修

### on_new_project()
```python
def on_new_project(self, project_name=None):
    """新規プロジェクト作成"""
    # セッション作成
    session = self.session_manager.create_session()
    
    # プロジェクト名設定
    if project_name:
        session.name = project_name
        self.session_manager.save_session(session)
    
    self.current_project = session
    self.show_workflow(Workflow.RECORD)
```

## データフロー

```
1. New Projectボタンクリック
2. NewProjectDialog表示
3. デフォルト値が全選択状態で表示
4. ユーザーがプロジェクト名を入力
5. Start Recordingボタンクリック（またはEnter）
6. on_confirm_callback呼び出し
7. App.on_new_project(project_name)
8. Session作成、プロジェクト名設定
9. 録画画面に遷移
```

## エラーハンドリング

### 空文字
- デフォルト値を使用

### 特殊文字
- 自動置換（`-`に変換）
