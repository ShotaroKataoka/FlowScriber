"""音声抽出"""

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
            # 出力ディレクトリ作成
            os.makedirs(os.path.dirname(audio_path), exist_ok=True)
            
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
