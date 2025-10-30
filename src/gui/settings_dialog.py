"""設定ダイアログ"""

import customtkinter as ctk
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from gui.theme import COLORS, FONTS
from config.config_manager import ConfigManager


class SettingsDialog(ctk.CTkToplevel):
    def __init__(self, parent):
        super().__init__(parent)
        
        self.config_manager = ConfigManager()
        
        # ウィンドウ設定
        self.title("Settings")
        self.geometry("650x500")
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
            text="Settings",
            font=FONTS['title'],
            text_color=COLORS['text_primary']
        )
        title.pack(pady=20)
        
        # スクロール可能なコンテンツフレーム
        content_frame = ctk.CTkScrollableFrame(
            self,
            fg_color='transparent'
        )
        content_frame.pack(fill='both', expand=True, padx=20, pady=(0, 20))
        
        # Click Offset設定
        offset_frame = ctk.CTkFrame(content_frame, fg_color=COLORS['bg_secondary'])
        offset_frame.pack(fill='x', padx=40, pady=20)
        
        offset_label = ctk.CTkLabel(
            offset_frame,
            text="Click Offset",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        offset_label.pack(pady=(20, 10))
        
        # スライダー
        self.offset_slider = ctk.CTkSlider(
            offset_frame,
            from_=-1.0,
            to=0.0,
            number_of_steps=10,
            command=self.on_slider_change
        )
        self.offset_slider.pack(fill='x', padx=20, pady=10)
        
        # 現在値表示
        self.offset_value_label = ctk.CTkLabel(
            offset_frame,
            text="",
            font=FONTS['body'],
            text_color=COLORS['text_secondary']
        )
        self.offset_value_label.pack(pady=5)
        
        # 説明
        description = ctk.CTkLabel(
            offset_frame,
            text="Adjust screenshot timing for auto-detected clicks\n(negative = before click)",
            font=FONTS['small'],
            text_color=COLORS['text_secondary']
        )
        description.pack(pady=(10, 20))
        
        # Video Quality設定
        quality_frame = ctk.CTkFrame(content_frame, fg_color=COLORS['bg_secondary'])
        quality_frame.pack(fill='x', padx=40, pady=20)
        
        quality_label = ctk.CTkLabel(
            quality_frame,
            text="Video Quality",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        quality_label.pack(pady=(20, 10))
        
        # ラジオボタン
        self.quality_var = ctk.StringVar(value=self.config_manager.get_video_quality())
        
        standard_radio = ctk.CTkRadioButton(
            quality_frame,
            text="Standard (recommended)",
            variable=self.quality_var,
            value="standard",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        standard_radio.pack(pady=5, padx=20, anchor='w')
        
        high_radio = ctk.CTkRadioButton(
            quality_frame,
            text="High Quality",
            variable=self.quality_var,
            value="high",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        high_radio.pack(pady=5, padx=20, anchor='w')
        
        # 説明
        quality_description = ctk.CTkLabel(
            quality_frame,
            text="Standard: H.264, 30fps (balanced)\nHigh Quality: H.264, 60fps (larger file size)",
            font=FONTS['small'],
            text_color=COLORS['text_secondary']
        )
        quality_description.pack(pady=(10, 20))
        
        # Recording Settings
        recording_frame = ctk.CTkFrame(content_frame, fg_color=COLORS['bg_secondary'])
        recording_frame.pack(fill='x', padx=40, pady=20)
        
        recording_label = ctk.CTkLabel(
            recording_frame,
            text="Recording Settings",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        recording_label.pack(pady=(20, 10))
        
        # Record Audio
        self.record_audio_checkbox = ctk.CTkCheckBox(
            recording_frame,
            text="Record Audio",
            font=FONTS['body']
        )
        self.record_audio_checkbox.pack(pady=10)
        
        # 説明
        audio_description = ctk.CTkLabel(
            recording_frame,
            text="Record audio from system default microphone",
            font=FONTS['small'],
            text_color=COLORS['text_secondary']
        )
        audio_description.pack(pady=(10, 20))
        
        # Highlight Settings
        highlight_frame = ctk.CTkFrame(content_frame, fg_color=COLORS['bg_secondary'])
        highlight_frame.pack(fill='x', padx=40, pady=20)
        
        highlight_label = ctk.CTkLabel(
            highlight_frame,
            text="Highlight Settings",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        highlight_label.pack(pady=(20, 10))
        
        # Color
        color_row = ctk.CTkFrame(highlight_frame, fg_color='transparent')
        color_row.pack(fill='x', padx=20, pady=10)
        
        color_label = ctk.CTkLabel(
            color_row,
            text="Color:",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        color_label.pack(side='left', padx=(0, 10))
        
        self.color_entry = ctk.CTkEntry(color_row, width=100)
        self.color_entry.pack(side='left', padx=(0, 10))
        self.color_entry.bind('<KeyRelease>', self.update_color_preview)
        
        # 色プレビュー
        self.color_preview = ctk.CTkFrame(color_row, width=30, height=30, corner_radius=5)
        self.color_preview.pack(side='left')
        
        # Line Width
        line_width_row = ctk.CTkFrame(highlight_frame, fg_color='transparent')
        line_width_row.pack(fill='x', padx=20, pady=10)
        
        line_width_label = ctk.CTkLabel(
            line_width_row,
            text="Line Width:",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        line_width_label.pack(side='left', padx=(0, 10))
        
        self.line_width_slider = ctk.CTkSlider(
            line_width_row,
            from_=1,
            to=10,
            number_of_steps=9,
            command=self.on_line_width_change
        )
        self.line_width_slider.pack(side='left', fill='x', expand=True, padx=(0, 10))
        
        self.line_width_value = ctk.CTkLabel(
            line_width_row,
            text="3 pt",
            font=FONTS['body'],
            text_color=COLORS['text_secondary']
        )
        self.line_width_value.pack(side='left')
        
        # Width
        width_row = ctk.CTkFrame(highlight_frame, fg_color='transparent')
        width_row.pack(fill='x', padx=20, pady=10)
        
        width_label = ctk.CTkLabel(
            width_row,
            text="Width:",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        width_label.pack(side='left', padx=(0, 10))
        
        self.width_slider = ctk.CTkSlider(
            width_row,
            from_=1,
            to=20,
            number_of_steps=19,
            command=self.on_width_change
        )
        self.width_slider.pack(side='left', fill='x', expand=True, padx=(0, 10))
        
        self.width_value = ctk.CTkLabel(
            width_row,
            text="5 %",
            font=FONTS['body'],
            text_color=COLORS['text_secondary']
        )
        self.width_value.pack(side='left')
        
        # Height
        height_row = ctk.CTkFrame(highlight_frame, fg_color='transparent')
        height_row.pack(fill='x', padx=20, pady=10)
        
        height_label = ctk.CTkLabel(
            height_row,
            text="Height:",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        height_label.pack(side='left', padx=(0, 10))
        
        self.height_slider = ctk.CTkSlider(
            height_row,
            from_=1,
            to=20,
            number_of_steps=19,
            command=self.on_height_change
        )
        self.height_slider.pack(side='left', fill='x', expand=True, padx=(0, 10))
        
        self.height_value = ctk.CTkLabel(
            height_row,
            text="5 %",
            font=FONTS['body'],
            text_color=COLORS['text_secondary']
        )
        self.height_value.pack(side='left')
        
        # Size (削除)
        # Fill
        self.fill_checkbox = ctk.CTkCheckBox(
            highlight_frame,
            text="Fill (Transparent)",
            font=FONTS['body']
        )
        self.fill_checkbox.pack(pady=10)
        
        # AWS Settings
        aws_frame = ctk.CTkFrame(content_frame, fg_color=COLORS['bg_secondary'])
        aws_frame.pack(fill='x', padx=40, pady=20)
        
        aws_label = ctk.CTkLabel(
            aws_frame,
            text="AWS Settings",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        aws_label.pack(pady=(20, 10))
        
        # Region
        region_row = ctk.CTkFrame(aws_frame, fg_color='transparent')
        region_row.pack(fill='x', padx=20, pady=10)
        
        region_label = ctk.CTkLabel(
            region_row,
            text="Region:",
            font=FONTS['body'],
            width=100
        )
        region_label.pack(side='left', padx=(0, 10))
        
        self.aws_region_dropdown = ctk.CTkOptionMenu(
            region_row,
            values=['ap-northeast-1', 'us-east-1', 'us-west-2', 'eu-west-1']
        )
        self.aws_region_dropdown.pack(side='left')
        
        # Profile
        profile_row = ctk.CTkFrame(aws_frame, fg_color='transparent')
        profile_row.pack(fill='x', padx=20, pady=10)
        
        profile_label = ctk.CTkLabel(
            profile_row,
            text="Profile:",
            font=FONTS['body'],
            width=100
        )
        profile_label.pack(side='left', padx=(0, 10))
        
        self.aws_profile_entry = ctk.CTkEntry(
            profile_row,
            placeholder_text="default"
        )
        self.aws_profile_entry.pack(side='left', fill='x', expand=True)
        
        # S3 Bucket
        bucket_row = ctk.CTkFrame(aws_frame, fg_color='transparent')
        bucket_row.pack(fill='x', padx=20, pady=(10, 20))
        
        bucket_label = ctk.CTkLabel(
            bucket_row,
            text="S3 Bucket:",
            font=FONTS['body'],
            width=100
        )
        bucket_label.pack(side='left', padx=(0, 10))
        
        self.aws_bucket_entry = ctk.CTkEntry(
            bucket_row,
            placeholder_text="my-transcribe-bucket"
        )
        self.aws_bucket_entry.pack(side='left', fill='x', expand=True)
        
        # 現在の設定を読み込み
        self.load_settings()
        
        # ボタン
        button_frame = ctk.CTkFrame(self, fg_color='transparent')
        button_frame.pack(pady=20)
        
        save_button = ctk.CTkButton(
            button_frame,
            text="Save",
            width=150,
            fg_color=COLORS['accent_blue'],
            hover_color='#0051d5',
            command=self.save
        )
        save_button.pack(side='left', padx=10)
        
        cancel_button = ctk.CTkButton(
            button_frame,
            text="Cancel",
            width=150,
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=self.destroy
        )
        cancel_button.pack(side='left', padx=10)
    
    def on_slider_change(self, value):
        """スライダー変更時"""
        self.offset_value_label.configure(text=f"Current: {value:.1f}s")
    
    def on_line_width_change(self, value):
        """Line Widthスライダー変更時"""
        self.line_width_value.configure(text=f"{int(value)} pt")
    
    def on_width_change(self, value):
        """Widthスライダー変更時"""
        self.width_value.configure(text=f"{int(value)} %")
    
    def on_height_change(self, value):
        """Heightスライダー変更時"""
        self.height_value.configure(text=f"{int(value)} %")
    
    def update_color_preview(self, event=None):
        """色プレビュー更新"""
        import re
        color = self.color_entry.get()
        pattern = r'^#[0-9A-Fa-f]{6}$'
        if re.match(pattern, color):
            self.color_preview.configure(fg_color=color)
        else:
            self.color_preview.configure(fg_color='gray')
    
    def load_settings(self):
        """設定読み込み"""
        # Click Offset
        offset = self.config_manager.get_click_offset()
        self.offset_slider.set(offset)
        self.offset_value_label.configure(text=f"Current: {offset:.1f}s")
        
        # Video Quality
        quality = self.config_manager.get_video_quality()
        self.quality_var.set(quality)
        
        # Record Audio
        record_audio = self.config_manager.get_record_audio()
        if record_audio:
            self.record_audio_checkbox.select()
        
        # Highlight Settings
        highlight = self.config_manager.get_highlight_settings()
        self.color_entry.insert(0, highlight['color'])
        self.update_color_preview()
        self.line_width_slider.set(highlight['line_width'])
        self.line_width_value.configure(text=f"{highlight['line_width']} pt")
        self.width_slider.set(highlight.get('width_percent', 5))
        self.width_value.configure(text=f"{highlight.get('width_percent', 5)} %")
        self.height_slider.set(highlight.get('height_percent', 5))
        self.height_value.configure(text=f"{highlight.get('height_percent', 5)} %")
        if highlight['fill']:
            self.fill_checkbox.select()
        
        # AWS Settings
        aws = self.config_manager.get_aws_settings()
        self.aws_region_dropdown.set(aws.get('region', 'ap-northeast-1'))
        self.aws_profile_entry.insert(0, aws.get('profile', 'default'))
        self.aws_bucket_entry.insert(0, aws.get('s3_bucket', ''))
    
    def save(self):
        """保存"""
        # Click Offset
        offset = self.offset_slider.get()
        self.config_manager.set_click_offset(offset)
        
        # Video Quality
        quality = self.quality_var.get()
        self.config_manager.set_video_quality(quality)
        
        # Record Audio
        record_audio = self.record_audio_checkbox.get()
        self.config_manager.set_record_audio(record_audio)
        
        # Highlight Settings
        import re
        color = self.color_entry.get()
        pattern = r'^#[0-9A-Fa-f]{6}$'
        if not re.match(pattern, color):
            color = '#FF0000'  # デフォルト値
        
        highlight_settings = {
            'color': color,
            'line_width': int(self.line_width_slider.get()),
            'width_percent': int(self.width_slider.get()),
            'height_percent': int(self.height_slider.get()),
            'fill': self.fill_checkbox.get()
        }
        self.config_manager.set_highlight_settings(highlight_settings)
        
        # AWS Settings
        aws_settings = {
            'region': self.aws_region_dropdown.get(),
            'profile': self.aws_profile_entry.get() or 'default',
            's3_bucket': self.aws_bucket_entry.get()
        }
        self.config_manager.set_aws_settings(aws_settings)
        
        self.destroy()
