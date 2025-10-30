# Design: クリック位置強調機能

## ConfigManager拡張

### 新規設定項目
```python
# デフォルト設定
DEFAULT_CONFIG = {
    "click_offset": -0.6,
    "video_quality": "standard",
    "highlight": {
        "color": "#FF0000",
        "line_width": 3,
        "size_percent": 5,
        "fill": False
    }
}
```

### メソッド追加
```python
def get_highlight_settings(self):
    """強調設定取得"""
    return self.config.get("highlight", {
        "color": "#FF0000",
        "line_width": 3,
        "size_percent": 5,
        "fill": False
    })

def set_highlight_settings(self, settings):
    """強調設定保存"""
    self.config["highlight"] = settings
    self.save_config(self.config)
```

## SettingsDialog改修

### UI構成
```python
# スクロール可能なコンテンツフレーム内

# Click Offset設定（既存）
offset_frame = ...

# Video Quality設定（既存）
quality_frame = ...

# Highlight Settings（新規）
highlight_frame = ctk.CTkFrame(content_frame, fg_color=COLORS['bg_secondary'])
highlight_frame.pack(fill='x', padx=40, pady=20)

# タイトル
highlight_label = ctk.CTkLabel(
    highlight_frame,
    text="Highlight Settings",
    font=FONTS['heading']
)
highlight_label.pack(pady=(20, 10))

# Color
color_row = ctk.CTkFrame(highlight_frame, fg_color='transparent')
color_row.pack(fill='x', padx=20, pady=10)

color_label = ctk.CTkLabel(color_row, text="Color:")
color_label.pack(side='left', padx=(0, 10))

self.color_entry = ctk.CTkEntry(color_row, width=100)
self.color_entry.pack(side='left', padx=(0, 10))

# 色プレビュー
self.color_preview = ctk.CTkFrame(color_row, width=30, height=30)
self.color_preview.pack(side='left')

# Line Width
line_width_row = ctk.CTkFrame(highlight_frame, fg_color='transparent')
line_width_row.pack(fill='x', padx=20, pady=10)

line_width_label = ctk.CTkLabel(line_width_row, text="Line Width:")
line_width_label.pack(side='left', padx=(0, 10))

self.line_width_slider = ctk.CTkSlider(
    line_width_row,
    from_=1,
    to=10,
    number_of_steps=9
)
self.line_width_slider.pack(side='left', fill='x', expand=True, padx=(0, 10))

self.line_width_value = ctk.CTkLabel(line_width_row, text="3 pt")
self.line_width_value.pack(side='left')

# Size
size_row = ctk.CTkFrame(highlight_frame, fg_color='transparent')
size_row.pack(fill='x', padx=20, pady=10)

size_label = ctk.CTkLabel(size_row, text="Size:")
size_label.pack(side='left', padx=(0, 10))

self.size_slider = ctk.CTkSlider(
    size_row,
    from_=1,
    to=20,
    number_of_steps=19
)
self.size_slider.pack(side='left', fill='x', expand=True, padx=(0, 10))

self.size_value = ctk.CTkLabel(size_row, text="5 %")
self.size_value.pack(side='left')

# Fill
self.fill_checkbox = ctk.CTkCheckBox(
    highlight_frame,
    text="Fill (Transparent)"
)
self.fill_checkbox.pack(pady=10)
```

### バリデーション
```python
def validate_color(self, color):
    """HEXカラーコードバリデーション"""
    import re
    pattern = r'^#[0-9A-Fa-f]{6}$'
    return re.match(pattern, color) is not None

def update_color_preview(self, event=None):
    """色プレビュー更新"""
    color = self.color_entry.get()
    if self.validate_color(color):
        self.color_preview.configure(fg_color=color)
    else:
        self.color_preview.configure(fg_color='gray')
```

## ExportView改修

### チェックボックス追加
```python
# 既存のUI要素の後に追加

# Highlight Click Positionsチェックボックス
self.highlight_checkbox = ctk.CTkCheckBox(
    self,
    text="Highlight Click Positions",
    font=FONTS['body']
)
self.highlight_checkbox.pack(pady=10)
self.highlight_checkbox.select()  # デフォルトでチェック
```

### PowerPoint生成時に渡す
```python
def generate_ppt(self):
    """PowerPoint生成"""
    highlight_enabled = self.highlight_checkbox.get()
    
    generator = PPTGenerator()
    generator.generate(
        self.session,
        selected_screenshots,
        highlight_enabled=highlight_enabled
    )
```

## PPTGenerator改修

### generate()メソッド
```python
def generate(self, session, screenshots, highlight_enabled=False):
    """PowerPoint生成"""
    prs = Presentation()
    prs.slide_width = Inches(16)
    prs.slide_height = Inches(9)
    
    # 強調設定取得
    highlight_settings = None
    if highlight_enabled:
        highlight_settings = self.config_manager.get_highlight_settings()
    
    for screenshot in screenshots:
        slide = prs.slides.add_slide(prs.slide_layouts[6])
        
        # 画像追加
        left = Inches(2)
        top = Inches(0.5)
        width = Inches(12)
        height = Inches(8)
        
        slide.shapes.add_picture(screenshot.path, left, top, width, height)
        
        # クリック位置強調
        if highlight_enabled and screenshot.click_position:
            self.add_highlight(
                slide,
                screenshot,
                left, top, width, height,
                highlight_settings
            )
    
    prs.save(output_path)
```

### add_highlight()メソッド
```python
def add_highlight(self, slide, screenshot, left, top, width, height, settings):
    """クリック位置に楕円追加"""
    from pptx.enum.shapes import MSO_SHAPE
    from pptx.util import Pt
    from pptx.dml.color import RGBColor
    
    x, y = screenshot.click_position
    
    # 画像の元サイズを取得
    from PIL import Image
    img = Image.open(screenshot.path)
    original_width, original_height = img.size
    
    # 画像上の相対位置を計算
    rel_x = x / original_width
    rel_y = y / original_height
    
    # PowerPoint上の絶対位置
    abs_x = left + (width * rel_x)
    abs_y = top + (height * rel_y)
    
    # 楕円サイズ
    size_percent = settings['size_percent']
    ellipse_size = min(width, height) * (size_percent / 100)
    
    # 楕円追加
    ellipse = slide.shapes.add_shape(
        MSO_SHAPE.OVAL,
        abs_x - ellipse_size / 2,
        abs_y - ellipse_size / 2,
        ellipse_size,
        ellipse_size
    )
    
    # スタイル設定
    if settings['fill']:
        ellipse.fill.solid()
        color_rgb = self.hex_to_rgb(settings['color'])
        ellipse.fill.fore_color.rgb = RGBColor(*color_rgb)
        ellipse.fill.transparency = 0.5  # 半透明
    else:
        ellipse.fill.background()  # 透明
    
    # 枠線
    color_rgb = self.hex_to_rgb(settings['color'])
    ellipse.line.color.rgb = RGBColor(*color_rgb)
    ellipse.line.width = Pt(settings['line_width'])

def hex_to_rgb(self, hex_color):
    """HEXカラーコードをRGBに変換"""
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))
```

## Screenshot拡張

### click_position追加
```python
@dataclass
class Screenshot:
    id: str
    path: str
    timestamp: float
    selected: bool = True
    click_position: tuple = None  # (x, y) or None
```

### SessionManager改修
```python
def save_session(self, session):
    """セッション保存"""
    session_data = {
        "id": session.id,
        "name": session.name,
        "timestamp": session.timestamp,
        "video_path": session.video_path,
        "events_path": session.events_path,
        "screenshots": [
            {
                "id": s.id,
                "path": s.path,
                "timestamp": s.timestamp,
                "selected": s.selected,
                "click_position": s.click_position  # 追加
            }
            for s in session.screenshots
        ]
    }
    # ...
```

## データフロー

```
1. 録画時: クリック位置を記録（既存）
2. フレーム抽出時: Screenshot.click_positionに保存
3. Export画面: "Highlight Click Positions"チェックボックス
4. 設定画面: 楕円スタイル設定
5. PowerPoint生成:
   - highlight_enabled=Trueの場合
   - 各スクリーンショットのclick_positionを取得
   - 楕円を画像の上に配置
```

## エラーハンドリング

### HEXカラーコード
- 不正な形式の場合: デフォルト値（#FF0000）を使用
- 警告メッセージ表示

### クリック位置
- click_positionがNoneの場合: 楕円を追加しない
- 画像サイズ取得失敗: 楕円を追加しない
