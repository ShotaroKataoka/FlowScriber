"""Export画面（PowerPoint生成）"""

import customtkinter as ctk
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from gui.theme import COLORS, FONTS
from gui.components.export_screenshot_card import ExportScreenshotCard
from gui.components.fullscreen_image_dialog import FullscreenImageDialog
from processor.ppt_generator import PPTGenerator


class ExportView(ctk.CTkFrame):
    def __init__(self, parent, session):
        super().__init__(parent, fg_color=COLORS['bg_primary'])
        
        self.parent = parent
        self.session = session
        
        self.create_widgets()
    
    def create_widgets(self):
        """ウィジェット作成"""
        # ヘッダー
        header_frame = ctk.CTkFrame(self, fg_color='transparent', height=80)
        header_frame.pack(fill='x', padx=20, pady=20)
        header_frame.pack_propagate(False)
        
        title = ctk.CTkLabel(
            header_frame,
            text="Export to PowerPoint",
            font=FONTS['title'],
            text_color=COLORS['text_primary']
        )
        title.pack(side='left')
        
        # 選択数表示
        selected_screenshots = [s for s in self.session.screenshots if s.selected]
        count_label = ctk.CTkLabel(
            header_frame,
            text=f"Selected: {len(selected_screenshots)} slides",
            font=FONTS['body'],
            text_color=COLORS['text_secondary']
        )
        count_label.pack(side='right')
        
        # グリッドレイアウト
        scroll_frame = ctk.CTkScrollableFrame(
            self,
            fg_color='transparent'
        )
        scroll_frame.pack(fill='both', expand=True, padx=20, pady=(0, 20))
        
        # 3列グリッド
        for idx, screenshot in enumerate(selected_screenshots):
            row = idx // 3
            col = idx % 3
            
            card = ExportScreenshotCard(
                scroll_frame,
                screenshot,
                index=idx + 1,
                total=len(selected_screenshots),
                on_click=self.show_fullscreen
            )
            card.grid(row=row, column=col, padx=15, pady=15, sticky='nsew')
        
        # 列の重み設定
        for i in range(3):
            scroll_frame.grid_columnconfigure(i, weight=1)
        
        # 生成ボタン
        button_frame = ctk.CTkFrame(self, fg_color=COLORS['bg_secondary'], height=100)
        button_frame.pack(fill='x', padx=20, pady=(0, 20))
        button_frame.pack_propagate(False)
        
        button_container = ctk.CTkFrame(button_frame, fg_color='transparent')
        button_container.pack(expand=True)
        
        # Highlight Click Positionsチェックボックス
        self.highlight_checkbox = ctk.CTkCheckBox(
            button_container,
            text="Highlight Click Positions",
            font=FONTS['body']
        )
        self.highlight_checkbox.pack(side='left', padx=20)
        self.highlight_checkbox.select()  # デフォルトでチェック
        
        generate_button = ctk.CTkButton(
            button_container,
            text="Generate PowerPoint",
            width=350,
            height=60,
            font=('SF Pro Display', 20, 'bold'),
            fg_color=COLORS['accent_blue'],
            hover_color='#0051d5',
            command=self.generate_ppt
        )
        generate_button.pack(side='left', padx=10)
        
        # Open Folderボタン
        folder_button = ctk.CTkButton(
            button_container,
            text="📁 Open Folder",
            width=150,
            height=60,
            font=FONTS['button'],
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=self.open_output_folder
        )
        folder_button.pack(side='left', padx=10)
    
    def show_fullscreen(self, screenshot, index):
        """全画面表示"""
        selected_screenshots = [s for s in self.session.screenshots if s.selected]
        dialog = FullscreenImageDialog(
            self, 
            screenshot, 
            index, 
            len(selected_screenshots),
            selected_screenshots,
            self.show_fullscreen
        )
    
    def generate_ppt(self):
        """PowerPoint生成"""
        selected_screenshots = [
            s for s in self.session.screenshots if s.selected
        ]
        
        if not selected_screenshots:
            print("No images selected")
            return
        
        # 出力パス（プロジェクトごとのディレクトリ）
        output_dir = f"output/{self.session.id}"
        os.makedirs(output_dir, exist_ok=True)
        output_path = f"{output_dir}/flowscriber_{self.session.id}.pptx"
        
        # highlight_enabled取得
        highlight_enabled = self.highlight_checkbox.get()
        
        # 生成
        generator = PPTGenerator()
        generator.generate(selected_screenshots, output_path, highlight_enabled)
        
        # 完了メッセージ
        self.show_completion_dialog(output_path)
    
    def show_completion_dialog(self, output_path):
        """完了ダイアログ表示"""
        dialog = ctk.CTkToplevel(self)
        dialog.title("Export Complete")
        dialog.geometry("400x200")
        dialog.configure(fg_color=COLORS['bg_primary'])
        
        # メッセージ
        message = ctk.CTkLabel(
            dialog,
            text="✅ PowerPoint generated successfully!",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        message.pack(pady=30)
        
        # パス表示
        path_label = ctk.CTkLabel(
            dialog,
            text=output_path,
            font=FONTS['small'],
            text_color=COLORS['text_secondary']
        )
        path_label.pack(pady=10)
        
        # ボタン
        button_frame = ctk.CTkFrame(dialog, fg_color='transparent')
        button_frame.pack(pady=20)
        
        open_button = ctk.CTkButton(
            button_frame,
            text="Open File",
            width=150,
            fg_color=COLORS['accent_blue'],
            hover_color='#0051d5',
            command=lambda: self.open_file(output_path)
        )
        open_button.pack(side='left', padx=10)
        
        close_button = ctk.CTkButton(
            button_frame,
            text="Close",
            width=150,
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=dialog.destroy
        )
        close_button.pack(side='left', padx=10)
    
    def open_file(self, path):
        """ファイルを開く"""
        import subprocess
        subprocess.run(['open', path])
    
    def open_output_folder(self):
        """出力フォルダを開く"""
        import subprocess
        output_dir = f"output/{self.session.id}"
        os.makedirs(output_dir, exist_ok=True)
        subprocess.run(['open', output_dir])
