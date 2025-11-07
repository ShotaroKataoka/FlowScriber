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
        
        # UI構築
        self.create_widgets()
    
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
        
        self.stats_label = ctk.CTkLabel(
            stats_frame,
            text=f"Selected: {self.get_selected_count()} / {len(self.session.screenshots)}",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        self.stats_label.pack(pady=15)
        
        # サムネイル縦スクロール
        self.screenshot_frame = ctk.CTkScrollableFrame(
            right_frame,
            fg_color='transparent'
        )
        self.screenshot_frame.pack(fill='both', expand=True, pady=(0, 10))
        
        # スクリーンショットアイテム
        self.selected_item = None
        self.screenshot_items = []
        for screenshot in self.session.screenshots:
            item = ScreenshotItem(
                self.screenshot_frame,
                screenshot,
                on_click_callback=self.on_screenshot_click,
                on_toggle_callback=self.on_toggle,
                on_adjust_callback=self.on_adjust
            )
            item.pack(fill='x', pady=5)
            self.screenshot_items.append(item)
        
        # 遅延読み込みのセットアップ
        self.setup_lazy_loading()
    
    def on_screenshot_click(self, timestamp, item):
        """スクリーンショットクリック→動画ジャンプ"""
        # 選択状態を更新
        if self.selected_item:
            self.selected_item.set_selected(False)
        
        self.selected_item = item
        item.set_selected(True)
        
        # 動画をシーク
        if hasattr(self, 'video_player'):
            self.video_player.seek_to_time(timestamp)
    
    def setup_lazy_loading(self):
        """遅延読み込みのセットアップ"""
        canvas = self.screenshot_frame._parent_canvas
        canvas.bind('<Configure>', self.on_scroll)
        
        # MouseWheelは既にCTkScrollableFrameがバインドしているので、
        # Configureイベントだけで十分
        
        # 初期表示（scroll_regionが設定されるまで待つ）
        self.after(500, self.on_scroll)
        
        # 定期的にスクロール位置をチェック
        self.check_scroll_position()
    
    def get_visible_range(self):
        """表示範囲のアイテムインデックスを取得"""
        try:
            canvas = self.screenshot_frame._parent_canvas
            
            # スクロール位置
            yview = canvas.yview()
            scroll_y = yview[0]
            
            # 表示領域の高さ
            canvas_height = canvas.winfo_height()
            
            # 全体の高さ
            scroll_region = canvas.cget('scrollregion')
            if not scroll_region or scroll_region == '0 0 0 0':
                # scroll_regionが未設定の場合は最初の10アイテムのみ
                print("WARNING: scroll_region not set, loading first 10 items only")
                return 0, min(10, len(self.screenshot_items))
            
            total_height = float(scroll_region.split()[3])
            
            # アイテムの実際の高さを取得
            if self.screenshot_items:
                first_item = self.screenshot_items[0]
                item_height = first_item.winfo_height() + 10  # パディング含む
                if item_height <= 10:  # まだレンダリングされていない
                    item_height = 240  # デフォルト値
            else:
                item_height = 240
            
            # scroll_regionが古い場合、アイテム数から計算
            expected_height = len(self.screenshot_items) * item_height
            if total_height < expected_height * 0.9:  # 10%以上の誤差
                print(f"WARNING: scroll_region outdated. Total: {total_height}, Expected: {expected_height}")
                total_height = expected_height
            
            # 表示範囲のインデックス
            start_y = scroll_y * total_height
            end_y = start_y + canvas_height
            
            start_index = max(0, int(start_y / item_height) - 3)
            end_index = min(len(self.screenshot_items), int(end_y / item_height) + 4)
            
            print(f"Scroll: {scroll_y:.2f}, Range: {start_index}-{end_index}, Item height: {item_height}, Total: {total_height}, Items: {len(self.screenshot_items)}, Session screenshots: {len(self.session.screenshots)}")
            
            return start_index, end_index
        except Exception as e:
            print(f"get_visible_range error: {e}")
            return 0, min(10, len(self.screenshot_items))
    
    def check_scroll_position(self):
        """定期的にスクロール位置をチェック"""
        self.on_scroll()
        self.after(100, self.check_scroll_position)  # 100msごとにチェック
    
    def on_scroll(self, event=None):
        """スクロール時の処理"""
        start_index, end_index = self.get_visible_range()
        
        loaded_count = 0
        unloaded_count = 0
        
        for i, item in enumerate(self.screenshot_items):
            if start_index <= i < end_index:
                item.load_thumbnail_lazy()
                loaded_count += 1
            else:
                item.unload_thumbnail()
                unloaded_count += 1
        
        if loaded_count > 0 or unloaded_count > 0:
            print(f"on_scroll: loaded={loaded_count}, unloaded={unloaded_count}")
    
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
        # 既存の一覧を削除
        for item in self.screenshot_items:
            item.destroy()
        self.screenshot_items.clear()
        
        # 再作成
        for screenshot in self.session.screenshots:
            item = ScreenshotItem(
                self.screenshot_frame,
                screenshot,
                on_click_callback=self.on_screenshot_click,
                on_toggle_callback=self.on_toggle,
                on_adjust_callback=self.on_adjust
            )
            item.pack(fill='x', pady=5)
            self.screenshot_items.append(item)
        
        # 統計更新
        self.stats_label.configure(
            text=f"Selected: {self.get_selected_count()} / {len(self.session.screenshots)}"
        )
        
        # 遅延読み込みを再実行
        self.after(100, self.on_scroll)
    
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
        self.is_loaded = False  # 遅延読み込み用フラグ
        self.placeholder_label = None
        self.img_label = None
        
        # 横並びレイアウト
        # 左側：サムネイル（大きく）
        self.thumbnail_frame = ctk.CTkFrame(self, fg_color='transparent', width=390, height=220)
        self.thumbnail_frame.pack(side='left', padx=5, pady=5)
        self.thumbnail_frame.pack_propagate(False)  # サイズ固定
        self.show_placeholder()  # 初期はプレースホルダー
        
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
    
    def show_placeholder(self):
        """プレースホルダー表示"""
        if self.placeholder_label is None:
            self.placeholder_label = ctk.CTkLabel(
                self.thumbnail_frame,
                text="Loading...",
                width=380,
                height=210,
                fg_color='#ff0000',  # 赤色で目立たせる
                text_color='#ffffff'
            )
            self.placeholder_label.pack()
    
    def load_thumbnail_lazy(self):
        """遅延読み込み"""
        # 138番目以降のみデバッグ出力
        if int(self.screenshot.id) >= 138:
            print(f"load_thumbnail_lazy called: {self.screenshot.id}, is_loaded={self.is_loaded}, placeholder={self.placeholder_label is not None}, img_label={self.img_label is not None}")
        
        # プレースホルダーがあれば削除（is_loadedに関わらず）
        if self.placeholder_label:
            self.placeholder_label.destroy()
            self.placeholder_label = None
            if int(self.screenshot.id) >= 138:
                print(f"Placeholder destroyed: {self.screenshot.id}")
        
        if self.is_loaded:
            return
        
        try:
            # 画像を読み込み
            self.load_thumbnail(self.thumbnail_frame)
            self.is_loaded = True
            if int(self.screenshot.id) >= 138:
                print(f"Loaded thumbnail: {self.screenshot.id}, img_label={self.img_label is not None}")
        except Exception as e:
            print(f"Failed to load thumbnail {self.screenshot.id}: {e}")
            self.is_loaded = False
    
    def unload_thumbnail(self):
        """画像解放"""
        if not self.is_loaded:
            return
        
        # 138番目以降のみデバッグ出力
        if int(self.screenshot.id) >= 138:
            print(f"unload_thumbnail called: {self.screenshot.id}, is_loaded={self.is_loaded}")
        
        # 画像を削除
        if self.img_label:
            self.img_label.destroy()
            self.img_label = None
        
        # プレースホルダーを表示
        self.show_placeholder()
        self.is_loaded = False
        
        if int(self.screenshot.id) >= 138:
            print(f"unload_thumbnail done: {self.screenshot.id}, is_loaded={self.is_loaded}")
    
    def load_thumbnail(self, parent):
        """サムネイル読み込み"""
        try:
            # 絶対パスに変換
            if not os.path.isabs(self.screenshot.path):
                abs_path = os.path.abspath(self.screenshot.path)
            else:
                abs_path = self.screenshot.path
            
            if int(self.screenshot.id) >= 170:
                print(f"load_thumbnail: {self.screenshot.id}, children before: {len(parent.winfo_children())}")
                print(f"  thumbnail_frame size: {parent.winfo_width()}x{parent.winfo_height()}")
                print(f"  thumbnail_frame visible: {parent.winfo_viewable()}")
            
            img = Image.open(abs_path)
            
            # RGBモードに変換
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            # リサイズ（380×210px - 右側の幅を広げた分拡大）
            img.thumbnail((380, 210), Image.Resampling.LANCZOS)
            
            # CTkImageで表示
            photo = ctk.CTkImage(
                light_image=img,
                dark_image=img,
                size=img.size
            )
            
            self.img_label = ctk.CTkLabel(parent, image=photo, text="")
            self.img_label.image = photo
            self.img_label.pack()
            
            if int(self.screenshot.id) >= 170:
                print(f"load_thumbnail: {self.screenshot.id}, children after: {len(parent.winfo_children())}, img_label packed")
                print(f"  img_label size: {self.img_label.winfo_width()}x{self.img_label.winfo_height()}")
            
            # クリックイベント
            self.img_label.bind("<Button-1>", lambda e: self.on_click())
        except Exception as e:
            print(f"Failed to load thumbnail: {e}")
    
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
        # 画像ラベルのみ削除
        if self.img_label:
            self.img_label.destroy()
            self.img_label = None
        
        if self.placeholder_label:
            self.placeholder_label.destroy()
            self.placeholder_label = None
        
        # フラグをリセット
        self.is_loaded = False
        
        # プレースホルダーを表示
        self.show_placeholder()
        
        # 遅延読み込み（表示範囲内なら即座に読み込まれる）
        self.load_thumbnail_lazy()
    
