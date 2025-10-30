"""プロジェクト削除確認ダイアログ"""

import customtkinter as ctk
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from gui.theme import COLORS, FONTS


class DeleteConfirmDialog(ctk.CTkToplevel):
    def __init__(self, parent, project_id, on_confirm_callback):
        super().__init__(parent)
        
        self.project_id = project_id
        self.on_confirm_callback = on_confirm_callback
        
        # ウィンドウ設定
        self.title("Delete Project")
        self.geometry("450x400")
        self.configure(fg_color=COLORS['bg_primary'])
        
        # モーダル設定
        self.transient(parent)
        self.grab_set()
        
        # UI構築
        self.create_widgets()
    
    def create_widgets(self):
        """ウィジェット作成"""
        # タイトル
        title = ctk.CTkLabel(
            self,
            text="Delete Project",
            font=FONTS['title'],
            text_color=COLORS['text_primary']
        )
        title.pack(pady=20)
        
        # 説明文
        message = ctk.CTkLabel(
            self,
            text="Are you sure you want to delete\nthis project?",
            font=FONTS['body'],
            text_color=COLORS['text_secondary']
        )
        message.pack(pady=10)
        
        # プロジェクトID
        project_label = ctk.CTkLabel(
            self,
            text=f"Project: {self.project_id}",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        project_label.pack(pady=10)
        
        # 削除対象
        targets = ctk.CTkLabel(
            self,
            text="This will delete:\n- Session data\n- Output files",
            font=FONTS['small'],
            text_color=COLORS['text_secondary']
        )
        targets.pack(pady=10)
        
        # 警告
        warning = ctk.CTkLabel(
            self,
            text="This action cannot be undone.",
            font=FONTS['body'],
            text_color='#dc3545'
        )
        warning.pack(pady=20)
        
        # ボタン
        button_frame = ctk.CTkFrame(self, fg_color='transparent')
        button_frame.pack(pady=20)
        
        cancel_button = ctk.CTkButton(
            button_frame,
            text="Cancel",
            width=150,
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=self.destroy
        )
        cancel_button.pack(side='left', padx=10)
        
        delete_button = ctk.CTkButton(
            button_frame,
            text="Delete",
            width=150,
            fg_color='#dc3545',
            hover_color='#c82333',
            command=self.on_delete
        )
        delete_button.pack(side='left', padx=10)
    
    def on_delete(self):
        """削除実行"""
        self.on_confirm_callback(self.project_id)
        self.destroy()
