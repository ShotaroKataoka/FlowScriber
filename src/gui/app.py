"""メインアプリケーション"""

import customtkinter as ctk
from gui.theme import COLORS, FONTS
from gui.components.workflow_bar import WorkflowBar, Workflow
from gui.projects_view import ProjectsView
from gui.record_view import RecordView
from version import __version__, __app_name__


class App(ctk.CTk):
    def __init__(self):
        super().__init__()
        
        # ウィンドウ設定
        self.title(f"{__app_name__} v{__version__}")
        self.geometry("1200x800")
        self.minsize(1000, 700)
        
        # ダークモード設定
        ctk.set_appearance_mode("dark")
        ctk.set_default_color_theme("blue")
        
        # 背景色
        self.configure(fg_color=COLORS['bg_primary'])
        
        # 状態管理
        self.current_workflow = Workflow.PROJECTS
        self.current_project = None
        self.current_view = None
        
        # グローバル録画状態
        self.is_recording = False
        self.recording_session_id = None
        self.recording_project_name = None
        self.recording_view = None  # 録画中のRecordViewインスタンスを保持
        
        # WorkflowBar
        self.workflow_bar = WorkflowBar(self, on_workflow_change=self.on_workflow_change)
        self.workflow_bar.pack(fill='x')
        
        # 初期画面（Projects）
        self.show_workflow(Workflow.PROJECTS)
        
        # ウィンドウをフォーカス
        self.lift()
        self.focus_force()
    
    def on_workflow_change(self, workflow: Workflow):
        """ワークフロー変更"""
        # 録画中の場合、Recordタブで録画画面に戻る
        if self.is_recording and workflow == Workflow.RECORD:
            self.show_recording_view()
            return
        
        # Recordに切り替える場合、プロジェクトが開いていれば確認
        if workflow == Workflow.RECORD and self.current_project and not self.is_recording:
            self.confirm_new_recording(workflow)
        else:
            self.show_workflow(workflow)
    
    def confirm_new_recording(self, workflow: Workflow):
        """新規録画の確認ダイアログ"""
        dialog = ctk.CTkToplevel(self)
        dialog.title("New Recording")
        dialog.geometry("400x200")
        dialog.configure(fg_color=COLORS['bg_primary'])
        
        # モーダルにする
        dialog.transient(self)
        dialog.grab_set()
        
        # 中央に配置
        dialog.update_idletasks()
        x = (dialog.winfo_screenwidth() // 2) - (400 // 2)
        y = (dialog.winfo_screenheight() // 2) - (200 // 2)
        dialog.geometry(f"+{x}+{y}")
        
        # メッセージ
        message = ctk.CTkLabel(
            dialog,
            text="Start a new recording?\nA new project will be created.\nCurrent project will be saved.",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        message.pack(pady=30)
        
        # ボタン
        button_frame = ctk.CTkFrame(dialog, fg_color='transparent')
        button_frame.pack(pady=20)
        
        confirm_button = ctk.CTkButton(
            button_frame,
            text="New Recording",
            width=150,
            fg_color=COLORS['accent_blue'],
            hover_color='#0051d5',
            command=lambda: self.on_confirm_new_recording(dialog, workflow)
        )
        confirm_button.pack(side='left', padx=10)
        
        cancel_button = ctk.CTkButton(
            button_frame,
            text="Cancel",
            width=150,
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=lambda: self.on_cancel_new_recording(dialog)
        )
        cancel_button.pack(side='left', padx=10)
    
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
    
    def on_cancel_new_recording(self, dialog):
        """新規録画キャンセル"""
        dialog.destroy()
        # ワークフローバーを元に戻す
        self.workflow_bar.set_workflow(self.current_workflow)
    
    def show_workflow(self, workflow: Workflow):
        """ワークフローを表示"""
        # 現在のビューを削除（録画中のビューは保持）
        if self.current_view:
            if self.current_view != self.recording_view:
                self.current_view.destroy()
            else:
                self.current_view.pack_forget()
            self.current_view = None
        
        # 新しいビューを表示
        if workflow == Workflow.PROJECTS:
            # Projectsタブではプロジェクトを閉じる
            self.current_project = None
            self.update_workflow_bar_state()
            self.current_view = ProjectsView(
                self,
                on_new_project=self.on_new_project,
                on_open_project=self.on_open_project
            )
        elif workflow == Workflow.RECORD:
            self.current_view = RecordView(
                self,
                on_recording_complete=self.on_recording_complete,
                project_name=getattr(self, 'pending_project_name', None)
            )
            # 録画ビューを保持
            self.recording_view = self.current_view
            # pending_project_nameをクリア
            if hasattr(self, 'pending_project_name'):
                delattr(self, 'pending_project_name')
        elif workflow == Workflow.SELECT:
            if self.current_project:
                from gui.select_view import SelectView
                self.current_view = SelectView(self, self.current_project)
        elif workflow == Workflow.EXPORT:
            if self.current_project:
                from gui.export_view import ExportView
                self.current_view = ExportView(self, self.current_project)
        elif workflow == Workflow.AGENTIC_EXPORT:
            if self.current_project:
                from gui.agentic_export_view import AgenticExportView
                self.current_view = AgenticExportView(self, self.current_project)
        
        if self.current_view:
            self.current_view.pack(fill='both', expand=True)
        
        self.current_workflow = workflow
        self.workflow_bar.set_workflow(workflow)
    
    def on_new_project(self, project_name=None):
        """新規プロジェクト作成"""
        # プロジェクト名を保存（RecordViewで使用）
        self.pending_project_name = project_name
        self.current_project = None
        self.show_workflow(Workflow.RECORD)
    
    def on_open_project(self, project):
        """既存プロジェクトを開く"""
        self.current_project = project
        self.update_workflow_bar_state()
        self.show_workflow(Workflow.SELECT)
    
    def on_recording_complete(self, session):
        """録画完了"""
        self.current_project = session
        self.is_recording = False
        self.recording_session_id = None
        self.recording_project_name = None
        self.recording_view = None  # 録画ビューをクリア
        self.update_workflow_bar_state()
        self.show_workflow(Workflow.SELECT)
    
    def show_recording_view(self):
        """録画中の画面に戻る"""
        # 現在のビューを削除
        if self.current_view and self.current_view != self.recording_view:
            self.current_view.destroy()
        
        # 録画中のビューを再表示
        if self.recording_view:
            self.current_view = self.recording_view
            self.recording_view.pack(fill='both', expand=True)
        
        self.current_workflow = Workflow.RECORD
        self.workflow_bar.set_workflow(Workflow.RECORD)
    
    def update_workflow_bar_state(self):
        """ワークフローバーの状態を更新"""
        # プロジェクト名を表示
        if self.is_recording:
            self.workflow_bar.set_project_name(self.recording_project_name)
        elif self.current_project:
            # display_nameプロパティを使用（nameがあればname、なければid）
            project_name = self.current_project.display_name
            self.workflow_bar.set_project_name(project_name)
        else:
            self.workflow_bar.set_project_name(None)
        
        # 録画中の場合
        if self.is_recording:
            self.workflow_bar.set_tab_enabled(Workflow.SELECT, False)
            self.workflow_bar.set_tab_enabled(Workflow.EXPORT, False)
            self.workflow_bar.set_tab_enabled(Workflow.AGENTIC_EXPORT, False)
            return
        
        # プロジェクトが開いている場合
        if self.current_project:
            # 録画完了チェック
            has_recording = self.current_project.has_recording
            self.workflow_bar.set_tab_enabled(Workflow.SELECT, has_recording)
            self.workflow_bar.set_tab_enabled(Workflow.EXPORT, has_recording)
            self.workflow_bar.set_tab_enabled(Workflow.AGENTIC_EXPORT, has_recording)
        else:
            # プロジェクトが開いていない
            self.workflow_bar.set_tab_enabled(Workflow.SELECT, False)
            self.workflow_bar.set_tab_enabled(Workflow.EXPORT, False)
            self.workflow_bar.set_tab_enabled(Workflow.AGENTIC_EXPORT, False)
