from dataclasses import dataclass
from typing import List


@dataclass
class ClickEvent:
    type: str = 'click'
    timestamp: float = 0.0
    x: int = 0
    y: int = 0


@dataclass
class KeyEvent:
    type: str = 'keypress'
    timestamp: float = 0.0
    key: str = ''
    modifiers: List[str] = None

    def __post_init__(self):
        if self.modifiers is None:
            self.modifiers = []
