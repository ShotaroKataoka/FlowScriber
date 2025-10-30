"""編集画面（動画プレビュー付き）"""

import customtkinter as ctk
import sys
import os
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from gui.theme import COLORS, FONTS
from gui.components.video_player import VideoPlayer
from processor.ppt_generator import PPTGenerator


class EditView(ctk.CTkFrame):
    def __init__(self, parent, session):
        super().__init__(parent, fg_color=COLORS['bg_primary'])
        
        self.parent = parent
        self.session = session
        
        # UI構築
        self.create_widgets()
    
    def create_widgets(self):
        """ウィジェット作成"""
        # 左右分割フレーム
        main_frame = ctk.CTkFrame(self, fg_color='transparent')
        main_frame.pack(fill='both', expand=True)
        
        # 左側：動画プレーヤー（60%）
        left_frame = ctk.CTkFrame(main_frame, fg_color='transparent')
        left_frame.pack(side='left', fill='both', expand=True, padx=(20, 10))
        
        try:
            self.video_player = VideoPlayer(left_frame, self.session.video_path)
            self.video_player.pack(fill='both', expand=True)
        except Exception as e:
            error_label = ctk.CTkLabel(
                left_frame,
                text=f"動画を読み込めませんでした\n{e}",
                font=FONTS['body'],
                text_color=COLORS['text_secondary']
            )
            error_label.pack(expand=True)
        
        # 右側：スクリーンショットリスト（40%）
        right_frame = ctk.CTkFrame(main_frame, fg_color='transparent', width=400)
        right_frame.pack(side='right', fill='both', padx=(10, 20))
        right_frame.pack_propagate(False)
        
        # 統計バー
        stats_frame = ctk.CTkFrame(right_frame, fg_color=COLORS['bg_secondary'], height=60)
        stats_frame.pack(fill='x', pady=(0, 10))
        stats_frame.pack_propagate(False)
        
        self.stats_label = ctk.CTkLabel(
            stats_frame,
            text=f"Selected: {self.get_selected_count()} / {len(self.session.screenshots)}",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        self.stats_label.pack(pady=15)
        
        # スクロール可能なスクリーンショットリスト
        scroll_frame = ctk.CTkScrollableFrame(
            right_frame,
            fg_color='transparent'
        )
        scroll_frame.pack(fill='both', expand=True, pady=(0, 10))
        
        # スクリーンショットアイテム
        self.screenshot_items = []
        for screenshot in self.session.screenshots:
            item = ScreenshotItem(
                scroll_frame,
                screenshot,
                on_click_callback=self.on_screenshot_click,
                on_toggle_callback=self.on_toggle
            )
            item.pack(fill='x', pady=5)
            self.screenshot_items.append(item)
        
        # アクションバー
        action_frame = ctk.CTkFrame(right_frame, fg_color=COLORS['bg_secondary'], height=120)
        action_frame.pack(fill='x')
        action_frame.pack_propagate(False)
        
        button_container = ctk.CTkFrame(action_frame, fg_color='transparent')
        button_container.pack(expand=True, pady=10)
        
        # PowerPoint生成ボタン
        ppt_button = ctk.CTkButton(
            button_container,
            text="Generate PowerPoint",
            width=300,
            height=40,
            font=FONTS['button'],
            fg_color=COLORS['accent_blue'],
            hover_color='#0051d5',
            command=self.generate_ppt
        )
        ppt_button.pack(pady=5)
        
        # 新規録画ボタン
        new_button = ctk.CTkButton(
            button_container,
            text="New Recording",
            width=300,
            height=40,
            font=FONTS['button'],
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=self.new_recording
        )
        new_button.pack(pady=5)
    
    def on_screenshot_click(self, timestamp):
        """スクリーンショットクリック→動画ジャンプ"""
        if hasattr(self, 'video_player'):
            self.video_player.seek_to_time(timestamp)
    
    def on_toggle(self, screenshot_id):
        """選択切り替え"""
        for screenshot in self.session.screenshots:
            if screenshot.id == screenshot_id:
                screenshot.selected = not screenshot.selected
                break
        
        # 統計更新
        self.stats_label.configure(
            text=f"Selected: {self.get_selected_count()} / {len(self.session.screenshots)}"
        )
    
    def get_selected_count(self):
        """選択数取得"""
        return sum(1 for s in self.session.screenshots if s.selected)
    
    def generate_ppt(self):
        """PowerPoint生成"""
        selected_images = [
            s.path for s in self.session.screenshots if s.selected
        ]
        
        if not selected_images:
            # TODO: エラーダイアログ
            print("No images selected")
            return
        
        # 出力パス
        output_path = f"output/flowscriber_{self.session.id}.pptx"
        os.makedirs('output', exist_ok=True)
        
        # 生成
        generator = PPTGenerator()
        generator.generate(selected_images, output_path)
        
        print(f"PowerPoint generated: {output_path}")
    
    def new_recording(self):
        """新規録画"""
        # 動画プレーヤーのリソース解放
        if hasattr(self, 'video_player'):
            self.video_player.cleanup()
        
        self.parent.show_record_view()


class ScreenshotItem(ctk.CTkFrame):
    def __init__(self, parent, screenshot, on_click_callback, on_toggle_callback):
        super().__init__(
            parent,
            fg_color=COLORS['bg_secondary'],
            corner_radius=8,
            height=120
        )
        
        self.screenshot = screenshot
        self.on_click_callback = on_click_callback
        self.on_toggle_callback = on_toggle_callback
        
        self.pack_propagate(False)
        
        # 横並びレイアウト
        # チェックボックス
        self.checkbox = ctk.CTkCheckBox(
            self,
            text="",
            width=30,
            height=30,
            fg_color=COLORS['accent_green'],
            hover_color='#28a745',
            command=self.toggle
        )
        self.checkbox.pack(side='left', padx=10)
        
        if screenshot.selected:
            self.checkbox.select()
        
        # サムネイルとタイムスタンプのフレーム
        content_frame = ctk.CTkFrame(self, fg_color='transparent')
        content_frame.pack(side='left', fill='both', expand=True, padx=(0, 10))
        
        # サムネイル
        self.load_thumbnail(content_frame)
        
        # タイムスタンプ
        minutes = int(screenshot.timestamp // 60)
        seconds = int(screenshot.timestamp % 60)
        time_label = ctk.CTkLabel(
            content_frame,
            text=f"{minutes:02d}:{seconds:02d}",
            font=FONTS['small'],
            text_color=COLORS['text_secondary']
        )
        time_label.pack(pady=(5, 10))
        
        # クリックイベント
        self.bind("<Button-1>", lambda e: self.on_click())
        content_frame.bind("<Button-1>", lambda e: self.on_click())
    
    def load_thumbnail(self, parent):
        """サムネイル読み込み"""
        try:
            # 絶対パスに変換
            if not os.path.isabs(self.screenshot.path):
                abs_path = os.path.abspath(self.screenshot.path)
            else:
                abs_path = self.screenshot.path
            
            img = Image.open(abs_path)
            
            # RGBモードに変換
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            # リサイズ
            img.thumbnail((300, 80), Image.Resampling.LANCZOS)
            
            # CTkImageで表示
            photo = ctk.CTkImage(
                light_image=img,
                dark_image=img,
                size=img.size
            )
            
            img_label = ctk.CTkLabel(parent, image=photo, text="")
            img_label.image = photo
            img_label.pack(pady=(10, 0))
            
            # クリックイベント
            img_label.bind("<Button-1>", lambda e: self.on_click())
        except Exception as e:
            print(f"Failed to load thumbnail: {e}")
    
    def toggle(self):
        """選択切り替え"""
        self.on_toggle_callback(self.screenshot.id)
    
    def on_click(self):
        """クリック時"""
        self.on_click_callback(self.screenshot.timestamp)
