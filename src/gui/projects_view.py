"""プロジェクト一覧画面"""

import customtkinter as ctk
import sys
import os
from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from gui.theme import COLORS, FONTS
from storage.session_manager import SessionManager
from gui.settings_dialog import SettingsDialog


class ProjectsView(ctk.CTkFrame):
    def __init__(self, parent, on_new_project, on_open_project):
        super().__init__(parent, fg_color=COLORS['bg_primary'])
        
        self.on_new_project_callback = on_new_project
        self.on_open_project = on_open_project
        self.session_manager = SessionManager()
        
        # 初回作成時は空のフレームを作成
        self.content_frame = None
        
        # ヘッダー作成
        self.create_header()
        
        # プロジェクト一覧を読み込み
        self.refresh_projects()
    
    def create_header(self):
        """ヘッダー作成"""
        header_frame = ctk.CTkFrame(self, fg_color='transparent', height=80)
        header_frame.pack(fill='x', padx=20, pady=20)
        header_frame.pack_propagate(False)
        
        title = ctk.CTkLabel(
            header_frame,
            text="Projects",
            font=FONTS['title'],
            text_color=COLORS['text_primary']
        )
        title.pack(side='left')
        
        # 設定ボタン
        settings_button = ctk.CTkButton(
            header_frame,
            text="⚙️ Settings",
            width=150,
            height=50,
            font=FONTS['button'],
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=self.show_settings
        )
        settings_button.pack(side='right', padx=(10, 0))
        
        # 新規作成ボタン
        new_button = ctk.CTkButton(
            header_frame,
            text="+ New Project",
            width=200,
            height=50,
            font=FONTS['button'],
            fg_color=COLORS['accent_blue'],
            hover_color='#0051d5',
            command=self.show_new_project_dialog
        )
        new_button.pack(side='right')
    
    def refresh_projects(self):
        """プロジェクト一覧を再読み込み"""
        # 既存のコンテンツを削除
        if self.content_frame:
            self.content_frame.pack_forget()
            self.content_frame.destroy()
        
        # プロジェクト一覧
        self.content_frame = ctk.CTkScrollableFrame(
            self,
            fg_color='transparent'
        )
        self.content_frame.pack(fill='both', expand=True, padx=20, pady=(0, 20))
        
        # プロジェクト読み込み
        self.load_projects(self.content_frame)
    
    def load_projects(self, parent):
        """プロジェクト読み込み"""
        projects = self.session_manager.get_all_sessions()
        
        if not projects:
            # プロジェクトがない場合
            empty_label = ctk.CTkLabel(
                parent,
                text="No projects yet.\nClick '+ New Project' to get started.",
                font=FONTS['body'],
                text_color=COLORS['text_secondary']
            )
            empty_label.pack(expand=True)
            return
        
        # グリッドレイアウト（3列）
        for idx, project in enumerate(projects):
            row = idx // 3
            col = idx % 3
            
            card = ProjectCard(
                parent,
                project,
                on_click=lambda p=project: self.on_open_project(p),
                on_delete=self.on_delete_project
            )
            card.grid(row=row, column=col, padx=15, pady=15, sticky='nsew')
        
        # 列の重み設定
        for i in range(3):
            parent.grid_columnconfigure(i, weight=1)
    
    def show_settings(self):
        """設定ダイアログ表示"""
        SettingsDialog(self)
    
    def show_new_project_dialog(self):
        """新規プロジェクト作成ダイアログ表示"""
        from gui.new_project_dialog import NewProjectDialog
        NewProjectDialog(
            self,
            on_confirm_callback=self.on_new_project_callback
        )
    
    def on_delete_project(self, project_id):
        """プロジェクト削除"""
        # SessionManagerで削除
        self.session_manager.delete_session(project_id)
        
        # プロジェクト一覧更新
        self.refresh_projects()


class ProjectCard(ctk.CTkFrame):
    def __init__(self, parent, project, on_click, on_delete):
        self.ppt_path = os.path.abspath(f"output/{project.id}/flowscriber_{project.id}.pptx")
        has_ppt = os.path.exists(self.ppt_path)
        
        super().__init__(
            parent,
            fg_color=COLORS['bg_secondary'],
            corner_radius=12,
            width=300,
            height=270
        )
        
        self.project = project
        self.on_click = on_click
        self.on_delete = on_delete
        self.session_manager = SessionManager()
        self.has_ppt = has_ppt
        self.is_hovering = False
        
        self.pack_propagate(False)
        
        # サムネイル
        self.load_thumbnail()
        
        # 削除ボタン（初期状態では非表示）
        self.delete_button = ctk.CTkButton(
            self,
            text="×",
            width=30,
            height=30,
            font=('SF Pro Display', 20, 'bold'),
            fg_color='#dc3545',
            hover_color='#c82333',
            text_color='white',
            command=self.show_delete_confirm
        )
        self.delete_button.bind("<Enter>", self.on_enter)
        self.delete_button.bind("<Leave>", self.on_leave)
        
        # ホバーイベント
        self.bind("<Enter>", self.on_enter)
        self.bind("<Leave>", self.on_leave)
        
        # プロジェクト名と鉛筆アイコン
        name_frame = ctk.CTkFrame(self, fg_color='transparent')
        name_frame.pack(pady=(5, 2))
        name_frame.bind("<Enter>", self.on_enter)
        name_frame.bind("<Leave>", self.on_leave)
        
        self.name_label = ctk.CTkLabel(
            name_frame,
            text=project.display_name,
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        self.name_label.pack(side='left', padx=(0, 5))
        self.name_label.bind("<Enter>", self.on_enter)
        self.name_label.bind("<Leave>", self.on_leave)
        
        # 鉛筆アイコンボタン
        edit_button = ctk.CTkButton(
            name_frame,
            text="✏️",
            width=30,
            height=30,
            fg_color='transparent',
            hover_color=COLORS['bg_tertiary'],
            command=self.show_rename_dialog
        )
        edit_button.pack(side='left')
        
        # メタデータとPowerPointボタン
        meta_frame = ctk.CTkFrame(self, fg_color='transparent')
        meta_frame.pack(pady=2)
        meta_frame.bind("<Enter>", self.on_enter)
        meta_frame.bind("<Leave>", self.on_leave)
        
        meta_text = f"{project.duration_str} • {project.screenshot_count} shots"
        meta_label = ctk.CTkLabel(
            meta_frame,
            text=meta_text,
            font=FONTS['small'],
            text_color=COLORS['text_secondary']
        )
        meta_label.pack(side='left', padx=(0, 5))
        meta_label.bind("<Enter>", self.on_enter)
        meta_label.bind("<Leave>", self.on_leave)
        
        # PowerPointアイコンボタン（生成済みの場合のみ）
        if has_ppt:
            ppt_button = ctk.CTkButton(
                meta_frame,
                text="📊",
                width=30,
                height=25,
                fg_color=COLORS['accent_green'],
                hover_color='#28a745',
                command=self.open_powerpoint,
                cursor='hand2'
            )
            ppt_button.pack(side='left')
        
        # 作成日時
        date_str = project.start_time.strftime('%Y/%m/%d %H:%M')
        date_label = ctk.CTkLabel(
            self,
            text=date_str,
            font=FONTS['small'],
            text_color=COLORS['text_secondary']
        )
        date_label.pack(pady=2)
        date_label.bind("<Enter>", self.on_enter)
        date_label.bind("<Leave>", self.on_leave)
        
        # クリックイベント
        self.bind("<Button-1>", lambda e: self.on_click())
    
    def show_rename_dialog(self):
        """リネームダイアログ表示"""
        dialog = ctk.CTkToplevel(self)
        dialog.title("Rename Project")
        dialog.geometry("400x180")
        dialog.configure(fg_color=COLORS['bg_primary'])
        
        # モーダルにする
        dialog.transient(self.winfo_toplevel())
        dialog.grab_set()
        
        # 中央に配置
        dialog.update_idletasks()
        x = (dialog.winfo_screenwidth() // 2) - (400 // 2)
        y = (dialog.winfo_screenheight() // 2) - (180 // 2)
        dialog.geometry(f"+{x}+{y}")
        
        # ラベル
        label = ctk.CTkLabel(
            dialog,
            text="Project Name:",
            font=FONTS['body'],
            text_color=COLORS['text_primary']
        )
        label.pack(pady=(20, 10))
        
        # 入力フィールド
        entry = ctk.CTkEntry(
            dialog,
            width=350,
            height=40,
            font=FONTS['body'],
            fg_color=COLORS['bg_secondary']
        )
        entry.insert(0, self.project.display_name)
        entry.pack(pady=10)
        entry.focus()
        entry.select_range(0, 'end')
        
        # エンターキーで確定
        entry.bind("<Return>", lambda e: self.on_rename_confirm(dialog, entry))
        
        # ボタン
        button_frame = ctk.CTkFrame(dialog, fg_color='transparent')
        button_frame.pack(pady=20)
        
        save_button = ctk.CTkButton(
            button_frame,
            text="Save",
            width=150,
            fg_color=COLORS['accent_blue'],
            hover_color='#0051d5',
            command=lambda: self.on_rename_confirm(dialog, entry)
        )
        save_button.pack(side='left', padx=10)
        
        cancel_button = ctk.CTkButton(
            button_frame,
            text="Cancel",
            width=150,
            fg_color=COLORS['bg_tertiary'],
            hover_color=COLORS['border'],
            command=dialog.destroy
        )
        cancel_button.pack(side='left', padx=10)
    
    def on_rename_confirm(self, dialog, entry):
        """リネーム確定"""
        new_name = entry.get().strip()
        if new_name and new_name != self.project.display_name:
            self.session_manager.update_project_name(self.project.id, new_name)
            self.project.name = new_name
            self.name_label.configure(text=new_name)
            print(f"Project renamed: {new_name}")
        dialog.destroy()
    
    def open_powerpoint(self):
        """PowerPointを開く"""
        import subprocess
        subprocess.run(['open', self.ppt_path])
    
    def load_thumbnail(self):
        """サムネイル読み込み"""
        try:
            if self.project.screenshots:
                # 最初のスクリーンショットを使用
                screenshot_path = self.project.screenshots[0].path
                
                if not os.path.isabs(screenshot_path):
                    screenshot_path = os.path.abspath(screenshot_path)
                
                if os.path.exists(screenshot_path):
                    img = Image.open(screenshot_path)
                    
                    if img.mode != 'RGB':
                        img = img.convert('RGB')
                    
                    img.thumbnail((280, 150), Image.Resampling.LANCZOS)
                    
                    photo = ctk.CTkImage(
                        light_image=img,
                        dark_image=img,
                        size=img.size
                    )
                    
                    img_label = ctk.CTkLabel(self, image=photo, text="")
                    img_label.image = photo
                    img_label.pack(pady=(10, 0))
                    img_label.bind("<Button-1>", lambda e: self.on_click())
                    img_label.bind("<Enter>", self.on_enter)
                    img_label.bind("<Leave>", self.on_leave)
                    return
        except Exception as e:
            print(f"Failed to load thumbnail: {e}")
        
        # サムネイルがない場合
        placeholder = ctk.CTkLabel(
            self,
            text="📹",
            font=('SF Pro Display', 48),
            text_color=COLORS['text_secondary']
        )
        placeholder.pack(pady=(30, 0))
        placeholder.bind("<Button-1>", lambda e: self.on_click())
        placeholder.bind("<Enter>", self.on_enter)
        placeholder.bind("<Leave>", self.on_leave)
    
    def on_enter(self, event):
        """ホバー時"""
        if not self.is_hovering:
            self.is_hovering = True
            self.configure(fg_color=COLORS['bg_tertiary'])
            # 削除ボタンを表示
            self.delete_button.place(x=260, y=10)
    
    def on_leave(self, event):
        """ホバー解除時"""
        # カード外に出たかチェック
        x, y = self.winfo_pointerxy()
        widget = self.winfo_containing(x, y)
        
        # カード内のウィジェットでなければホバー解除
        if widget is None or not self.is_ancestor(widget):
            self.is_hovering = False
            self.configure(fg_color=COLORS['bg_secondary'])
            # 削除ボタンを非表示
            self.delete_button.place_forget()
    
    def is_ancestor(self, widget):
        """ウィジェットがこのカードの子孫かチェック"""
        while widget:
            if widget == self:
                return True
            widget = widget.master
        return False
    
    def show_delete_confirm(self):
        """削除確認ダイアログ表示"""
        from gui.delete_confirm_dialog import DeleteConfirmDialog
        DeleteConfirmDialog(
            self,
            project_id=self.project.id,
            on_confirm_callback=self.on_delete
        )
