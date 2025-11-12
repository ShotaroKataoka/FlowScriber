# Design: サムネイル遅延読み込み

## Architecture Overview

```
SelectView
├─ screenshot_frame (CTkScrollableFrame)
│  └─ スクロールイベント監視
│
└─ ScreenshotItem (複数)
   ├─ プレースホルダー表示
   ├─ 遅延読み込み
   └─ 画像解放
```

## Component Design

### 1. ScreenshotItem の拡張

**新しい状態管理**:
```python
class ScreenshotItem:
    def __init__(self, ...):
        self.is_loaded = False  # 画像読み込み済みフラグ
        self.placeholder_label = None  # プレースホルダー
        self.img_label = None  # 実際の画像
```

**プレースホルダー表示**:
```python
def show_placeholder(self):
    """プレースホルダー表示"""
    if self.placeholder_label is None:
        self.placeholder_label = ctk.CTkLabel(
            self.thumbnail_frame,
            text="",
            width=380,
            height=210,
            fg_color='#2b2b2b'  # グレー
        )
        self.placeholder_label.pack()
```

**遅延読み込み**:
```python
def load_thumbnail_lazy(self):
    """遅延読み込み"""
    if self.is_loaded:
        return
    
    # プレースホルダーを削除
    if self.placeholder_label:
        self.placeholder_label.destroy()
        self.placeholder_label = None
    
    # 画像を読み込み
    self.load_thumbnail(self.thumbnail_frame)
    self.is_loaded = True
```

**画像解放**:
```python
def unload_thumbnail(self):
    """画像解放"""
    if not self.is_loaded:
        return
    
    # 画像を削除
    if self.img_label:
        self.img_label.destroy()
        self.img_label = None
    
    # プレースホルダーを表示
    self.show_placeholder()
    self.is_loaded = False
```

### 2. SelectView の拡張

**スクロール監視**:
```python
def setup_lazy_loading(self):
    """遅延読み込みのセットアップ"""
    # スクロールイベントをバインド
    canvas = self.screenshot_frame._parent_canvas
    canvas.bind('<Configure>', self.on_scroll)
    canvas.bind('<MouseWheel>', self.on_scroll)
```

**表示範囲の計算**:
```python
def get_visible_range(self):
    """表示範囲のアイテムインデックスを取得"""
    canvas = self.screenshot_frame._parent_canvas
    
    # スクロール位置
    scroll_y = canvas.yview()[0]  # 0.0-1.0
    
    # 表示領域の高さ
    canvas_height = canvas.winfo_height()
    
    # 全体の高さ
    scroll_region = canvas.cget('scrollregion').split()
    if not scroll_region:
        return 0, len(self.screenshot_items)
    
    total_height = float(scroll_region[3])
    
    # アイテムの高さ（カード高さ220px + パディング5px × 2）
    item_height = 230
    
    # 表示範囲のインデックス
    start_y = scroll_y * total_height
    end_y = start_y + canvas_height
    
    start_index = max(0, int(start_y / item_height) - 3)  # 上3アイテム先読み
    end_index = min(len(self.screenshot_items), int(end_y / item_height) + 4)  # 下3アイテム先読み
    
    return start_index, end_index
```

**読み込み制御**:
```python
def on_scroll(self, event=None):
    """スクロール時の処理"""
    start_index, end_index = self.get_visible_range()
    
    for i, item in enumerate(self.screenshot_items):
        if start_index <= i < end_index:
            # 表示範囲内: 読み込み
            item.load_thumbnail_lazy()
        else:
            # 表示範囲外: 解放
            item.unload_thumbnail()
```

## Data Flow

```
初期表示
  ↓
全アイテムにプレースホルダー表示
  ↓
表示範囲のアイテムのみ画像読み込み
  ↓
スクロール
  ↓
表示範囲を再計算
  ↓
新たに表示範囲に入ったアイテムを読み込み
範囲外のアイテムを解放
```

## Performance Considerations

### 初期表示

- 全アイテム生成: 666個のウィジェット（軽量）
- 画像読み込み: 最初の10-20枚のみ
- 表示時間: 1秒以内

### スクロール

- スクロールイベント: 頻繁に発生
- 読み込み判定: 軽量な計算のみ
- 画像読み込み: 先読みにより遅延なし

### メモリ使用量

- 表示範囲: 約20-30枚（先読み含む）
- 1枚あたり: 約240KB（380×210×3バイト）
- 合計: 約6-7MB（従来の160MBから大幅削減）

## Edge Cases

### スクロール高速移動

- 先読み範囲を超えて高速スクロールした場合
- 対応: 画像読み込み中はプレースホルダー表示

### タイムスタンプ調整

- ✓ボタンで画像を再抽出した場合
- 対応: `reload_thumbnail()`で`is_loaded`をリセット

---
**Created**: 2025-11-07
