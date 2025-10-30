# Design: Agentic Export機能

## Workflow拡張

### models/workflow.py

```python
from enum import Enum

class Workflow(Enum):
    PROJECTS = "Projects"
    RECORD = "Record"
    SELECT = "Select"
    EXPORT = "Export"
    AGENTIC_EXPORT = "Agentic Export"  # 新規
```

### components/workflow_bar.py

```python
self.workflows = [
    Workflow.PROJECTS,
    Workflow.RECORD,
    Workflow.SELECT,
    Workflow.EXPORT,
    Workflow.AGENTIC_EXPORT  # 新規
]
```

## AgenticExportView作成

### 新規モジュール: `src/gui/agentic_export_view.py`

```python
import customtkinter as ctk
from gui.theme import COLORS, FONTS
from models.workflow import Workflow

class AgenticExportView(ctk.CTkFrame):
    def __init__(self, parent, session):
        super().__init__(parent)
        self.session = session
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
        self.transcribe_checkbox.pack(pady=10, padx=20)
        self.transcribe_checkbox.select()  # デフォルトでチェック
        
        # Generate Descriptions（将来実装）
        self.generate_desc_checkbox = ctk.CTkCheckBox(
            features_frame,
            text="🤖 Generate Descriptions (Coming Soon)\n   AI-generated slide descriptions",
            font=FONTS['body'],
            state='disabled'
        )
        self.generate_desc_checkbox.pack(pady=10, padx=20)
        
        # Translate（将来実装）
        self.translate_checkbox = ctk.CTkCheckBox(
            features_frame,
            text="🌐 Translate (Coming Soon)\n   Translate to multiple languages",
            font=FONTS['body'],
            state='disabled'
        )
        self.translate_checkbox.pack(pady=10, padx=20)
        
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
            font=FONTS['body']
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
            font=FONTS['body']
        )
        profile_label.pack(side='left', padx=(0, 10))
        
        self.profile_dropdown = ctk.CTkOptionMenu(
            profile_row,
            values=['default']
        )
        self.profile_dropdown.pack(side='left')
        self.profile_dropdown.set('default')
        
        # S3 Bucket
        bucket_row = ctk.CTkFrame(aws_frame, fg_color='transparent')
        bucket_row.pack(fill='x', padx=20, pady=10)
        
        bucket_label = ctk.CTkLabel(
            bucket_row,
            text="S3 Bucket:",
            font=FONTS['body']
        )
        bucket_label.pack(side='left', padx=(0, 10))
        
        self.bucket_entry = ctk.CTkEntry(
            bucket_row,
            placeholder_text="my-transcribe-bucket"
        )
        self.bucket_entry.pack(side='left', fill='x', expand=True)
        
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
        self.progress_frame.pack(fill='x', padx=40, pady=20)
        self.progress_frame.pack_forget()  # 初期は非表示
        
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
        # 進捗フレーム表示
        self.progress_frame.pack(fill='x', padx=40, pady=20)
        self.execute_button.configure(state='disabled')
        
        # 別スレッドで実行
        import threading
        threading.Thread(target=self._execute, daemon=True).start()
    
    def _execute(self):
        """実行処理"""
        try:
            # Transcribe Audio
            if self.transcribe_checkbox.get():
                self.update_progress(0.1, "Extracting audio...")
                # 音声抽出
                # ...
                
                self.update_progress(0.3, "Uploading to S3...")
                # S3アップロード
                # ...
                
                self.update_progress(0.5, "Starting transcription job...")
                # Transcribeジョブ開始
                # ...
                
                self.update_progress(0.7, "Waiting for transcription...")
                # 完了待ち
                # ...
                
                self.update_progress(0.9, "Generating PowerPoint...")
                # PowerPoint生成
                # ...
            
            self.update_progress(1.0, "Completed!")
            
            # 完了後、ボタンを有効化
            self.after(0, lambda: self.execute_button.configure(state='normal'))
            
        except Exception as e:
            self.update_progress(0, f"Error: {e}")
            self.after(0, lambda: self.execute_button.configure(state='normal'))
    
    def update_progress(self, value, status):
        """進捗更新"""
        self.after(0, lambda: self.progress_bar.set(value))
        self.after(0, lambda: self.status_label.configure(text=status))
```

## AudioExtractor作成

### 新規モジュール: `src/processor/audio_extractor.py`

```python
import subprocess
import os

class AudioExtractor:
    def extract_audio(self, video_path, audio_path):
        """動画から音声を抽出
        
        Args:
            video_path: 動画ファイルパス
            audio_path: 出力音声ファイルパス
        
        Returns:
            bool: 成功した場合True
        """
        try:
            cmd = [
                'ffmpeg',
                '-i', video_path,
                '-vn',  # 動画ストリームを無視
                '-acodec', 'copy',  # 音声をコピー（再エンコードなし）
                audio_path,
                '-y'  # 上書き
            ]
            
            result = subprocess.run(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )
            
            if result.returncode != 0:
                print(f"ffmpeg error: {result.stderr}")
                return False
            
            print(f'Audio extracted: {audio_path}')
            return True
        
        except FileNotFoundError:
            print("ffmpeg not found. Please install ffmpeg.")
            return False
        except Exception as e:
            print(f"Audio extraction failed: {e}")
            return False
```

## TranscribeService作成

### 新規モジュール: `src/services/transcribe_service.py`

```python
import boto3
import time
import requests

class TranscribeService:
    def __init__(self, region_name='ap-northeast-1', profile_name='default'):
        session = boto3.Session(profile_name=profile_name)
        self.s3_client = session.client('s3', region_name=region_name)
        self.transcribe_client = session.client('transcribe', region_name=region_name)
    
    def upload_to_s3(self, audio_path, bucket_name, object_key):
        """S3にアップロード"""
        try:
            self.s3_client.upload_file(audio_path, bucket_name, object_key)
            s3_uri = f's3://{bucket_name}/{object_key}'
            print(f'Uploaded to S3: {s3_uri}')
            return s3_uri
        except Exception as e:
            print(f'S3 upload failed: {e}')
            return None
    
    def start_transcription_job(self, job_name, media_uri, language_code='ja-JP'):
        """Transcribeジョブ開始"""
        try:
            response = self.transcribe_client.start_transcription_job(
                TranscriptionJobName=job_name,
                Media={'MediaFileUri': media_uri},
                MediaFormat='mp4',
                LanguageCode=language_code
            )
            print(f'Transcription job started: {job_name}')
            return response['TranscriptionJob']
        except Exception as e:
            print(f'Failed to start transcription job: {e}')
            return None
    
    def wait_for_transcription(self, job_name, callback=None):
        """Transcribeジョブ完了待ち"""
        while True:
            response = self.transcribe_client.get_transcription_job(
                TranscriptionJobName=job_name
            )
            job = response['TranscriptionJob']
            status = job['TranscriptionJobStatus']
            
            if callback:
                callback(status)
            
            if status == 'COMPLETED':
                return job
            elif status == 'FAILED':
                raise Exception(f"Transcription job failed: {job.get('FailureReason')}")
            
            time.sleep(5)
    
    def get_transcript(self, transcript_uri):
        """文字起こし結果取得"""
        try:
            response = requests.get(transcript_uri)
            response.raise_for_status()
            return response.json()
        except Exception as e:
            print(f'Failed to get transcript: {e}')
            return None
```

## PPTGenerator改修

### add_transcript_to_notes()追加

```python
def add_transcript_to_notes(self, prs, transcript_data, screenshots):
    """文字起こし結果をノート欄に追加
    
    Args:
        prs: Presentationオブジェクト
        transcript_data: Transcribe結果のJSON
        screenshots: Screenshotリスト
    """
    # タイムスタンプごとに文字起こしを分割
    transcript_segments = self._split_transcript_by_timestamp(
        transcript_data,
        [s.timestamp for s in screenshots]
    )
    
    # 各スライドのノート欄に追加
    for slide, segment in zip(prs.slides, transcript_segments):
        if segment:
            notes_slide = slide.notes_slide
            text_frame = notes_slide.notes_text_frame
            text_frame.text = segment

def _split_transcript_by_timestamp(self, transcript_data, timestamps):
    """タイムスタンプごとに文字起こしを分割"""
    # Transcribe結果から単語とタイムスタンプを取得
    items = transcript_data['results']['items']
    
    segments = []
    for i, ts in enumerate(timestamps):
        # 次のタイムスタンプまでの単語を抽出
        next_ts = timestamps[i + 1] if i + 1 < len(timestamps) else float('inf')
        
        words = []
        for item in items:
            if 'start_time' in item:
                start_time = float(item['start_time'])
                if ts <= start_time < next_ts:
                    words.append(item['alternatives'][0]['content'])
        
        segments.append(' '.join(words))
    
    return segments
```

## app.py改修

```python
def show_workflow(self, workflow: Workflow):
    # ...
    elif workflow == Workflow.AGENTIC_EXPORT:
        if self.current_project:
            from gui.agentic_export_view import AgenticExportView
            self.current_view = AgenticExportView(self, self.current_project)
    
    if self.current_view:
        self.current_view.pack(fill='both', expand=True)
    
    self.current_workflow = workflow
    self.workflow_bar.set_workflow(workflow)
```

## 依存関係追加

### pyproject.toml

```toml
dependencies = [
    "customtkinter>=5.2.1",
    "mss>=9.0.1",
    "opencv-python>=4.8.1.78",
    "pynput>=1.7.6",
    "pillow>=10.1.0",
    "python-pptx>=0.6.23",
    "sounddevice>=0.4.6",
    "numpy>=1.24.0",
    "boto3>=1.34.0",  # 新規
    "requests>=2.31.0",  # 新規
]
```

## データフロー

```
1. AgenticExportView
   ↓
2. AudioExtractor.extract_audio()
   - recording.mp4 → audio.m4a
   ↓
3. TranscribeService.upload_to_s3()
   - audio.m4a → s3://bucket/audio/session-id.m4a
   ↓
4. TranscribeService.start_transcription_job()
   - Amazon Transcribe
   ↓
5. TranscribeService.wait_for_transcription()
   - ポーリング（5秒ごと）
   ↓
6. TranscribeService.get_transcript()
   - JSON形式の文字起こし結果
   ↓
7. PPTGenerator.generate()
   - 通常のExportと同じ
   ↓
8. PPTGenerator.add_transcript_to_notes()
   - ノート欄に文字起こし追加
```
