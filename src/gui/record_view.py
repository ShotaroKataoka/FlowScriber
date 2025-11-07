"""録画画面"""

import customtkinter as ctk
import sys
import os
import threading
import time

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from gui.theme import COLORS, FONTS
from recorder.screen_recorder import ScreenRecorder
from recorder.event_capture import EventCapture
from recorder.audio_recorder import AudioRecorder
from storage.session_manager import SessionManager
from processor.frame_extractor import FrameExtractor
from processor.video_audio_merger import VideoAudioMerger
from models.session import Screenshot
from utils.permissions import PermissionChecker
from config.config_manager import ConfigManager


class RecordView(ctk.CTkFrame):
    def __init__(self, parent, on_recording_complete=None, project_name=None, session_id=None):
        super().__init__(parent, fg_color=COLORS['bg_primary'])
        
        self.parent = parent
        self.app = parent  # Appインスタンスへの参照
        self.on_recording_complete = on_recording_complete
        self.project_name = project_name
        self.session_id = session_id  # 既存セッションID（録画再開用）
        self.is_recording = False
        self.start_time = 0
        self.click_count = 0
        
        # コア機能
        self.recorder = ScreenRecorder()
        self.event_capture = EventCapture()
        self.session_manager = SessionManager()
        self.config_manager = ConfigManager()
        self.session = None
        
        # UI構築
        self.create_widgets()
        
        # 権限チェック
        self.after(100, self.check_permissions)
    
    def check_permissions(self):
        """権限チェック"""
        permissions = PermissionChecker.check_all_permissions()
        if not all(permissions.values()):
            self.status_label.configure(text="⚠️ 権限が必要です")
            # TODO: エラーダイアログ表示
    
    def create_widgets(self):
        """ウィジェット作成"""
        # 中央配置用フレーム
        center_frame = ctk.CTkFrame(self, fg_color='transparent')
        center_frame.place(relx=0.5, rely=0.5, anchor='center')
        
        # タイトル
        title = ctk.CTkLabel(
            center_frame,
            text="FlowScriber",
            font=FONTS['title'],
            text_color=COLORS['text_primary']
        )
        title.pack(pady=(0, 40))
        
        # 録画ボタン
        self.record_button = ctk.CTkButton(
            center_frame,
            text="●",
            width=200,
            height=200,
            corner_radius=100,
            font=('SF Pro Display', 72),
            fg_color=COLORS['accent_red'],
            hover_color='#ff5247',
            command=self.toggle_recording
        )
        self.record_button.pack(pady=20)
        
        # 経過時間
        self.timer_label = ctk.CTkLabel(
            center_frame,
            text="00:00",
            font=FONTS['timer'],
            text_color=COLORS['text_primary']
        )
        self.timer_label.pack(pady=20)
        
        # クリック数
        self.click_label = ctk.CTkLabel(
            center_frame,
            text="📍 Clicks: 0",
            font=FONTS['body'],
            text_color=COLORS['text_secondary']
        )
        self.click_label.pack(pady=10)
        
        # ステータス
        self.status_label = ctk.CTkLabel(
            center_frame,
            text="⚫ Ready",
            font=FONTS['body'],
            text_color=COLORS['text_secondary']
        )
        self.status_label.pack(pady=10)
        
        # Record Audioチェックボックス
        self.record_audio_checkbox = ctk.CTkCheckBox(
            center_frame,
            text="🎤 Record Audio",
            font=FONTS['body']
        )
        self.record_audio_checkbox.pack(pady=10)
        
        # デフォルト値を設定から読み込み
        if self.config_manager.get_record_audio():
            self.record_audio_checkbox.select()
    
    def toggle_recording(self):
        """録画開始/停止"""
        if not self.is_recording:
            self.start_recording()
        else:
            self.stop_recording()
    
    def start_recording(self):
        """録画開始"""
        self.is_recording = True
        self.start_time = time.time()
        self.click_count = 0
        
        # セッション作成
        self.session = self.session_manager.create_session()
        
        # プロジェクト名設定
        if self.project_name:
            self.session.name = self.project_name
            self.session_manager.save_session(self.session)
        
        # アプリの録画状態を更新
        self.app.is_recording = True
        self.app.recording_session_id = self.session.id
        self.app.recording_project_name = self.project_name or self.session.id
        self.app.update_workflow_bar_state()
        
        # 録画開始
        print(f'[DEBUG] RecordView: Starting recording and event capture...')
        recording_start = time.time()
        self.recorder.start_recording(self.session.video_path)
        self.event_capture.start_capture()
        capture_start = time.time()
        print(f'[DEBUG] RecordView: Start time difference: {(capture_start - recording_start)*1000:.2f}ms')
        
        # 音声録音開始（チェックボックスの値を使用）
        self.audio_recorder = None
        if self.record_audio_checkbox.get():
            audio_path = self.session.video_path.replace('.mp4', '_audio.wav')
            self.audio_recorder = AudioRecorder()
            self.audio_recorder.start_recording(audio_path)
        
        # UI更新
        self.record_button.configure(text="■", fg_color='#666666')
        self.status_label.configure(text="🔴 Recording...")
        self.record_audio_checkbox.configure(state='disabled')  # 録画中は変更不可
        
        # タイマー開始
        self.update_timer()
        self.update_click_count()
    
    def stop_recording(self):
        """録画停止"""
        print(f"[DEBUG] stop_recording called at {time.time() - self.start_time:.2f}s")
        self.is_recording = False
        
        # UI更新
        self.record_button.configure(state='disabled')
        self.status_label.configure(text="⏳ Processing...")
        
        # 別スレッドで処理
        threading.Thread(target=self.process_recording, daemon=True).start()
    
    def process_recording(self):
        """録画処理"""
        print(f"[DEBUG] process_recording started")
        
        # 録画停止
        video_path = self.recorder.stop_recording()
        print(f"[DEBUG] Video recording stopped: {video_path}")
        
        events = self.event_capture.stop_capture()
        print(f"[DEBUG] Event capture stopped: {len(events)} events")
        if events:
            print(f"[DEBUG] First event: {events[0].timestamp:.2f}s")
            print(f"[DEBUG] Last event: {events[-1].timestamp:.2f}s")
        
        # 音声録音停止
        audio_path = None
        if self.audio_recorder:
            self.audio_recorder.stop_recording()
            audio_path = video_path.replace('.mp4', '_audio.wav')
        
        # 動画と音声を結合
        if audio_path and os.path.exists(audio_path):
            temp_video_path = video_path.replace('.mp4', '_temp.mp4')
            os.rename(video_path, temp_video_path)
            
            merger = VideoAudioMerger()
            success = merger.merge(temp_video_path, audio_path, video_path)
            
            if success:
                # 一時ファイル削除
                os.remove(temp_video_path)
                os.remove(audio_path)
            else:
                # 結合失敗時は元の動画を使用
                os.rename(temp_video_path, video_path)
                if os.path.exists(audio_path):
                    os.remove(audio_path)
        
        # セッション情報更新
        self.session.click_count = len(events)
        self.session.duration = time.time() - self.start_time
        
        # フレームタイムスタンプ保存
        frame_timestamps = self.recorder.get_frame_timestamps()
        session_dir = os.path.dirname(video_path)
        self.session_manager.save_frame_timestamps(session_dir, frame_timestamps)
        
        # イベント保存
        self.session_manager.save_events(self.session.events_path, events)
        
        # フレーム抽出
        if events:
            extractor = FrameExtractor()
            timestamps = [e.timestamp for e in events]
            
            # 動画の長さを確認
            import cv2
            cap = cv2.VideoCapture(video_path)
            fps = cap.get(cv2.CAP_PROP_FPS)
            frame_count = cap.get(cv2.CAP_PROP_FRAME_COUNT)
            video_duration = frame_count / fps if fps > 0 else 0
            cap.release()
            print(f"[DEBUG] Video duration: {video_duration:.2f}s, FPS: {fps}, Frames: {int(frame_count)}")
            
            # グローバルオフセット適用
            offset = self.config_manager.get_click_offset()
            adjusted_timestamps = [max(0, ts + offset) for ts in timestamps]
            print(f"[DEBUG] Offset: {offset}s")
            print(f"[DEBUG] Adjusted timestamps range: {min(adjusted_timestamps):.2f}s - {max(adjusted_timestamps):.2f}s")
            
            screenshots_dir = os.path.join(os.path.dirname(video_path), 'screenshots')
            
            # クリック位置を取得
            click_positions = [(e.x, e.y) for e in events]
            
            # フレームタイムスタンプ読み込み
            frame_timestamps_data = self.session_manager.load_frame_timestamps(session_dir)
            
            # フレームタイムスタンプがある場合は絶対時刻に変換
            if frame_timestamps_data:
                start_time = self.recorder.start_time
                absolute_timestamps = [start_time + ts for ts in adjusted_timestamps]
                print(f"[DEBUG] Converting to absolute timestamps (start: {start_time:.2f})")
            else:
                absolute_timestamps = adjusted_timestamps
            
            extracted_frames = extractor.extract_frames(
                video_path,
                absolute_timestamps,
                screenshots_dir,
                click_positions,
                frame_timestamps_data
            )
            
            # スクリーンショット情報追加
            for idx, (frame_data, event) in enumerate(zip(extracted_frames, events)):
                screenshot = Screenshot(
                    id=f'{idx + 1:04d}',
                    path=frame_data['path'],
                    timestamp=frame_data['video_timestamp'],  # 動画内のタイムスタンプを使用
                    selected=True,
                    click_position=frame_data['click_position']
                )
                self.session.screenshots.append(screenshot)
        
        # セッション保存
        self.session_manager.save_session(self.session)
        
        # アプリの録画状態をクリア
        self.app.is_recording = False
        self.app.recording_session_id = None
        self.app.recording_project_name = None
        
        # UI更新
        self.after(0, lambda: self.record_audio_checkbox.configure(state='normal'))
        
        # 録画完了コールバック
        if self.on_recording_complete:
            self.after(0, lambda: self.on_recording_complete(self.session))
    
    def update_timer(self):
        """タイマー更新"""
        if self.is_recording:
            elapsed = int(time.time() - self.start_time)
            minutes = elapsed // 60
            seconds = elapsed % 60
            self.timer_label.configure(text=f"{minutes:02d}:{seconds:02d}")
            self.after(1000, self.update_timer)
    
    def update_click_count(self):
        """クリック数更新"""
        if self.is_recording:
            current_count = len(self.event_capture.get_events())
            if current_count != self.click_count:
                self.click_count = current_count
                self.click_label.configure(text=f"📍 Clicks: {self.click_count}")
            self.after(100, self.update_click_count)
