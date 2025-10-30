# Design: ワークフロー方式 + プロジェクト管理

## アーキテクチャ

### 全体構成
```
App (メインアプリケーション)
├── WorkflowBar (ワークフローバー)
│   ├── ProjectsTab
│   ├── RecordTab
│   ├── SelectTab
│   └── ExportTab
├── ProjectsView (プロジェクト一覧)
│   └── ProjectCard × N
├── RecordView (録画)
├── SelectView (編集)
└── ExportView (出力)
```

## レイアウト設計

### 全体レイアウト
```
┌─────────────────────────────────────────┐
│  HandsOnRecorder                        │
├─────────────────────────────────────────┤
│  [Projects] [Record] [Select] [Export]  │ ← WorkflowBar
├─────────────────────────────────────────┤
│                                         │
│  現在のワークフロー画面                  │
│                                         │
│                                         │
└─────────────────────────────────────────┘
```

### Projects画面
```
┌─────────────────────────────────────────┐
│  Projects                               │
├─────────────────────────────────────────┤
│  [+ New Project]                        │
├─────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐│
│  │[IMG]     │ │[IMG]     │ │[IMG]     ││
│  │Project 1 │ │Project 2 │ │Project 3 ││
│  │00:30 5枚 │ │01:15 12枚│ │00:45 8枚 ││
│  │2025/10/30│ │2025/10/29│ │2025/10/28││
│  └──────────┘ └──────────┘ └──────────┘│
│  (スクロール可能)                        │
└─────────────────────────────────────────┘
```

### Export画面
```
┌─────────────────────────────────────────┐
│  Export                                 │
├─────────────────────────────────────────┤
│  Selected Screenshots: 5                │
├──────────────────────────┬──────────────┤
│  Preview                 │  Options     │
│  ┌────────────────────┐ │  □ Title     │
│  │ [IMG] 00:05        │ │  □ Notes     │
│  │ [IMG] 00:12        │ │  Size: 16:9  │
│  │ [IMG] 00:18        │ │              │
│  │ [IMG] 00:25        │ │              │
│  │ [IMG] 00:32        │ │              │
│  └────────────────────┘ │              │
│                          │              │
│                          │ [Generate]   │
└──────────────────────────┴──────────────┘
```

## ワークフロー管理

### Workflow定義
```python
class Workflow(Enum):
    PROJECTS = "Projects"
    RECORD = "Record"
    SELECT = "Select"
    EXPORT = "Export"
```

### 状態遷移
```
起動
 ↓
PROJECTS (プロジェクト一覧)
 ↓
 ├─ 新規作成 → RECORD
 └─ 既存を開く → SELECT
 
RECORD (録画)
 ↓ 録画完了
SELECT (編集)
 ↓
EXPORT (出力)
```

### ワークフロー有効/無効制御
```python
def get_enabled_workflows(self):
    if not self.current_project:
        return [Workflow.PROJECTS]
    
    if not self.current_project.has_recording:
        return [Workflow.PROJECTS, Workflow.RECORD]
    
    return [Workflow.PROJECTS, Workflow.RECORD, 
            Workflow.SELECT, Workflow.EXPORT]
```

## コンポーネント設計

### WorkflowBar
```python
class WorkflowBar(ctk.CTkFrame):
    def __init__(self, parent, on_workflow_change):
        self.workflows = [
            Workflow.PROJECTS,
            Workflow.RECORD,
            Workflow.SELECT,
            Workflow.EXPORT
        ]
        
        # SegmentedButtonで実装
        self.segmented_button = ctk.CTkSegmentedButton(
            values=[w.value for w in self.workflows],
            command=on_workflow_change
        )
        
    def set_enabled_workflows(self, enabled_workflows):
        # 有効/無効を制御
        for workflow in self.workflows:
            if workflow not in enabled_workflows:
                # グレーアウト
                pass
```

### ProjectsView
```python
class ProjectsView(ctk.CTkFrame):
    def __init__(self, parent, on_project_select, on_new_project):
        # 新規作成ボタン
        self.new_button = ctk.CTkButton(
            text="+ New Project",
            command=on_new_project
        )
        
        # プロジェクト一覧
        self.load_projects()
        
    def load_projects(self):
        # SessionManagerから全プロジェクト取得
        projects = self.session_manager.get_all_sessions()
        
        for project in projects:
            card = ProjectCard(
                project,
                on_click=lambda p: self.on_project_select(p)
            )
```

### ProjectCard
```python
class ProjectCard(ctk.CTkFrame):
    def __init__(self, project, on_click):
        # サムネイル
        self.thumbnail = self.load_thumbnail(project)
        
        # プロジェクト名
        self.name_label = ctk.CTkLabel(text=project.name)
        
        # メタデータ
        self.meta_label = ctk.CTkLabel(
            text=f"{project.duration_str} {project.screenshot_count}枚"
        )
        
        # 作成日時
        self.date_label = ctk.CTkLabel(text=project.created_at)
        
        # クリックイベント
        self.bind("<Button-1>", lambda e: on_click(project))
```

### ExportView
```python
class ExportView(ctk.CTkFrame):
    def __init__(self, parent, project):
        self.project = project
        
        # 左側：プレビュー
        self.preview_frame = self.create_preview()
        
        # 右側：オプション
        self.options_frame = self.create_options()
        
        # 生成ボタン
        self.generate_button = ctk.CTkButton(
            text="Generate PowerPoint",
            command=self.generate_ppt
        )
    
    def generate_ppt(self):
        selected_images = [
            s.path for s in self.project.screenshots if s.selected
        ]
        
        output_path = f"output/handson_{self.project.id}.pptx"
        
        generator = PPTGenerator()
        generator.generate(selected_images, output_path)
        
        # 完了メッセージ
        self.show_completion_dialog(output_path)
```

## データモデル拡張

### Project (Session拡張)
```python
@dataclass
class Project:
    id: str
    name: str  # 新規追加
    created_at: str
    duration: float
    video_path: str
    screenshots: List[Screenshot]
    
    @property
    def has_recording(self) -> bool:
        return os.path.exists(self.video_path)
    
    @property
    def screenshot_count(self) -> int:
        return len(self.screenshots)
    
    @property
    def duration_str(self) -> str:
        minutes = int(self.duration // 60)
        seconds = int(self.duration % 60)
        return f"{minutes:02d}:{seconds:02d}"
```

### SessionManager拡張
```python
class SessionManager:
    def get_all_sessions(self) -> List[Project]:
        """全プロジェクトを取得"""
        sessions = []
        for session_dir in os.listdir(self.data_dir):
            session = self.load_session(session_dir)
            if session:
                sessions.append(session)
        return sorted(sessions, key=lambda s: s.created_at, reverse=True)
    
    def update_project_name(self, project_id: str, name: str):
        """プロジェクト名を更新"""
        session = self.load_session(project_id)
        session.name = name
        self.save_session(session)
```

## 画面遷移管理

### App拡張
```python
class App(ctk.CTk):
    def __init__(self):
        self.current_workflow = Workflow.PROJECTS
        self.current_project = None
        
        # WorkflowBar
        self.workflow_bar = WorkflowBar(
            self,
            on_workflow_change=self.on_workflow_change
        )
        
        # 初期画面
        self.show_workflow(Workflow.PROJECTS)
    
    def on_workflow_change(self, workflow_name):
        workflow = Workflow(workflow_name)
        self.show_workflow(workflow)
    
    def show_workflow(self, workflow):
        # 現在のビューを削除
        if self.current_view:
            self.current_view.destroy()
        
        # 新しいビューを表示
        if workflow == Workflow.PROJECTS:
            self.current_view = ProjectsView(self, ...)
        elif workflow == Workflow.RECORD:
            self.current_view = RecordView(self, ...)
        elif workflow == Workflow.SELECT:
            self.current_view = SelectView(self, self.current_project)
        elif workflow == Workflow.EXPORT:
            self.current_view = ExportView(self, self.current_project)
        
        self.current_view.pack(fill='both', expand=True)
        self.current_workflow = workflow
        
        # ワークフローバー更新
        self.update_workflow_bar()
```

## パフォーマンス最適化

### サムネイル生成
- 初回アクセス時に生成
- キャッシュして再利用
- 非同期で生成

### プロジェクト一覧読み込み
- 遅延読み込み
- ページネーション（将来実装）

## エラーハンドリング

### プロジェクト読み込み失敗
- スキップして次のプロジェクトを読み込む
- エラーログに記録

### 動画ファイル欠損
- プロジェクトカードに警告表示
- 開けないようにする
