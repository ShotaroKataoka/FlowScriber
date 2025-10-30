# Report: プロジェクト名入力機能完了

## 実施内容

### 問題点
New Projectをクリックすると即座に録画が開始される。
プロジェクト名は自動的に`YYYYMMDD-HHMMSS`形式で設定される。
ユーザーがプロジェクト名を事前に決めたい。

### 解決策

#### プロジェクト名入力ダイアログ
- **New Projectクリック時に表示**: プロジェクト名を入力
- **デフォルト値**: `YYYYMMDD-HHMMSS`（現在時刻）
- **全選択状態**: すぐに入力できる
- **Enterキーで録画開始**: 素早い操作

## 技術的な実装

### NewProjectDialog
```python
class NewProjectDialog(ctk.CTkToplevel):
    def __init__(self, parent, on_confirm_callback):
        self.default_name = datetime.now().strftime('%Y%m%d-%H%M%S')
        
        # 入力フィールド
        self.entry = ctk.CTkEntry(width=350, height=40)
        self.entry.insert(0, self.default_name)
        self.entry.select_range(0, 'end')  # 全選択
        self.entry.focus()  # フォーカス
        
        # Enterキーで録画開始
        self.entry.bind("<Return>", lambda e: self.on_start())
    
    def on_start(self):
        project_name = self.entry.get().strip()
        
        # 空文字チェック
        if not project_name:
            project_name = self.default_name
        
        # 特殊文字置換
        project_name = self.sanitize_name(project_name)
        
        self.on_confirm_callback(project_name)
        self.destroy()
    
    def sanitize_name(self, name):
        """ファイル名として使えない文字を置換"""
        invalid_chars = ['/', '\\', ':', '*', '?', '"', '<', '>', '|']
        for char in invalid_chars:
            name = name.replace(char, '-')
        return name
```

### ProjectsView改修
```python
def show_new_project_dialog(self):
    """新規プロジェクト作成ダイアログ表示"""
    from gui.new_project_dialog import NewProjectDialog
    NewProjectDialog(
        self,
        on_confirm_callback=self.on_new_project_callback
    )
```

### App改修
```python
def on_new_project(self, project_name=None):
    """新規プロジェクト作成"""
    # プロジェクト名を保存（RecordViewで使用）
    self.pending_project_name = project_name
    self.current_project = None
    self.show_workflow(Workflow.RECORD)

def on_confirm_new_recording(self, dialog, workflow):
    """新規録画確認"""
    dialog.destroy()
    # プロジェクト名入力ダイアログを表示
    from gui.new_project_dialog import NewProjectDialog
    NewProjectDialog(
        self,
        on_confirm_callback=lambda project_name: self.start_new_recording(workflow, project_name)
    )

def start_new_recording(self, workflow, project_name):
    """新規録画開始"""
    self.pending_project_name = project_name
    self.current_project = None
    self.show_workflow(workflow)
```

### RecordView改修
```python
def __init__(self, parent, on_recording_complete=None, project_name=None):
    self.project_name = project_name

def start_recording(self):
    # セッション作成
    self.session = self.session_manager.create_session()
    
    # プロジェクト名設定
    if self.project_name:
        self.session.name = self.project_name
        self.session_manager.save_session(self.session)
```

## ユーザー体験の向上

### Before
- New Projectクリック → 即座に録画開始
- プロジェクト名は自動設定（`YYYYMMDD-HHMMSS`）

### After
- New Projectクリック → プロジェクト名入力ダイアログ表示
- デフォルト値が全選択状態で表示
- プロジェクト名を入力（または変更）
- Start Recordingボタンクリック（またはEnter）
- 録画開始
- プロジェクト一覧で入力した名前が表示される

### 追加機能
- "New Recording"からも同様の命名が可能
- プロジェクトを開いている状態でRecordボタンクリック
- "Start a new recording?"ダイアログ → "New Recording"ボタン
- プロジェクト名入力ダイアログ表示

## 成果物

### 変更ファイル
- `src/gui/new_project_dialog.py`: プロジェクト名入力ダイアログ（新規）
- `src/gui/projects_view.py`: show_new_project_dialog()
- `src/gui/app.py`: on_new_project(project_name), on_confirm_new_recording(), start_new_recording()
- `src/gui/record_view.py`: project_name引数、start_recording()でプロジェクト名設定

## 結論

プロジェクト名入力機能により、ユーザーが事前にプロジェクト名を決められるようになった。
デフォルト値が全選択状態で表示され、すぐに入力できる。
Enterキーで録画開始できるため、素早い操作が可能。
特殊文字を自動置換し、ファイルシステムで使えない文字を防止。
"New Recording"からも同様の命名が可能。
