import cv2
import os
from typing import List


class FrameExtractor:
    def extract_frames(
        self,
        video_path: str,
        timestamps: List[float],
        output_dir: str,
        click_positions: List[tuple] = None
    ) -> List[dict]:
        """動画から指定タイムスタンプのフレームを抽出
        
        Returns:
            List[dict]: [{'path': str, 'click_position': tuple}, ...]
        """
        os.makedirs(output_dir, exist_ok=True)

        # 動画を開く
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise Exception(f'Failed to open video: {video_path}')

        fps = cap.get(cv2.CAP_PROP_FPS)
        extracted_frames = []

        for idx, timestamp in enumerate(timestamps):
            # フレーム番号を計算
            frame_number = int(timestamp * fps)

            # フレームをシーク
            cap.set(cv2.CAP_PROP_POS_FRAMES, frame_number)

            # フレームを読み込み
            ret, frame = cap.read()
            if not ret:
                print(f'Failed to extract frame at {timestamp}s')
                continue

            # ファイル名を生成（4桁のゼロパディング）
            filename = f'{idx + 1:04d}.png'
            output_path = os.path.join(output_dir, filename)

            # PNG形式で保存
            cv2.imwrite(output_path, frame)
            
            # クリック位置を取得
            click_position = click_positions[idx] if click_positions and idx < len(click_positions) else None
            
            extracted_frames.append({
                'path': output_path,
                'click_position': click_position
            })

            print(f'Extracted frame {idx + 1}/{len(timestamps)}: {output_path}')

        cap.release()
        return extracted_frames

        print(f'Frame extraction completed: {len(extracted_paths)} frames')
        return extracted_paths
    
    def extract_frame(self, video_path: str, timestamp: float, output_path: str) -> bool:
        """指定タイムスタンプの単一フレームを抽出"""
        # 出力ディレクトリ作成
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        
        # 動画を開く
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise Exception(f'Failed to open video: {video_path}')
        
        fps = cap.get(cv2.CAP_PROP_FPS)
        frame_number = int(timestamp * fps)
        
        # フレームをシーク
        cap.set(cv2.CAP_PROP_POS_FRAMES, frame_number)
        
        # フレームを読み込み
        ret, frame = cap.read()
        cap.release()
        
        if not ret:
            print(f'Failed to extract frame at {timestamp}s')
            return False
        
        # PNG形式で保存
        cv2.imwrite(output_path, frame)
        print(f'Extracted frame at {timestamp}s: {output_path}')
        return True
