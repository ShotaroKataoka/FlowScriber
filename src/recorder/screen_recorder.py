import time
import threading
import cv2
import mss
import numpy as np
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from config.config_manager import ConfigManager


class ScreenRecorder:
    def __init__(self):
        self.is_recording_flag = False
        self.start_time = 0
        self.output_path = ''
        self.recording_thread = None
        self.video_writer = None
        self.config_manager = ConfigManager()
        self.frame_timestamps = []

    def start_recording(self, output_path: str) -> None:
        """録画を開始"""
        self.output_path = output_path
        self.start_time = time.time()
        self.is_recording_flag = True
        self.frame_timestamps = []
        
        print(f'[DEBUG] ScreenRecorder: start_recording called at {self.start_time}')

        # 別スレッドで録画開始
        self.recording_thread = threading.Thread(target=self._record)
        self.recording_thread.start()

        print(f'Recording started: {output_path}')

    def _record(self) -> None:
        """録画処理（別スレッド）"""
        with mss.mss() as sct:
            # 最初のモニター（メインディスプレイ）を取得
            monitor = sct.monitors[1]
            
            # 品質設定取得
            quality = self.config_manager.get_video_quality()
            
            # VideoWriter設定
            try:
                fourcc = cv2.VideoWriter_fourcc(*'avc1')  # H.264
            except Exception as e:
                print(f"H.264 codec not available, falling back to mp4v: {e}")
                fourcc = cv2.VideoWriter_fourcc(*'mp4v')
            
            if quality == "high":
                fps = 60
            else:  # standard
                fps = 30
            
            width = monitor['width']
            height = monitor['height']

            self.video_writer = cv2.VideoWriter(
                self.output_path,
                fourcc,
                fps,
                (width, height)
            )

            frame_duration = 1.0 / fps

            while self.is_recording_flag:
                frame_start = time.time()

                # スクリーンキャプチャ
                screenshot = sct.grab(monitor)
                frame = np.array(screenshot)

                # BGRAからBGRに変換（mssはBGRA形式）
                frame = cv2.cvtColor(frame, cv2.COLOR_BGRA2BGR)
                
                # タイムスタンプ記録
                self.frame_timestamps.append(frame_start)

                # フレームを書き込み
                self.video_writer.write(frame)

                # フレームレート調整
                elapsed = time.time() - frame_start
                sleep_time = max(0, frame_duration - elapsed)
                time.sleep(sleep_time)

            # クリーンアップ
            if self.video_writer:
                self.video_writer.release()
                self.video_writer = None

        print('Recording stopped')

    def stop_recording(self) -> str:
        """録画を停止"""
        stop_time = time.time()
        elapsed = stop_time - self.start_time
        print(f'[DEBUG] ScreenRecorder: stop_recording called at {stop_time}, elapsed: {elapsed:.2f}s')
        
        self.is_recording_flag = False

        # スレッドの終了を待つ
        if self.recording_thread:
            print(f'[DEBUG] ScreenRecorder: waiting for recording thread to finish...')
            self.recording_thread.join()
            self.recording_thread = None
            print(f'[DEBUG] ScreenRecorder: recording thread finished')

        return self.output_path

    def is_recording(self) -> bool:
        """録画中かどうか"""
        return self.is_recording_flag

    def get_duration(self) -> float:
        """録画時間を取得（秒）"""
        if not self.is_recording_flag:
            return 0
        return time.time() - self.start_time
    
    def get_frame_timestamps(self) -> list:
        """フレームタイムスタンプを取得"""
        return self.frame_timestamps
