"""編集画面（動画プレビュー付き）"""

import customtkinter as ctk
import sys
import os
import threading
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from gui.theme import COLORS, FONTS
from gui.components.video_player import VideoPlayer
from storage.session_manager import SessionManager
from processor.frame_extractor import FrameExtractor
from models.session import Screenshot


class SelectView(ctk.CTkFrame):
    def __init__(self, parent, session):
        super().__init__(parent, fg_color=COLORS['bg_primary'])
        
        self.parent = parent
        self.session = session
        self.session_manager = SessionManager()
        
        # ページング
        self.current_page = 0
        self.page_size = 50
        
        # UI構築
        self.create_widgets()
    
    def get_total_pages(self):
        """総ページ数を取得"""
        import math
        return math.ceil(len(self.session.screenshots) / self.page_size)
    
    def get_page_range(self, page):
        """指定ページの範囲を取得"""
        start = page * self.page_size
        end = min(start + self.page_size, len(self.session.screenshots))
        return start, end
    
    def create_widgets(self):
        """ウィジェット作成"""
        # 左右分割フレーム
        main_frame = ctk.CTkFrame(self, fg_color='transparent')
        main_frame.pack(fill='both', expand=True)
        
        # 左側：動画プレーヤー（60%）
        left_frame = ctk.CTkFrame(main_frame, fg_color='transparent')
        left_frame.pack(side='left', fill='both', expand=True, padx=(20, 10))
        
        try:
            self.video_player = VideoPlayer(
                left_frame, 
                self.session.video_path,
                on_add_screenshot=self.add_screenshot
            )
            self.video_player.pack(fill='both', expand=True)
        except Exception as e:
            error_label = ctk.CTkLabel(
                left_frame,
                text=f"動画を読み込めませんでした\n{e}",
                font=FONTS['body'],
                text_color=COLORS['text_secondary']
            )
            error_label.pack(expand=True)
        
        # 右側：サムネイルリスト（40%）
        right_frame = ctk.CTkFrame(main_frame, fg_color='transparent', width=550)
        right_frame.pack(side='right', fill='both', padx=(10, 20))
        right_frame.pack_propagate(False)
        
        # 統計バー
        stats_frame = ctk.CTkFrame(right_frame, fg_color=COLORS['bg_secondary'], height=60)
        stats_frame.pack(fill='x', pady=(0, 10))
        stats_frame.pack_propagate(False)
        
        # 統計バー内のレイアウト
        stats_inner = ctk.CTkFrame(stats_frame, fg_color='transparent')
        stats_inner.pack(fill='both', expand=True, padx=15, pady=10)
        
        # 左側: 選択数
        self.stats_label = ctk.CTkLabel(
            stats_inner,
            text=f"Selected: {self.get_selected_count()} / {len(self.session.screenshots)}",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        self.stats_label.pack(side='left')
        
        # 右側: ページコントロール
        page_control_frame = ctk.CTkFrame(stats_inner, fg_color='transparent')
        page_control_frame.pack(side='right')
        
        # 前へボタン
        self.prev_button = ctk.CTkButton(
            page_control_frame,
            text="◀",
            width=40,
            height=30,
            font=('SF Pro Display', 14),
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=lambda: self.change_page(self.current_page - 1)
        )
        self.prev_button.pack(side='left', padx=5)
        
        # ページ番号表示
        self.page_label = ctk.CTkLabel(
            page_control_frame,
            text=f"{self.current_page + 1} / {self.get_total_pages()}",
            font=FONTS['body'],
            text_color=COLORS['text_primary'],
            width=60
        )
        self.page_label.pack(side='left', padx=5)
        
        # 次へボタン
        self.next_button = ctk.CTkButton(
            page_control_frame,
            text="▶",
            width=40,
            height=30,
            font=('SF Pro Display', 14),
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=lambda: self.change_page(self.current_page + 1)
        )
        self.next_button.pack(side='left', padx=5)
        
        # サムネイル縦スクロール
        self.screenshot_frame = ctk.CTkScrollableFrame(
            right_frame,
            fg_color='transparent'
        )
        self.screenshot_frame.pack(fill='both', expand=True, pady=(0, 10))
        
        # スクリーンショットアイテム
        self.selected_item = None
        self.screenshot_items = []
        
        # 最初のページを表示
        self.load_page(self.current_page)
        
        # ページコントロールの状態を更新
        self.update_page_controls()
        
        # 統計表示
        self.stats_label.configure(
            text=f"Selected: {self.get_selected_count()} / {len(self.session.screenshots)}"
        )
    
    def load_page(self, page):
        """指定ページを読み込み"""
        # 既存アイテムを破棄
        for item in self.screenshot_items:
            item.destroy()
        self.screenshot_items.clear()
        
        # 選択状態をクリア
        self.selected_item = None
        
        # ページ範囲を取得
        start, end = self.get_page_range(page)
        
        # 新しいアイテムを作成
        for screenshot in self.session.screenshots[start:end]:
            item = ScreenshotItem(
                self.screenshot_frame,
                screenshot,
                on_click_callback=self.on_screenshot_click,
                on_toggle_callback=self.on_toggle,
                on_adjust_callback=self.on_adjust
            )
            item.pack(fill='x', pady=5)
            self.screenshot_items.append(item)
    
    def change_page(self, page):
        """ページを切り替え"""
        # ページ範囲チェック
        if page < 0 or page >= self.get_total_pages():
            return
        
        self.current_page = page
        self.load_page(page)
        self.update_page_controls()
        
        # スクロールを一番上に戻す
        self.screenshot_frame._parent_canvas.yview_moveto(0)
    
    def update_page_controls(self):
        """ページコントロールの状態を更新"""
        total_pages = self.get_total_pages()
        
        # ページ番号表示
        self.page_label.configure(text=f"{self.current_page + 1} / {total_pages}")
        
        # ボタンの有効/無効
        if self.current_page == 0:
            self.prev_button.configure(state='disabled', fg_color='#1a1a1a')
        else:
            self.prev_button.configure(state='normal', fg_color=COLORS['bg_tertiary'])
        
        if self.current_page >= total_pages - 1:
            self.next_button.configure(state='disabled', fg_color='#1a1a1a')
        else:
            self.next_button.configure(state='normal', fg_color=COLORS['bg_tertiary'])
    
    def on_screenshot_click(self, timestamp, item):
        """スクリーンショットクリック→動画ジャンプ"""
        # 選択状態を更新
        if self.selected_item and self.selected_item.winfo_exists():
            self.selected_item.set_selected(False)
        
        self.selected_item = item
        item.set_selected(True)
        
        # 動画をシーク
        if hasattr(self, 'video_player'):
            self.video_player.seek_to_time(timestamp)
    
    def on_toggle(self, screenshot_id):
        """選択切り替え"""
        for screenshot in self.session.screenshots:
            if screenshot.id == screenshot_id:
                screenshot.selected = not screenshot.selected
                break
        
        # セッション保存
        self.session_manager.save_session(self.session)
        
        # 統計更新
        self.stats_label.configure(
            text=f"Selected: {self.get_selected_count()} / {len(self.session.screenshots)}"
        )
    
    def on_adjust(self, screenshot):
        """タイムスタンプ調整時"""
        # フレーム再抽出
        extractor = FrameExtractor()
        extractor.extract_frame(
            self.session.video_path,
            screenshot.timestamp,
            screenshot.path
        )
        
        # session.json保存
        self.session_manager.save_session(self.session)
        
        # サムネイル更新
        for item in self.screenshot_items:
            if item.screenshot.id == screenshot.id:
                item.reload_thumbnail()
                break
    
    def get_selected_count(self):
        """選択数取得"""
        return sum(1 for s in self.session.screenshots if s.selected)
    
    def add_screenshot(self):
        """スクリーンショット追加"""
        print("Add screenshot button clicked")
        
        # 現在の再生位置取得
        timestamp = self.video_player.get_current_time()
        print(f"Current timestamp: {timestamp}")
        
        # 別スレッドでフレーム抽出
        threading.Thread(
            target=self._extract_and_add,
            args=(timestamp,),
            daemon=True
        ).start()
    
    def _extract_and_add(self, timestamp):
        """フレーム抽出と追加"""
        try:
            # 次のスクリーンショットID取得
            screenshot_id = self._get_next_screenshot_id()
            screenshot_path = f"data/sessions/{self.session.id}/screenshots/{screenshot_id}.png"
            
            # フレーム抽出
            extractor = FrameExtractor()
            success = extractor.extract_frame(self.session.video_path, timestamp, screenshot_path)
            
            if not success:
                print("Failed to extract frame")
                return
            
            # Screenshotオブジェクト作成
            screenshot = Screenshot(
                id=screenshot_id,
                path=screenshot_path,
                timestamp=timestamp,
                selected=True
            )
            
            # session.screenshotsに追加
            self.session.screenshots.append(screenshot)
            
            # タイムスタンプ順にソート
            self.session.screenshots.sort(key=lambda s: s.timestamp)
            
            # 保存
            self.session_manager.save_session(self.session)
            
            # UI更新（メインスレッド）
            self.after(0, self.refresh_screenshot_list)
            
            print(f"Screenshot added: {screenshot_id} at {timestamp}s")
            
        except Exception as e:
            print(f"Failed to add screenshot: {e}")
    
    def _get_next_screenshot_id(self):
        """次のスクリーンショットID取得"""
        if not self.session.screenshots:
            return "0001"
        
        max_id = max(int(s.id) for s in self.session.screenshots)
        return f"{max_id + 1:04d}"
    
    def refresh_screenshot_list(self):
        """スクリーンショット一覧更新"""
        # ページをリセット
        self.current_page = 0
        self.load_page(self.current_page)
        self.update_page_controls()
        
        # 統計更新
        self.stats_label.configure(
            text=f"Selected: {self.get_selected_count()} / {len(self.session.screenshots)}"
        )
    
    def _extract_and_add(self, timestamp):
        """フレーム抽出と追加"""
        try:
            # 次のスクリーンショットID取得
            screenshot_id = self._get_next_screenshot_id()
            screenshot_path = f"data/sessions/{self.session.id}/screenshots/{screenshot_id}.png"
            
            # フレーム抽出
            extractor = FrameExtractor()
            success = extractor.extract_frame(self.session.video_path, timestamp, screenshot_path)
            
            if not success:
                print("Failed to extract frame")
                return
            
            # Screenshotオブジェクト作成
            screenshot = Screenshot(
                id=screenshot_id,
                path=screenshot_path,
                timestamp=timestamp,
                selected=True
            )
            
            # session.screenshotsに追加
            self.session.screenshots.append(screenshot)
            
            # タイムスタンプ順にソート
            self.session.screenshots.sort(key=lambda s: s.timestamp)
            
            # 保存
            self.session_manager.save_session(self.session)
            
            # UI更新（メインスレッド）
            self.after(0, self.refresh_screenshot_list)
            
            print(f"Screenshot added: {screenshot_id} at {timestamp}s")
            
        except Exception as e:
            print(f"Failed to add screenshot: {e}")
    
    def _get_next_screenshot_id(self):
        """次のスクリーンショットID取得"""
        if not self.session.screenshots:
            return "0001"
        
        max_id = max(int(s.id) for s in self.session.screenshots)
        return f"{max_id + 1:04d}"


class ScreenshotItem(ctk.CTkFrame):
    def __init__(self, parent, screenshot, on_click_callback, on_toggle_callback, on_adjust_callback):
        super().__init__(
            parent,
            fg_color=COLORS['bg_secondary'],
            corner_radius=8,
            height=220,
            border_width=2,
            border_color='#333333'
        )
        
        self.screenshot = screenshot
        self.on_click_callback = on_click_callback
        self.on_toggle_callback = on_toggle_callback
        self.on_adjust_callback = on_adjust_callback
        self.is_selected = False
        
        # 横並びレイアウト
        # 左側：サムネイル（大きく）
        self.thumbnail_frame = ctk.CTkFrame(self, fg_color='transparent', width=390, height=220)
        self.thumbnail_frame.pack(side='left', padx=5, pady=5)
        self.thumbnail_frame.pack_propagate(False)
        
        # 画像を読み込み
        self.load_thumbnail()
        
        # 右側：コントロール（2行レイアウト）
        control_frame = ctk.CTkFrame(self, fg_color='transparent')
        control_frame.pack(side='left', fill='both', expand=True, padx=(0, 5), pady=5)
        
        # 1行目：チェックボックス（Export選択用）
        row1_frame = ctk.CTkFrame(control_frame, fg_color='transparent')
        row1_frame.pack(anchor='w', pady=(0, 5))
        
        self.checkbox = ctk.CTkCheckBox(
            row1_frame,
            text="",
            width=24,
            fg_color=COLORS['accent_green'],
            hover_color='#28a745',
            command=self.toggle
        )
        self.checkbox.pack(side='left')
        
        if screenshot.selected:
            self.checkbox.select()
        
        # 2行目：タイムスタンプ
        row2_frame = ctk.CTkFrame(control_frame, fg_color='transparent')
        row2_frame.pack(anchor='w', pady=(0, 5))
        
        self.time_label = ctk.CTkLabel(
            row2_frame,
            text=self.format_timestamp(),
            font=('SF Pro Display', 13),
            text_color=COLORS['text_secondary']
        )
        self.time_label.pack(side='left')
        
        # 3行目：調整ボタン
        row3_frame = ctk.CTkFrame(control_frame, fg_color='transparent')
        row3_frame.pack(anchor='w')
        
        # ◀ボタン
        prev_button = ctk.CTkButton(
            row3_frame,
            text="◀",
            width=32,
            height=26,
            font=('SF Pro Display', 12),
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=lambda: self.adjust(-0.1)
        )
        prev_button.pack(side='left', padx=2)
        
        # Applyボタン
        self.apply_button = ctk.CTkButton(
            row3_frame,
            text="✓",
            width=32,
            height=26,
            font=('SF Pro Display', 14),
            fg_color=COLORS['accent_green'],
            hover_color='#28a745',
            command=self.apply_adjustment
        )
        self.apply_button.pack(side='left', padx=2)
        
        # 初期状態では非表示（スペースは確保）
        if self.screenshot.original_timestamp is None:
            self.apply_button.configure(
                text="",
                fg_color='transparent',
                state='disabled'
            )
        
        # ▶ボタン
        next_button = ctk.CTkButton(
            row3_frame,
            text="▶",
            width=32,
            height=26,
            font=('SF Pro Display', 12),
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=lambda: self.adjust(0.1)
        )
        next_button.pack(side='left', padx=2)
        
        # クリックイベント
        self.bind("<Button-1>", lambda e: self.on_click())
        self.thumbnail_frame.bind("<Button-1>", lambda e: self.on_click())
    
    def load_thumbnail(self):
        """サムネイル読み込み"""
        try:
            abs_path = os.path.abspath(self.screenshot.path) if not os.path.isabs(self.screenshot.path) else self.screenshot.path
            img = Image.open(abs_path)
            if img.mode != 'RGB':
                img = img.convert('RGB')
            img.thumbnail((380, 210), Image.Resampling.LANCZOS)
            
            photo = ctk.CTkImage(light_image=img, dark_image=img, size=img.size)
            self.img_label = ctk.CTkLabel(self.thumbnail_frame, image=photo, text="")
            self.img_label.image = photo  # 参照を保持
            self.img_label.pack()
            self.img_label.bind("<Button-1>", lambda e: self.on_click())
        except Exception as e:
            print(f"Failed to load thumbnail {self.screenshot.id}: {e}")
    
    def reload_thumbnail(self):
        """サムネイル再読み込み"""
        if hasattr(self, 'img_label') and self.img_label:
            self.img_label.destroy()
        self.load_thumbnail()
    
    def toggle(self):
        """選択切り替え（Export選択用）"""
        self.on_toggle_callback(self.screenshot.id)
    
    def set_selected(self, selected):
        """選択状態を設定"""
        self.is_selected = selected
        if selected:
            self.configure(border_width=4, border_color='#1e90ff', fg_color='#1e3a5f')
        else:
            self.configure(border_width=2, border_color='#333333', fg_color=COLORS['bg_secondary'])
    
    def on_click(self):
        """クリック時"""
        self.on_click_callback(self.screenshot.timestamp, self)
    
    def adjust(self, delta):
        """タイムスタンプ調整（プレビュー）"""
        new_timestamp = self.screenshot.timestamp + delta
        
        # 範囲チェック（0秒以上）
        if new_timestamp < 0:
            return
        
        # original_timestampを保存（初回のみ）
        if self.screenshot.original_timestamp is None:
            self.screenshot.original_timestamp = self.screenshot.timestamp
        
        # タイムスタンプ更新
        self.screenshot.timestamp = new_timestamp
        
        # タイムスタンプ表示更新
        self.time_label.configure(text=self.format_timestamp())
        
        # 動画の再生位置を変更（プレビュー）
        self.on_click_callback(new_timestamp, self)
        
        # Applyボタンを表示
        self.apply_button.configure(
            text="✓",
            fg_color=COLORS['accent_green'],
            state='normal'
        )
    
    def apply_adjustment(self):
        """調整を確定"""
        # フレーム抽出と保存
        self.on_adjust_callback(self.screenshot)
        
        # Applyボタンを非表示
        self.apply_button.configure(
            text="",
            fg_color='transparent',
            state='disabled'
        )
    
    def format_timestamp(self):
        """タイムスタンプ表示"""
        minutes = int(self.screenshot.timestamp // 60)
        seconds = self.screenshot.timestamp % 60
        text = f"{minutes:02d}:{seconds:05.2f}"
        
        if self.screenshot.original_timestamp:
            orig_min = int(self.screenshot.original_timestamp // 60)
            orig_sec = self.screenshot.original_timestamp % 60
            text = f"{minutes:02d}:{seconds:04.1f} (was {orig_min:02d}:{orig_sec:04.1f})"
        
        return text
    
    def reload_thumbnail(self):
        """サムネイル再読み込み"""
        self.ctk_image = None
        self.img_label.configure(text="", fg_color='#2b2b2b')
        self.is_loaded = False
        self.load_thumbnail_lazy()
    
