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
        super().__init__(parent, fg_color=COLORS['bg_secondary'], height=60)
        
        self.on_workflow_change = on_workflow_change
        self.current_workflow = Workflow.PROJECTS
        
        # SegmentedButton
        self.segmented_button = ctk.CTkSegmentedButton(
            self,
            values=[w.value for w in Workflow],
            command=self._on_change,
            font=FONTS['body'],
            fg_color=COLORS['bg_tertiary'],
            selected_color=COLORS['accent_blue'],
            selected_hover_color='#0051d5',
            unselected_color=COLORS['bg_secondary'],
            unselected_hover_color=COLORS['bg_tertiary']
        )
        self.segmented_button.set(Workflow.PROJECTS.value)
        self.segmented_button.pack(pady=10)
        
        self.pack_propagate(False)
    
    def _on_change(self, value):
        """ワークフロー変更"""
        workflow = Workflow(value)
        self.current_workflow = workflow
        self.on_workflow_change(workflow)
    
    def set_workflow(self, workflow: Workflow):
        """ワークフローを設定"""
        self.current_workflow = workflow
        self.segmented_button.set(workflow.value)
    
    def set_enabled_workflows(self, enabled_workflows):
        """有効なワークフローを設定"""
        # CustomTkinterのSegmentedButtonは個別の有効/無効制御が難しいため、
        # 将来的に実装を検討
        pass
