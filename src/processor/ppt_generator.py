from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor
from typing import List
from PIL import Image
from models.session import Screenshot
from config.config_manager import ConfigManager


class PPTGenerator:
    def __init__(self):
        self.config_manager = ConfigManager()
    
    def generate(self, screenshots: List[Screenshot], output_path: str, highlight_enabled: bool = False) -> None:
        """スクリーンショットからPowerPointを生成"""
        # プレゼンテーションを作成
        prs = Presentation()

        # スライドサイズを16:9に設定
        prs.slide_width = Inches(10)
        prs.slide_height = Inches(5.625)
        
        # 強調設定取得
        highlight_settings = None
        if highlight_enabled:
            highlight_settings = self.config_manager.get_highlight_settings()

        for screenshot in screenshots:
            # 空白スライドを追加
            blank_slide_layout = prs.slide_layouts[6]  # 空白レイアウト
            slide = prs.slides.add_slide(blank_slide_layout)

            # 画像のサイズを取得
            img = Image.open(screenshot.path)
            img_width, img_height = img.size
            img_aspect = img_width / img_height

            # スライドのサイズ
            slide_width = prs.slide_width
            slide_height = prs.slide_height
            slide_aspect = slide_width / slide_height

            # アスペクト比を維持しながら画像をフィット
            if img_aspect > slide_aspect:
                # 画像が横長 → 幅に合わせる
                width = slide_width
                height = int(slide_width / img_aspect)
            else:
                # 画像が縦長 → 高さに合わせる
                height = slide_height
                width = int(slide_height * img_aspect)

            # 中央配置
            left = (slide_width - width) // 2
            top = (slide_height - height) // 2

            # 画像を追加
            slide.shapes.add_picture(
                screenshot.path,
                left,
                top,
                width=width,
                height=height
            )
            
            # クリック位置強調
            if highlight_enabled and screenshot.click_position and highlight_settings:
                self.add_highlight(
                    slide,
                    screenshot,
                    left, top, width, height,
                    img_width, img_height,
                    highlight_settings
                )

            print(f'Added slide: {screenshot.path}')

        # PowerPointを保存
        prs.save(output_path)
        print(f'PowerPoint generated: {output_path}')
    
    def add_highlight(self, slide, screenshot, left, top, width, height, img_width, img_height, settings):
        """クリック位置に楕円追加"""
        x, y = screenshot.click_position
        
        # 画像上の相対位置を計算
        rel_x = x / img_width
        rel_y = y / img_height
        
        # PowerPoint上の絶対位置
        abs_x = left + (width * rel_x)
        abs_y = top + (height * rel_y)
        
        # 楕円サイズ
        width_percent = settings.get('width_percent', 5)
        height_percent = settings.get('height_percent', 5)
        ellipse_width = width * (width_percent / 100)
        ellipse_height = height * (height_percent / 100)
        
        # 楕円追加
        ellipse = slide.shapes.add_shape(
            MSO_SHAPE.OVAL,
            abs_x - ellipse_width / 2,
            abs_y - ellipse_height / 2,
            ellipse_width,
            ellipse_height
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
