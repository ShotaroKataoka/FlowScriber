"""ワークフローバー"""

import customtkinter as ctk
from enum import Enum
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../..'))

from gui.theme import COLORS, FONTS


class Workflow(Enum):
    PROJECTS = "Projects"
    RECORD = "Record"
    SELECT = "Select"
    EXPORT = "Export"
    AGENTIC_EXPORT = "Agentic Export"


class WorkflowBar(ctk.CTkFrame):
    def __init__(self, parent, on_workflow_change):
        super().__init__(parent, fg_color=COLORS['bg_secondary'])
        
        self.on_workflow_change = on_workflow_change
        self.current_workflow = Workflow.PROJECTS
        self.disabled_workflows = set()
        
        # プロジェクト名ラベル
        self.project_label = ctk.CTkLabel(
            self,
            text="",
            font=FONTS['heading'],
            text_color=COLORS['text_primary']
        )
        
        # ワークフローボタンフレーム
        button_frame = ctk.CTkFrame(self, fg_color='transparent')
        button_frame.pack(pady=10)
        
        # 個別ボタンで実装（SegmentedButtonは個別制御が難しいため）
        self.workflow_buttons = {}
        for workflow in Workflow:
            btn = ctk.CTkButton(
                button_frame,
                text=workflow.value,
                width=120,
                height=40,
                font=FONTS['body'],
                fg_color=COLORS['bg_tertiary'],
                hover_color=COLORS['border'],
                command=lambda w=workflow: self._on_change(w)
            )
            btn.pack(side='left', padx=5)
            self.workflow_buttons[workflow] = btn
        
        # 初期選択
        self._update_button_styles()
    
    def _on_change(self, workflow: Workflow):
        """ワークフロー変更"""
        # 無効なタブはクリックできない
        if workflow in self.disabled_workflows:
            return
        
        self.current_workflow = workflow
        self._update_button_styles()
        self.on_workflow_change(workflow)
    
    def _update_button_styles(self):
        """ボタンスタイルを更新"""
        for workflow, btn in self.workflow_buttons.items():
            if workflow in self.disabled_workflows:
                # 無効
                btn.configure(
                    fg_color=COLORS['bg_tertiary'],
                    hover_color=COLORS['bg_tertiary'],
                    text_color=COLORS['text_secondary'],
                    state='disabled'
                )
            elif workflow == self.current_workflow:
                # 選択中
                btn.configure(
                    fg_color=COLORS['accent_blue'],
                    hover_color='#0051d5',
                    text_color='white',
                    state='normal'
                )
            else:
                # 通常
                btn.configure(
                    fg_color=COLORS['bg_tertiary'],
                    hover_color=COLORS['border'],
                    text_color=COLORS['text_primary'],
                    state='normal'
                )
    
    def set_workflow(self, workflow: Workflow):
        """ワークフローを設定"""
        self.current_workflow = workflow
        self._update_button_styles()
    
    def set_tab_enabled(self, workflow: Workflow, enabled: bool):
        """タブの有効/無効を設定"""
        if enabled:
            self.disabled_workflows.discard(workflow)
        else:
            self.disabled_workflows.add(workflow)
        self._update_button_styles()
    
    def set_project_name(self, name: str = None):
        """プロジェクト名を設定"""
        if name:
            self.project_label.configure(text=f"📁 {name}")
            self.project_label.pack(side='top', pady=(10, 0))
        else:
            self.project_label.pack_forget()
