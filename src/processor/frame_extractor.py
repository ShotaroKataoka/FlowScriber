import cv2
import os
from typing import List


class FrameExtractor:
    def extract_frames(
        self,
        video_path: str,
        timestamps: List[float],
        output_dir: str,
        click_positions: List[tuple] = None,
        frame_timestamps: List[float] = None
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
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        video_duration = total_frames / fps if fps > 0 else 0
        
        print(f'[DEBUG] FrameExtractor: Video info - Duration: {video_duration:.2f}s, FPS: {fps}, Total frames: {total_frames}')
        print(f'[DEBUG] FrameExtractor: Extracting {len(timestamps)} frames')
        
        # フレームタイムスタンプの使用判定
        use_frame_timestamps = frame_timestamps is not None and len(frame_timestamps) > 0
        if use_frame_timestamps:
            print(f'[DEBUG] FrameExtractor: Using frame timestamps ({len(frame_timestamps)} frames)')
        else:
            print(f'[DEBUG] FrameExtractor: Using legacy FPS-based calculation')
        
        extracted_frames = []
        failed_count = 0

        for idx, timestamp in enumerate(timestamps):
            # フレーム番号を計算
            if use_frame_timestamps:
                frame_number = self._find_nearest_frame(timestamp, frame_timestamps)
            else:
                frame_number = int(timestamp * fps)

            # フレーム範囲チェック
            if frame_number >= total_frames:
                print(f'[DEBUG] Frame {idx+1}/{len(timestamps)}: FAILED - timestamp {timestamp:.2f}s (frame {frame_number}) exceeds video duration {video_duration:.2f}s (frame {total_frames})')
                failed_count += 1
                continue

            # フレームをシーク
            seek_success = cap.set(cv2.CAP_PROP_POS_FRAMES, frame_number)
            if not seek_success:
                print(f'[DEBUG] Frame {idx+1}/{len(timestamps)}: FAILED - seek failed for frame {frame_number} at {timestamp:.2f}s')
                failed_count += 1
                continue
            
            # 実際にシークされた位置を確認
            actual_frame = int(cap.get(cv2.CAP_PROP_POS_FRAMES))
            if actual_frame != frame_number:
                print(f'[DEBUG] Frame {idx+1}/{len(timestamps)}: WARNING - seek mismatch: requested {frame_number}, got {actual_frame}')

            # フレームを読み込み
            ret, frame = cap.read()
            if not ret:
                print(f'[DEBUG] Frame {idx+1}/{len(timestamps)}: FAILED - read failed at {timestamp:.2f}s (frame {frame_number})')
                failed_count += 1
                continue

            # ファイル名を生成（4桁のゼロパディング）
            filename = f'{idx + 1:04d}.png'
            output_path = os.path.join(output_dir, filename)

            # PNG形式で保存
            cv2.imwrite(output_path, frame)
            
            # クリック位置を取得
            click_position = click_positions[idx] if click_positions and idx < len(click_positions) else None
            
            # 動画内のタイムスタンプを計算
            video_timestamp = frame_number / fps if fps > 0 else 0
            
            extracted_frames.append({
                'path': output_path,
                'click_position': click_position,
                'frame_number': frame_number,
                'video_timestamp': video_timestamp
            })

            if (idx + 1) % 10 == 0 or idx == len(timestamps) - 1:
                print(f'Extracted frame {idx + 1}/{len(timestamps)}: {output_path}')

        cap.release()
        
        success_count = len(extracted_frames)
        print(f'[DEBUG] FrameExtractor: Summary - Success: {success_count}/{len(timestamps)}, Failed: {failed_count}')
        if failed_count > 0:
            success_rate = (success_count / len(timestamps)) * 100
            print(f'[DEBUG] FrameExtractor: Success rate: {success_rate:.1f}%')
        
        return extracted_frames

        print(f'Frame extraction completed: {len(extracted_paths)} frames')
        return extracted_paths
    
    def _find_nearest_frame(self, click_timestamp: float, frame_timestamps: List[float]) -> int:
        """クリックタイムスタンプに最も近いフレームを検索"""
        min_diff = float('inf')
        nearest_idx = 0
        
        for idx, frame_ts in enumerate(frame_timestamps):
            diff = abs(frame_ts - click_timestamp)
            if diff < min_diff:
                min_diff = diff
                nearest_idx = idx
        
        return nearest_idx
    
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
