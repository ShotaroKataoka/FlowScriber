"""Agentic Export画面"""

import customtkinter as ctk
import sys
import os
import threading

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from gui.theme import COLORS, FONTS
from processor.audio_extractor import AudioExtractor
from services.transcribe_service import TranscribeService
from processor.ppt_generator import PPTGenerator
from config.config_manager import ConfigManager


class AgenticExportView(ctk.CTkFrame):
    def __init__(self, parent, session):
        super().__init__(parent)
        self.session = session
        self.config_manager = ConfigManager()
        self.configure(fg_color=COLORS['bg_primary'])
        
        self.create_widgets()
    
    def create_widgets(self):
        """ウィジェット作成"""
        # タイトル
        title = ctk.CTkLabel(
            self,
            text="Agentic Export",
            font=FONTS['title'],
            text_color=COLORS['text_primary']
        )
        title.pack(pady=20)
        
        # 説明
        description = ctk.CTkLabel(
            self,
            text="AI-Powered Export Features",
            font=FONTS['body'],
            text_color=COLORS['text_secondary']
        )
        description.pack(pady=10)
        
        # 機能選択フレーム
        features_frame = ctk.CTkFrame(self, fg_color=COLORS['bg_secondary'])
        features_frame.pack(fill='x', padx=40, pady=20)
        
        # Transcribe Audio
        self.transcribe_checkbox = ctk.CTkCheckBox(
            features_frame,
            text="📝 Transcribe Audio\n   Convert speech to text",
            font=FONTS['body']
        )
        self.transcribe_checkbox.pack(pady=10, padx=20, anchor='w')
        self.transcribe_checkbox.select()
        
        # Generate Descriptions（将来実装）
        self.generate_desc_checkbox = ctk.CTkCheckBox(
            features_frame,
            text="🤖 Generate Descriptions (Coming Soon)\n   AI-generated slide descriptions",
            font=FONTS['body'],
            state='disabled'
        )
        self.generate_desc_checkbox.pack(pady=10, padx=20, anchor='w')
        
        # Translate（将来実装）
        self.translate_checkbox = ctk.CTkCheckBox(
            features_frame,
            text="🌐 Translate (Coming Soon)\n   Translate to multiple languages",
            font=FONTS['body'],
            state='disabled'
        )
        self.translate_checkbox.pack(pady=10, padx=20, anchor='w')
        
        # AWS設定フレーム
        aws_frame = ctk.CTkFrame(self, fg_color=COLORS['bg_secondary'])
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
        
        self.region_dropdown = ctk.CTkOptionMenu(
            region_row,
            values=['ap-northeast-1', 'us-east-1', 'us-west-2', 'eu-west-1']
        )
        self.region_dropdown.pack(side='left')
        self.region_dropdown.set('ap-northeast-1')
        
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
        
        self.profile_entry = ctk.CTkEntry(
            profile_row,
            placeholder_text="default"
        )
        self.profile_entry.pack(side='left', fill='x', expand=True)
        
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
        
        self.bucket_entry = ctk.CTkEntry(
            bucket_row,
            placeholder_text="my-transcribe-bucket"
        )
        self.bucket_entry.pack(side='left', fill='x', expand=True)
        
        # 設定から読み込み
        aws_settings = self.config_manager.get_aws_settings()
        self.region_dropdown.set(aws_settings.get('region', 'ap-northeast-1'))
        self.profile_entry.insert(0, aws_settings.get('profile', 'default'))
        if aws_settings.get('s3_bucket'):
            self.bucket_entry.insert(0, aws_settings['s3_bucket'])
        
        # 実行ボタン
        self.execute_button = ctk.CTkButton(
            self,
            text="Execute",
            width=200,
            height=50,
            font=FONTS['button'],
            fg_color=COLORS['accent_blue'],
            hover_color='#0051d5',
            command=self.execute_agentic_export
        )
        self.execute_button.pack(pady=20)
        
        # 進捗フレーム
        self.progress_frame = ctk.CTkFrame(self, fg_color=COLORS['bg_secondary'])
        
        self.progress_label = ctk.CTkLabel(
            self.progress_frame,
            text="Progress:",
            font=FONTS['body']
        )
        self.progress_label.pack(pady=10)
        
        self.progress_bar = ctk.CTkProgressBar(
            self.progress_frame,
            width=400
        )
        self.progress_bar.pack(pady=10)
        self.progress_bar.set(0)
        
        self.status_label = ctk.CTkLabel(
            self.progress_frame,
            text="",
            font=FONTS['body'],
            text_color=COLORS['text_secondary']
        )
        self.status_label.pack(pady=10)
    
    def execute_agentic_export(self):
        """Agentic Export実行"""
        # バリデーション
        if not self.bucket_entry.get():
            self.show_error("Please enter S3 bucket name")
            return
        
        # 進捗フレーム表示（即座に）
        self.progress_frame.pack(fill='x', padx=40, pady=20)
        self.progress_bar.set(0)
        self.status_label.configure(text="Starting...")
        self.execute_button.configure(state='disabled')
        
        # 別スレッドで実行
        threading.Thread(target=self._execute, daemon=True).start()
    
    def _execute(self):
        """実行処理"""
        try:
            # Transcribe Audio
            if self.transcribe_checkbox.get():
                # transcript.jsonが既に存在するかチェック
                transcript_path = os.path.join(
                    os.path.dirname(self.session.video_path),
                    'transcript.json'
                )
                
                if os.path.exists(transcript_path):
                    self.update_progress(0.9, "Transcript already exists, skipping...")
                    print(f'Transcript already exists: {transcript_path}')
                    
                    # セッションに追加（まだ追加されていない場合）
                    if not self.session.transcript_path:
                        self.session.transcript_path = transcript_path
                        from storage.session_manager import SessionManager
                        session_manager = SessionManager()
                        session_manager.save_session(self.session)
                else:
                    self.update_progress(0.1, "Extracting audio...")
                    
                    # 音声抽出
                    audio_path = self.session.video_path.replace('.mp4', '_audio.m4a')
                    extractor = AudioExtractor()
                    if not extractor.extract_audio(self.session.video_path, audio_path):
                        raise Exception("Audio extraction failed")
                    
                    self.update_progress(0.3, "Uploading to S3...")
                    
                    # S3アップロード
                    region = self.region_dropdown.get()
                    profile = self.profile_entry.get() or 'default'
                    bucket = self.bucket_entry.get()
                    
                    transcribe_service = TranscribeService(region, profile)
                    object_key = f'audio/{self.session.id}.m4a'
                    s3_uri = transcribe_service.upload_to_s3(audio_path, bucket, object_key)
                    
                    self.update_progress(0.5, "Starting transcription job...")
                    
                    # Transcribeジョブ開始（タイムスタンプで一意化）
                    import time
                    timestamp = int(time.time())
                    job_name = f'flowscriber-{self.session.id}-{timestamp}'
                    transcribe_service.start_transcription_job(job_name, s3_uri)
                    
                    self.update_progress(0.6, "Waiting for transcription...")
                    
                    # 完了待ち
                    job = transcribe_service.wait_for_transcription(
                        job_name,
                        callback=lambda status: self.update_progress(0.7, f"Status: {status}")
                    )
                    
                    self.update_progress(0.8, "Downloading transcript...")
                    
                    # 結果取得
                    transcript_uri = job['Transcript']['TranscriptFileUri']
                    transcript_data = transcribe_service.get_transcript(transcript_uri)
                    
                    # 文字起こし結果を保存
                    import json
                    with open(transcript_path, 'w', encoding='utf-8') as f:
                        json.dump(transcript_data, f, ensure_ascii=False, indent=2)
                    print(f'Transcript saved: {transcript_path}')
                    
                    # セッションに追加
                    self.session.transcript_path = transcript_path
                    from storage.session_manager import SessionManager
                    session_manager = SessionManager()
                    session_manager.save_session(self.session)
                    
                    # S3の音声ファイル削除
                    self.update_progress(0.85, "Cleaning up S3...")
                    transcribe_service.delete_from_s3(bucket, object_key)
                    
                    # 一時ファイル削除
                    if os.path.exists(audio_path):
                        os.remove(audio_path)
            
            self.update_progress(1.0, "Completed!")
            
            # 完了後、ボタンを有効化
            self.after(2000, lambda: self.execute_button.configure(state='normal'))
            
        except Exception as e:
            self.update_progress(0, f"Error: {e}")
            self.after(0, lambda: self.execute_button.configure(state='normal'))
    
    def update_progress(self, value, status):
        """進捗更新"""
        self.after(0, lambda: self.progress_bar.set(value))
        self.after(0, lambda: self.status_label.configure(text=status))
    
    def show_error(self, message):
        """エラーメッセージ表示"""
        dialog = ctk.CTkToplevel(self)
        dialog.title("Error")
        dialog.geometry("400x150")
        
        label = ctk.CTkLabel(
            dialog,
            text=message,
            font=FONTS['body']
        )
        label.pack(pady=30)
        
        button = ctk.CTkButton(
            dialog,
            text="OK",
            command=dialog.destroy
        )
        button.pack(pady=10)
