"""全画面画像表示ダイアログ"""

import customtkinter as ctk
import sys
import os
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../..'))

from gui.theme import COLORS, FONTS


class FullscreenImageDialog(ctk.CTkToplevel):
    def __init__(self, parent, screenshot, index, total, all_screenshots, on_navigate):
        super().__init__(parent)
        
        self.screenshot = screenshot
        self.index = index
        self.total = total
        self.all_screenshots = all_screenshots
        self.on_navigate = on_navigate
        
        # モーダル設定
        self.transient(parent)
        self.grab_set()
        
        # 全画面表示
        self.attributes('-fullscreen', True)
        self.configure(fg_color='black')
        
        # キーバインド
        self.bind("<Escape>", lambda e: self.destroy())
        self.bind("<Left>", lambda e: self.navigate_prev())
        self.bind("<Right>", lambda e: self.navigate_next())
        
        # 閉じるボタン
        close_button = ctk.CTkButton(
            self,
            text="×",
            width=50,
            height=50,
            font=('SF Pro Display', 30),
            fg_color='transparent',
            hover_color=COLORS['bg_tertiary'],
            command=self.destroy
        )
        close_button.place(x=20, y=20)
        
        # ナビゲーションボタン
        self.prev_button = None
        self.next_button = None
        self.create_nav_buttons()
        
        # 画像ラベル（後で更新）
        self.img_label = ctk.CTkLabel(self, text="")
        self.img_label.pack(expand=True)
        
        # 情報ラベル（後で更新）
        self.info_label = ctk.CTkLabel(
            self,
            text="",
            font=FONTS['title'],
            text_color=COLORS['text_primary']
        )
        self.info_label.pack(side='bottom', pady=30)
        
        # 初期画像読み込み
        self.update_content()
    
    def create_nav_buttons(self):
        """ナビゲーションボタン作成"""
        if self.prev_button:
            self.prev_button.destroy()
        if self.next_button:
            self.next_button.destroy()
        
        if self.index > 1:
            self.prev_button = ctk.CTkButton(
                self,
                text="◀",
                width=60,
                height=60,
                font=('SF Pro Display', 30),
                fg_color=COLORS['bg_tertiary'],
                hover_color=COLORS['border'],
                command=self.navigate_prev
            )
            self.prev_button.place(x=50, y=self.winfo_screenheight() // 2 - 30)
        
        if self.index < self.total:
            self.next_button = ctk.CTkButton(
                self,
                text="▶",
                width=60,
                height=60,
                font=('SF Pro Display', 30),
                fg_color=COLORS['bg_tertiary'],
                hover_color=COLORS['border'],
                command=self.navigate_next
            )
            self.next_button.place(x=self.winfo_screenwidth() - 110, y=self.winfo_screenheight() // 2 - 30)
    
    def update_content(self):
        """コンテンツ更新"""
        # 画像読み込み
        self.load_image()
        
        # 情報更新
        minutes = int(self.screenshot.timestamp // 60)
        seconds = int(self.screenshot.timestamp % 60)
        info_text = f"Slide {self.index}/{self.total} - {minutes:02d}:{seconds:02d}"
        self.info_label.configure(text=info_text)
        
        # ナビゲーションボタン更新
        self.create_nav_buttons()
    
    def navigate_prev(self):
        """前のスクリーンショットに移動"""
        if self.index > 1:
            self.index -= 1
            self.screenshot = self.all_screenshots[self.index - 1]
            self.update_content()
    
    def navigate_next(self):
        """次のスクリーンショットに移動"""
        if self.index < self.total:
            self.index += 1
            self.screenshot = self.all_screenshots[self.index - 1]
            self.update_content()
    
    def load_image(self):
        """画像読み込み"""
        try:
            if not os.path.isabs(self.screenshot.path):
                abs_path = os.path.abspath(self.screenshot.path)
            else:
                abs_path = self.screenshot.path
            
            img = Image.open(abs_path)
            
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            # 画面サイズに合わせて縮小（アスペクト比維持）
            screen_width = self.winfo_screenwidth()
            screen_height = self.winfo_screenheight()
            
            img.thumbnail((screen_width - 100, screen_height - 200), Image.Resampling.LANCZOS)
            
            photo = ctk.CTkImage(
                light_image=img,
                dark_image=img,
                size=img.size
            )
            
            self.img_label.configure(image=photo)
            self.img_label.image = photo
        except Exception as e:
            print(f"Failed to load image: {e}")
            self.img_label.configure(text="Failed to load image")
