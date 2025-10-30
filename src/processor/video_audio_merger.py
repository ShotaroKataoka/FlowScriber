"""動画と音声の結合"""

import subprocess
import os


class VideoAudioMerger:
    def merge(self, video_path, audio_path, output_path):
        """動画と音声を結合
        
        Args:
            video_path: 動画ファイルパス
            audio_path: 音声ファイルパス
            output_path: 出力ファイルパス
        
        Returns:
            bool: 成功した場合True
        """
        try:
            # ffmpegで結合
            cmd = [
                'ffmpeg',
                '-i', video_path,
                '-i', audio_path,
                '-c:v', 'copy',
                '-c:a', 'aac',
                '-strict', 'experimental',
                output_path,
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
            
            print(f'Video and audio merged: {output_path}')
            return True
        
        except FileNotFoundError:
            print("ffmpeg not found. Please install ffmpeg.")
            return False
        except Exception as e:
            print(f"Merge failed: {e}")
            return False
