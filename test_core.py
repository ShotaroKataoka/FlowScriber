#!/usr/bin/env python3
"""コア機能の簡易テスト"""

import sys
import time
import os

# srcディレクトリをパスに追加
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from recorder.screen_recorder import ScreenRecorder
from recorder.event_capture import EventCapture
from storage.session_manager import SessionManager
from processor.frame_extractor import FrameExtractor
from models.session import Screenshot
from utils.permissions import PermissionChecker


def test_recording():
    """録画とクリック検知のテスト"""
    # 権限チェック
    print('=== Permission Check ===')
    if not PermissionChecker.ensure_permissions():
        return
    
    print('\n=== Recording Test ===')
    
    # セッション作成
    session_manager = SessionManager()
    session = session_manager.create_session()
    
    # 録画とクリック検知を開始
    recorder = ScreenRecorder()
    event_capture = EventCapture()
    
    recorder.start_recording(session.video_path)
    event_capture.start_capture()
    
    print('Recording started. Please click anywhere on the screen.')
    print('Recording will stop in 10 seconds...')
    
    # 10秒間録画
    for i in range(10, 0, -1):
        print(f'{i}...', end=' ', flush=True)
        time.sleep(1)
    print()
    
    # 録画停止
    video_path = recorder.stop_recording()
    events = event_capture.stop_capture()
    
    print(f'Recording saved: {video_path}')
    print(f'Clicks detected: {len(events)}')
    
    # イベントを保存
    session_manager.save_events(session.events_path, events)
    
    # セッション情報を更新
    session.click_count = len(events)
    session.duration = recorder.get_duration()
    
    # フレーム抽出
    if events:
        print('\n=== Frame Extraction Test ===')
        extractor = FrameExtractor()
        timestamps = [e.timestamp for e in events]
        screenshots_dir = os.path.join(os.path.dirname(session.video_path), 'screenshots')
        
        extracted_paths = extractor.extract_frames(
            session.video_path,
            timestamps,
            screenshots_dir
        )
        
        # スクリーンショット情報を追加
        for idx, (path, event) in enumerate(zip(extracted_paths, events)):
            screenshot = Screenshot(
                id=f'{idx + 1:04d}',
                path=path,
                timestamp=event.timestamp,
                selected=True
            )
            session.screenshots.append(screenshot)
        
        print(f'Extracted {len(extracted_paths)} frames')
    
    # セッション保存
    session_manager.save_session(session)
    
    print(f'\n✅ Test completed successfully!')
    print(f'Session ID: {session.id}')
    print(f'Video: {video_path}')
    print(f'Clicks: {len(events)}')
    print(f'Screenshots: {len(session.screenshots)}')


if __name__ == '__main__':
    try:
        test_recording()
    except KeyboardInterrupt:
        print('\n\nTest interrupted by user')
    except Exception as e:
        print(f'\n❌ Test failed: {e}')
        import traceback
        traceback.print_exc()
