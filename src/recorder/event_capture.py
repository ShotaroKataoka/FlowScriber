import time
from typing import List
from pynput import mouse
from models.event import ClickEvent


class EventCapture:
    def __init__(self):
        self.events: List[ClickEvent] = []
        self.start_time: float = 0
        self.last_click_time: float = 0
        self.listener: mouse.Listener = None
        self.double_click_threshold = 0.5  # 500ms

    def start_capture(self) -> None:
        """クリック検知を開始"""
        self.events = []
        self.start_time = time.time()
        self.last_click_time = 0
        
        print(f'[DEBUG] EventCapture: start_capture called at {self.start_time}')

        # マウスリスナーを開始
        self.listener = mouse.Listener(on_click=self._on_click)
        self.listener.start()

        print('EventCapture started')

    def _on_click(self, x: int, y: int, button, pressed: bool) -> None:
        """クリックイベントハンドラ"""
        # 左クリックの押下時のみ記録
        if button == mouse.Button.left and pressed:
            now = time.time()
            time_since_last_click = now - self.last_click_time

            # ダブルクリック判定
            if time_since_last_click > self.double_click_threshold:
                timestamp = now - self.start_time

                click_event = ClickEvent(
                    type='click',
                    timestamp=timestamp,
                    x=int(x),
                    y=int(y)
                )

                self.events.append(click_event)
                self.last_click_time = now
                print(f'Click recorded: {click_event}')

    def stop_capture(self) -> List[ClickEvent]:
        """クリック検知を停止"""
        stop_time = time.time()
        elapsed = stop_time - self.start_time
        print(f'[DEBUG] EventCapture: stop_capture called at {stop_time}, elapsed: {elapsed:.2f}s')
        
        if self.listener:
            self.listener.stop()
            self.listener = None

        print(f'EventCapture stopped. Total events: {len(self.events)}')
        return self.events

    def get_events(self) -> List[ClickEvent]:
        """記録されたイベントを取得"""
        return self.events
