"""動画プレーヤーコンポーネント"""

import customtkinter as ctk
import cv2
from PIL import Image
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../..'))

from gui.theme import COLORS, FONTS


class VideoPlayer(ctk.CTkFrame):
    def __init__(self, parent, video_path, on_add_screenshot=None):
        super().__init__(parent, fg_color=COLORS['bg_primary'])
        
        self.video_path = video_path
        self.cap = cv2.VideoCapture(video_path)
        self.on_add_screenshot = on_add_screenshot
        
        if not self.cap.isOpened():
            raise Exception(f"Failed to open video: {video_path}")
        
        # 動画情報
        self.fps = self.cap.get(cv2.CAP_PROP_FPS)
        self.total_frames = int(self.cap.get(cv2.CAP_PROP_FRAME_COUNT))
        self.duration = self.total_frames / self.fps
        
        # 再生状態
        self.current_frame = 0
        self.is_playing = False
        self.playback_speed = 1.0
        
        # UI構築
        self.create_widgets()
        
        # 最初のフレームを表示
        self.show_current_frame()
    
    def create_widgets(self):
        """ウィジェット作成"""
        # 動画表示エリア
        self.video_canvas = ctk.CTkLabel(
            self,
            text="",
            fg_color=COLORS['bg_secondary']
        )
        self.video_canvas.pack(fill='both', expand=True, padx=20, pady=(20, 10))
        
        # コントロールバー
        control_frame = ctk.CTkFrame(self, fg_color='transparent')
        control_frame.pack(fill='x', padx=20, pady=(0, 20))
        
        # 再生/一時停止ボタン
        self.play_button = ctk.CTkButton(
            control_frame,
            text="▶",
            width=60,
            height=40,
            font=('SF Pro Display', 20),
            fg_color=COLORS['accent_blue'],
            hover_color='#0051d5',
            command=self.toggle_play
        )
        self.play_button.pack(side='left', padx=(0, 10))
        
        # Add Screenshotボタン
        if self.on_add_screenshot:
            add_button = ctk.CTkButton(
                control_frame,
                text="📸",
                width=60,
                height=40,
                font=('SF Pro Display', 20),
                fg_color=COLORS['accent_blue'],
                hover_color='#0051d5',
                command=self.on_add_screenshot
            )
            add_button.pack(side='left', padx=(0, 10))
        
        # シークバーと時刻のフレーム
        seek_frame = ctk.CTkFrame(control_frame, fg_color='transparent')
        seek_frame.pack(side='left', fill='x', expand=True, padx=(0, 10))
        
        # シークバー
        self.seekbar = ctk.CTkSlider(
            seek_frame,
            from_=0,
            to=self.total_frames - 1,
            command=self.on_seek
        )
        self.seekbar.set(0)
        self.seekbar.pack(fill='x', pady=(0, 5))
        
        # 時刻表示
        self.time_label = ctk.CTkLabel(
            seek_frame,
            text="00:00 / 00:00",
            font=FONTS['small'],
            text_color=COLORS['text_secondary']
        )
        self.time_label.pack()
        
        # 速度選択
        self.speed_selector = ctk.CTkOptionMenu(
            control_frame,
            values=["0.5x", "1x", "1.5x", "2x"],
            width=80,
            fg_color=COLORS['bg_secondary'],
            button_color=COLORS['accent_blue'],
            button_hover_color='#0051d5',
            command=self.on_speed_change
        )
        self.speed_selector.set("1x")
        self.speed_selector.pack(side='left')
        
        self.update_time_label()
    
    def toggle_play(self):
        """再生/一時停止切り替え"""
        if self.is_playing:
            self.pause()
        else:
            self.play()
    
    def play(self):
        """再生開始"""
        self.is_playing = True
        self.play_button.configure(text="■")
        self.update_frame()
    
    def pause(self):
        """一時停止"""
        self.is_playing = False
        self.play_button.configure(text="▶")
    
    def update_frame(self):
        """フレーム更新"""
        if self.is_playing and self.current_frame < self.total_frames - 1:
            self.current_frame += 1
            self.cap.set(cv2.CAP_PROP_POS_FRAMES, self.current_frame)
            self.show_current_frame()
            
            # シークバー更新
            self.seekbar.set(self.current_frame)
            self.update_time_label()
            
            # 再生速度に応じた更新間隔
            delay = int(1000 / (self.fps * self.playback_speed))
            self.after(delay, self.update_frame)
        else:
            # 動画終了
            self.pause()
    
    def show_current_frame(self):
        """現在のフレームを表示"""
        ret, frame = self.cap.read()
        if ret:
            # BGRからRGBに変換
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # PIL Imageに変換
            img = Image.fromarray(frame_rgb)
            
            # RGBモードに変換（Python 3.12対応）
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            # リサイズ（アスペクト比維持）
            img.thumbnail((800, 600), Image.Resampling.LANCZOS)
            
            # CTkImageで表示
            photo = ctk.CTkImage(
                light_image=img,
                dark_image=img,
                size=img.size
            )
            
            self.video_canvas.configure(image=photo)
            self.video_canvas.image = photo  # 参照保持
    
    def on_seek(self, value):
        """シークバー操作"""
        frame_number = int(value)
        self.seek(frame_number)
    
    def seek(self, frame_number):
        """指定フレームに移動"""
        self.current_frame = frame_number
        self.cap.set(cv2.CAP_PROP_POS_FRAMES, frame_number)
        self.show_current_frame()
        self.seekbar.set(frame_number)  # シークバー更新
        self.update_time_label()
    
    def seek_to_time(self, timestamp):
        """指定時刻に移動"""
        frame_number = int(timestamp * self.fps)
        self.seek(frame_number)
        self.pause()
    
    def on_speed_change(self, speed_str):
        """再生速度変更"""
        speed_map = {
            "0.5x": 0.5,
            "1x": 1.0,
            "1.5x": 1.5,
            "2x": 2.0
        }
        self.playback_speed = speed_map[speed_str]
    
    def update_time_label(self):
        """時刻表示更新"""
        current_time = self.current_frame / self.fps
        total_time = self.duration
        
        current_min = int(current_time // 60)
        current_sec = int(current_time % 60)
        total_min = int(total_time // 60)
        total_sec = int(total_time % 60)
        
        self.time_label.configure(
            text=f"{current_min:02d}:{current_sec:02d} / {total_min:02d}:{total_sec:02d}"
        )
    
    def get_current_time(self):
        """現在の再生位置を取得（秒）"""
        return self.current_frame / self.fps if self.fps > 0 else 0
    
    def cleanup(self):
        """リソース解放"""
        if self.cap:
            self.cap.release()
