"""音声録音"""

import sounddevice as sd
import numpy as np
import wave
import threading


class AudioRecorder:
    def __init__(self):
        self.is_recording = False
        self.frames = []
        self.samplerate = 44100
        self.channels = 1  # モノラル（ステレオ非対応マイク対策）
        self.thread = None
        self.output_path = None
    
    def start_recording(self, output_path):
        """音声録音開始"""
        self.is_recording = True
        self.frames = []
        self.output_path = output_path
        
        # 別スレッドで録音
        self.thread = threading.Thread(target=self._record)
        self.thread.start()
        
        print(f'Audio recording started: {output_path}')
    
    def _record(self):
        """録音処理（別スレッド）"""
        try:
            with sd.InputStream(
                samplerate=self.samplerate,
                channels=self.channels,
                callback=self._audio_callback
            ):
                while self.is_recording:
                    sd.sleep(100)
        except Exception as e:
            print(f'Audio recording error: {e}')
    
    def _audio_callback(self, indata, frames, time, status):
        """音声データコールバック"""
        if status:
            print(f"Audio status: {status}")
        if self.is_recording:
            self.frames.append(indata.copy())
    
    def stop_recording(self):
        """音声録音停止"""
        self.is_recording = False
        if self.thread:
            self.thread.join()
        
        # WAVファイルとして保存
        self._save_wav()
        
        print(f'Audio recording stopped: {self.output_path}')
    
    def _save_wav(self):
        """WAVファイル保存"""
        if not self.frames or not self.output_path:
            return
        
        try:
            audio_data = np.concatenate(self.frames, axis=0)
            
            with wave.open(self.output_path, 'wb') as wf:
                wf.setnchannels(self.channels)
                wf.setsampwidth(2)  # 16-bit
                wf.setframerate(self.samplerate)
                wf.writeframes((audio_data * 32767).astype(np.int16).tobytes())
            
            print(f'Audio saved: {self.output_path}')
        except Exception as e:
            print(f'Failed to save audio: {e}')
