# Design: Export画面の視認性改善

## レイアウト設計

### 全体構成

```
┌─────────────────────────────────────────────────────────┐
│  Export to PowerPoint                                   │
│  Selected: 105 slides                                   │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│  │              │ │              │ │              │   │
│  │     IMG      │ │     IMG      │ │     IMG      │   │
│  │              │ │              │ │              │   │
│  │   1  00:05   │ │   2  00:12   │ │   3  00:18   │   │
│  └──────────────┘ └──────────────┘ └──────────────┘   │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│  │              │ │              │ │              │   │
│  │     IMG      │ │     IMG      │ │     IMG      │   │
│  │              │ │              │ │              │   │
│  │   4  00:25   │ │   5  00:32   │ │   6  00:40   │   │
│  └──────────────┘ └──────────────┘ └──────────────┘   │
│  (スクロール可能、100枚以上)                             │
├─────────────────────────────────────────────────────────┤
│  [Generate PowerPoint]  [📁 Open Folder]                │
└─────────────────────────────────────────────────────────┘
```

### 拡大表示モーダル

```
┌─────────────────────────────────────────────────────────┐
│                                                    [×]  │
│                                                         │
│                                                         │
│                    ┌─────────────────┐                 │
│                    │                 │                 │
│                    │                 │                 │
│                    │   Full Image    │                 │
│                    │                 │                 │
│                    │                 │                 │
│                    └─────────────────┘                 │
│                                                         │
│                  Slide 3 - 00:18                        │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## コンポーネント設計

### ExportView改修

```python
class ExportView(ctk.CTkFrame):
    def __init__(self, parent, session):
        # ヘッダー
        self.create_header()
        
        # グリッドレイアウト
        self.create_grid()
        
        # ボタン
        self.create_buttons()
    
    def create_grid(self):
        """3列グリッドレイアウト"""
        scroll_frame = ctk.CTkScrollableFrame(...)
        
        for idx, screenshot in enumerate(selected_screenshots):
            row = idx // 3
            col = idx % 3
            
            card = ExportScreenshotCard(
                scroll_frame,
                screenshot,
                index=idx + 1,
                total=len(selected_screenshots),
                on_click=self.show_fullscreen
            )
            card.grid(row=row, column=col, padx=10, pady=10)
```

### ExportScreenshotCard

```python
class ExportScreenshotCard(ctk.CTkFrame):
    def __init__(self, parent, screenshot, index, total, on_click):
        # サムネイル（350px幅）
        self.load_thumbnail(350)
        
        # 情報表示
        info_text = f"{index}  {timestamp_str}"
        
        # クリックイベント
        self.bind("<Button-1>", lambda e: on_click(screenshot, index))
```

### FullscreenImageDialog

```python
class FullscreenImageDialog(ctk.CTkToplevel):
    def __init__(self, parent, screenshot, index, total):
        # モーダル設定
        self.transient(parent)
        self.grab_set()
        
        # 全画面表示
        self.attributes('-fullscreen', True)
        
        # 画像表示（元の解像度）
        self.load_fullsize_image()
        
        # 閉じるボタン
        close_button = ctk.CTkButton(text="×", command=self.destroy)
        
        # ESCキーで閉じる
        self.bind("<Escape>", lambda e: self.destroy())
        
        # 情報表示
        info_label = ctk.CTkLabel(text=f"Slide {index}/{total} - {timestamp}")
```

## サムネイル生成

### サイズ設定

```python
THUMBNAIL_WIDTH = 350
THUMBNAIL_HEIGHT = int(THUMBNAIL_WIDTH * 9 / 16)  # 16:9の場合

img.thumbnail((THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT), Image.Resampling.LANCZOS)
```

### パフォーマンス最適化

- PIL.Imageのサムネイル生成を使用
- LANCZOSリサンプリングで高品質
- メモリ効率的

## グリッドレイアウト

### 3列グリッド

```python
for idx, screenshot in enumerate(selected_screenshots):
    row = idx // 3
    col = idx % 3
    
    card.grid(row=row, column=col, padx=10, pady=10, sticky='nsew')

# 列の重み設定
for i in range(3):
    scroll_frame.grid_columnconfigure(i, weight=1)
```

### スクロール

- CTkScrollableFrameを使用
- 自動スクロールバー
- マウスホイール対応

## 拡大表示

### モーダルダイアログ

```python
dialog = ctk.CTkToplevel(parent)
dialog.transient(parent)
dialog.grab_set()
dialog.attributes('-fullscreen', True)
dialog.configure(fg_color='black')
```

### 画像表示

```python
# 元の解像度で読み込み
img = Image.open(screenshot.path)

# 画面サイズに合わせて縮小（アスペクト比維持）
screen_width = dialog.winfo_screenwidth()
screen_height = dialog.winfo_screenheight()

img.thumbnail((screen_width - 100, screen_height - 100), Image.Resampling.LANCZOS)

photo = ctk.CTkImage(light_image=img, dark_image=img, size=img.size)
```

### 閉じる操作

- 閉じるボタン（右上）
- ESCキー
- 背景クリック（将来実装）

## パフォーマンス考慮

### 遅延読み込み（将来実装）

- 最初は表示範囲のみ読み込み
- スクロールに応じて追加読み込み

### メモリ管理

- サムネイルは適切なサイズに縮小
- 拡大表示時のみ元の解像度を読み込み
- ダイアログを閉じたら画像を解放

## エラーハンドリング

### 画像読み込み失敗

- プレースホルダー表示
- エラーメッセージ

### 大量の画像

- 100枚以上でも動作確認
- パフォーマンス劣化時は警告
