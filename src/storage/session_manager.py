import json
import os
from datetime import datetime
from typing import List, Optional
from models.session import Session, Screenshot
from models.event import ClickEvent


class SessionManager:
    def __init__(self, data_dir: str = 'data/sessions'):
        self.data_dir = data_dir
        os.makedirs(data_dir, exist_ok=True)

    def create_session(self) -> Session:
        """新しいセッションを作成"""
        session_id = datetime.now().strftime('%Y%m%d-%H%M%S')
        session_dir = os.path.join(self.data_dir, session_id)
        os.makedirs(session_dir, exist_ok=True)
        os.makedirs(os.path.join(session_dir, 'screenshots'), exist_ok=True)

        session = Session(
            id=session_id,
            start_time=datetime.now(),
            video_path=os.path.join(session_dir, 'recording.mp4'),
            events_path=os.path.join(session_dir, 'events.json')
        )

        print(f'Session created: {session_id}')
        return session

    def save_session(self, session: Session) -> None:
        """セッションを保存"""
        session_dir = os.path.join(self.data_dir, session.id)
        session_file = os.path.join(session_dir, 'session.json')

        session_data = {
            'id': session.id,
            'name': session.name,  # プロジェクト名追加
            'startTime': session.start_time.isoformat(),
            'endTime': session.end_time.isoformat() if session.end_time else None,
            'duration': session.duration,
            'videoPath': session.video_path,
            'eventsPath': session.events_path,
            'clickCount': session.click_count,
            'screenshots': [
                {
                    'id': s.id,
                    'path': s.path,
                    'timestamp': s.timestamp,
                    'selected': s.selected,
                    'click_position': s.click_position
                }
                for s in session.screenshots
            ]
        }

        with open(session_file, 'w') as f:
            json.dump(session_data, f, indent=2)

        print(f'Session saved: {session.id}')

    def save_events(self, events_path: str, events: List[ClickEvent]) -> None:
        """イベントを保存"""
        events_data = [
            {
                'type': e.type,
                'timestamp': e.timestamp,
                'x': e.x,
                'y': e.y
            }
            for e in events
        ]

        with open(events_path, 'w') as f:
            json.dump(events_data, f, indent=2)

        print(f'Events saved: {len(events)} events')

    def load_session(self, session_id: str) -> Optional[Session]:
        """セッションを読み込み"""
        session_file = os.path.join(self.data_dir, session_id, 'session.json')

        if not os.path.exists(session_file):
            return None

        with open(session_file, 'r') as f:
            data = json.load(f)

        session = Session(
            id=data['id'],
            name=data.get('name', ''),  # プロジェクト名追加（後方互換性）
            start_time=datetime.fromisoformat(data['startTime']),
            end_time=datetime.fromisoformat(data['endTime']) if data['endTime'] else None,
            duration=data['duration'],
            video_path=data['videoPath'],
            events_path=data['eventsPath'],
            click_count=data['clickCount'],
            screenshots=[
                Screenshot(
                    id=s['id'],
                    path=s['path'],
                    timestamp=s['timestamp'],
                    selected=s['selected'],
                    click_position=s.get('click_position')  # 後方互換性
                )
                for s in data['screenshots']
            ]
        )

        return session

    def list_sessions(self) -> List[str]:
        """セッション一覧を取得"""
        if not os.path.exists(self.data_dir):
            return []

        sessions = [
            d for d in os.listdir(self.data_dir)
            if os.path.isdir(os.path.join(self.data_dir, d))
        ]

        return sorted(sessions, reverse=True)
    
    def get_all_sessions(self) -> List[Session]:
        """全プロジェクトを取得"""
        sessions = []
        for session_id in self.list_sessions():
            try:
                session = self.load_session(session_id)
                if session:
                    sessions.append(session)
            except Exception as e:
                print(f'Failed to load session {session_id}: {e}')
        
        return sorted(sessions, key=lambda s: s.start_time, reverse=True)
    
    def update_project_name(self, session_id: str, name: str) -> None:
        """プロジェクト名を更新"""
        session = self.load_session(session_id)
        if session:
            session.name = name
            self.save_session(session)
    
    def delete_session(self, session_id: str) -> bool:
        """セッションを削除"""
        import shutil
        
        try:
            # セッションデータ削除
            session_dir = os.path.join(self.data_dir, session_id)
            if os.path.exists(session_dir):
                shutil.rmtree(session_dir)
                print(f'Session deleted: {session_id}')
            
            # 出力ファイル削除
            output_dir = os.path.join('output', session_id)
            if os.path.exists(output_dir):
                shutil.rmtree(output_dir)
                print(f'Output files deleted: {output_dir}')
            
            return True
        except Exception as e:
            print(f'Failed to delete session {session_id}: {e}')
            return False
    
    def save_frame_timestamps(self, session_dir: str, timestamps: list) -> None:
        """フレームタイムスタンプを保存"""
        path = os.path.join(session_dir, 'frame_timestamps.json')
        with open(path, 'w') as f:
            json.dump(timestamps, f)
        print(f'Frame timestamps saved: {len(timestamps)} frames')
    
    def load_frame_timestamps(self, session_dir: str) -> list:
        """フレームタイムスタンプを読み込み"""
        path = os.path.join(session_dir, 'frame_timestamps.json')
        if not os.path.exists(path):
            return None
        with open(path, 'r') as f:
            return json.load(f)
