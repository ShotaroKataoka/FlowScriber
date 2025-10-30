from dataclasses import dataclass, field
from datetime import datetime
from typing import List, Optional
import os


@dataclass
class Screenshot:
    id: str
    path: str
    timestamp: float
    selected: bool = True
    original_timestamp: Optional[float] = None
    click_position: Optional[tuple] = None  # (x, y) or None


@dataclass
class Session:
    id: str
    start_time: datetime
    video_path: str
    events_path: str
    name: str = ""  # プロジェクト名
    end_time: Optional[datetime] = None
    duration: float = 0.0
    click_count: int = 0
    screenshots: List[Screenshot] = field(default_factory=list)
    transcript_path: Optional[str] = None  # 文字起こし結果のパス
    
    @property
    def has_recording(self) -> bool:
        """録画が存在するか"""
        return os.path.exists(self.video_path) if self.video_path else False
    
    @property
    def screenshot_count(self) -> int:
        """スクリーンショット数"""
        return len(self.screenshots)
    
    @property
    def duration_str(self) -> str:
        """録画時間を文字列で取得"""
        minutes = int(self.duration // 60)
        seconds = int(self.duration % 60)
        return f"{minutes:02d}:{seconds:02d}"
    
    @property
    def display_name(self) -> str:
        """表示用の名前（名前がなければIDを使用）"""
        return self.name if self.name else self.id
