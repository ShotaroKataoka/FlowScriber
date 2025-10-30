"""Export画面用スクリーンショットカード"""

import customtkinter as ctk
import sys
import os
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../..'))

from gui.theme import COLORS, FONTS


class ExportScreenshotCard(ctk.CTkFrame):
    def __init__(self, parent, screenshot, index, total, on_click):
        super().__init__(
            parent,
            fg_color=COLORS['bg_secondary'],
            corner_radius=8,
            width=350,
            height=250,
            cursor='hand2'
        )
        
        self.screenshot = screenshot
        self.index = index
        self.total = total
        self.on_click = on_click
        
        self.pack_propagate(False)
        
        # サムネイル
        self.load_thumbnail()
        
        # 情報表示
        minutes = int(screenshot.timestamp // 60)
        seconds = int(screenshot.timestamp % 60)
        info_text = f"{index}  {minutes:02d}:{seconds:02d}"
        
        info_label = ctk.CTkLabel(
            self,
            text=info_text,
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        info_label.pack(pady=5)
        
        # クリックイベント
        self.bind("<Button-1>", lambda e: self.on_click(screenshot, index))
        
        # ホバーエフェクト
        self.bind("<Enter>", self.on_enter)
        self.bind("<Leave>", self.on_leave)
    
    def load_thumbnail(self):
        """サムネイル読み込み"""
        try:
            if not os.path.isabs(self.screenshot.path):
                abs_path = os.path.abspath(self.screenshot.path)
            else:
                abs_path = self.screenshot.path
            
            img = Image.open(abs_path)
            
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            # 350px幅でサムネイル生成
            img.thumbnail((330, 200), Image.Resampling.LANCZOS)
            
            photo = ctk.CTkImage(
                light_image=img,
                dark_image=img,
                size=img.size
            )
            
            img_label = ctk.CTkLabel(self, image=photo, text="", cursor='hand2')
            img_label.image = photo
            img_label.pack(pady=(10, 0))
            img_label.bind("<Button-1>", lambda e: self.on_click(self.screenshot, self.index))
        except Exception as e:
            print(f"Failed to load thumbnail: {e}")
            # プレースホルダー
            placeholder = ctk.CTkLabel(
                self,
                text="❌",
                font=('SF Pro Display', 48),
                text_color=COLORS['text_secondary']
            )
            placeholder.pack(pady=(30, 0))
    
    def on_enter(self, event):
        """ホバー時"""
        self.configure(fg_color=COLORS['bg_tertiary'])
    
    def on_leave(self, event):
        """ホバー解除時"""
        self.configure(fg_color=COLORS['bg_secondary'])
