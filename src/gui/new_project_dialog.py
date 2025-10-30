"""新規プロジェクト作成ダイアログ"""

import customtkinter as ctk
import sys
import os
from datetime import datetime

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from gui.theme import COLORS, FONTS


class NewProjectDialog(ctk.CTkToplevel):
    def __init__(self, parent, on_confirm_callback):
        super().__init__(parent)
        
        self.on_confirm_callback = on_confirm_callback
        self.default_name = datetime.now().strftime('%Y%m%d-%H%M%S')
        
        # ウィンドウ設定
        self.title("New Project")
        self.geometry("450x250")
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
            text="New Project",
            font=FONTS['title'],
            text_color=COLORS['text_primary']
        )
        title.pack(pady=20)
        
        # ラベル
        label = ctk.CTkLabel(
            self,
            text="Project Name:",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        label.pack(pady=(10, 5))
        
        # 入力フィールド
        self.entry = ctk.CTkEntry(
            self,
            width=350,
            height=40,
            font=FONTS['body']
        )
        self.entry.pack(pady=10)
        self.entry.insert(0, self.default_name)
        self.entry.select_range(0, 'end')  # 全選択
        self.entry.focus()  # フォーカス
        
        # Enterキーで録画開始
        self.entry.bind("<Return>", lambda e: self.on_start())
        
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
        
        start_button = ctk.CTkButton(
            button_frame,
            text="Start Recording",
            width=150,
            fg_color=COLORS['accent_blue'],
            hover_color='#0051d5',
            command=self.on_start
        )
        start_button.pack(side='left', padx=10)
    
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
    
    def sanitize_name(self, name):
        """ファイル名として使えない文字を置換"""
        invalid_chars = ['/', '\\', ':', '*', '?', '"', '<', '>', '|']
        for char in invalid_chars:
            name = name.replace(char, '-')
        return name
