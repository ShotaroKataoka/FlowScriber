# Design: 録画状態管理とUI改善

## アーキテクチャ

### 状態管理

```python
class App:
    # グローバル録画状態
    is_recording: bool = False
    recording_session_id: Optional[str] = None
    recording_project_name: Optional[str] = None
    
    # 現在開いているプロジェクト
    current_project: Optional[Session] = None
```

### 状態遷移

```
[Projectsタブ]
  ↓ プロジェクト選択
[プロジェクト開く]
  ↓
  ├─ 録画未実施 → Recordタブ有効、Select/Export無効
  ├─ 録画完了 → すべてのタブ有効
  └─ 録画中（グローバル） → Recordタブで録画画面、Select/Export無効
```

## 実装詳細

### 1. App.pyの変更

#### 状態変数の追加
```python
# グローバル録画状態
self.is_recording = False
self.recording_session_id = None
self.recording_project_name = None
```

#### on_workflow_change()の修正
```python
def on_workflow_change(self, workflow: Workflow):
    # 録画中の場合
    if self.is_recording and workflow == Workflow.RECORD:
        # 進行中の録画画面に戻る
        self.show_recording_view()
        return
    
    # 録画中でない場合、Recordタブで新規録画
    if workflow == Workflow.RECORD and not self.is_recording:
        # プロジェクト名入力ダイアログ
        self.show_new_project_dialog()
        return
    
    # その他のタブ
    self.show_workflow(workflow)
```

#### タブの有効/無効制御
```python
def update_workflow_bar_state(self):
    # 録画中
    if self.is_recording:
        self.workflow_bar.set_tab_enabled(Workflow.SELECT, False)
        self.workflow_bar.set_tab_enabled(Workflow.EXPORT, False)
        return
    
    # プロジェクトが開いている場合
    if self.current_project:
        # 録画完了チェック
        has_recording = self.current_project.status == 'recorded'
        self.workflow_bar.set_tab_enabled(Workflow.SELECT, has_recording)
        self.workflow_bar.set_tab_enabled(Workflow.EXPORT, has_recording)
    else:
        # プロジェクトが開いていない
        self.workflow_bar.set_tab_enabled(Workflow.SELECT, False)
        self.workflow_bar.set_tab_enabled(Workflow.EXPORT, False)
```

### 2. WorkflowBarの変更

#### プロジェクト名表示の追加
```python
class WorkflowBar:
    def __init__(self, ...):
        # プロジェクト名ラベル
        self.project_label = ctk.CTkLabel(
            self,
            text="",
            font=FONTS['heading'],
            text_color=COLORS['text_primary']
        )
        self.project_label.pack(side='top', pady=10)
    
    def set_project_name(self, name: Optional[str]):
        if name:
            self.project_label.configure(text=f"📁 {name}")
            self.project_label.pack(side='top', pady=10)
        else:
            self.project_label.pack_forget()
```

#### タブの有効/無効制御
```python
def set_tab_enabled(self, workflow: Workflow, enabled: bool):
    button = self.workflow_buttons[workflow]
    if enabled:
        button.configure(state='normal', fg_color=...)
    else:
        button.configure(state='disabled', fg_color=COLORS['bg_tertiary'])
```

### 3. RecordViewの変更

#### 録画開始時
```python
def start_recording(self):
    # アプリの録画状態を更新
    self.app.is_recording = True
    self.app.recording_session_id = self.session.id
    self.app.recording_project_name = self.project_name
    self.app.update_workflow_bar_state()
```

#### 録画停止時
```python
def stop_recording(self):
    # アプリの録画状態をクリア
    self.app.is_recording = False
    self.app.recording_session_id = None
    self.app.recording_project_name = None
    self.app.update_workflow_bar_state()
```

## UI設計

### ワークフローバー

```
┌─────────────────────────────────────────┐
│  📁 プロジェクト名                        │
├─────────────────────────────────────────┤
│ [Projects] [Record] [Select] [Export]   │
│                      ^^^^^^  ^^^^^^      │
│                      グレーアウト         │
└─────────────────────────────────────────┘
```

### グレーアウトスタイル
- 背景色: `COLORS['bg_tertiary']`
- テキスト色: `COLORS['text_secondary']`
- state: `'disabled'`
- カーソル: 変更なし（クリック不可を示す）

## エッジケース

1. **録画中にアプリを終了**
   - 録画を自動停止
   - セッションを保存

2. **録画中に別プロジェクトを開く**
   - 可能（別プロジェクトのスクショ確認のため）
   - Recordタブをクリックすると録画中のプロジェクトに戻る

3. **録画中にProjectsタブで新規プロジェクト作成**
   - 不可（録画完了後に作成可能）
