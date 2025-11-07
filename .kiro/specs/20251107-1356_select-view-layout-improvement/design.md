# Design: Select画面レイアウト改善

## Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│  上部エリア（70%）                                       │
│  ┌──────────────────────┬──────────────────────────┐   │
│  │  動画プレーヤー      │  情報パネル              │   │
│  │  (VideoPlayer)       │  - 統計                  │   │
│  │                      │  - ボタン                │   │
│  └──────────────────────┴──────────────────────────┘   │
├─────────────────────────────────────────────────────────┤
│  下部エリア（30%）- サムネイル横スクロール              │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ →              │
│  │ 📷 │ │ 📷 │ │ 📷 │ │ 📷 │ │ 📷 │                 │
│  │ ☑  │ │ ☑  │ │ ☐  │ │ ☑  │ │ ☑  │                 │
│  └────┘ └────┘ └────┘ └────┘ └────┘                  │
└─────────────────────────────────────────────────────────┘
```

## Component Design

### 1. SelectView (メインフレーム)

```python
class SelectView(ctk.CTkFrame):
    def create_widgets(self):
        # 上下分割
        top_frame = ctk.CTkFrame(self, height=700)  # 70%
        top_frame.pack(fill='both', expand=True)
        
        bottom_frame = ctk.CTkFrame(self, height=300)  # 30%
        bottom_frame.pack(fill='x')
        
        # 上部: 動画プレーヤー（左右分割）
        # 下部: サムネイル横スクロール
```

### 2. サムネイル横スクロールエリア

```python
# 横スクロール可能なフレーム
thumbnail_scroll = ctk.CTkScrollableFrame(
    bottom_frame,
    orientation='horizontal',
    fg_color='transparent'
)

# サムネイルアイテムを横に配置
for screenshot in screenshots:
    item = ScreenshotItem(thumbnail_scroll, screenshot)
    item.pack(side='left', padx=5)
```

### 3. ScreenshotItem (サムネイルカード)

**サイズ**: 幅500px × 高さ380px

**レイアウト**:
```
┌──────────────────────┐
│                      │
│   サムネイル画像     │  480×270px
│   (480×270)          │
│                      │
├──────────────────────┤
│  ☑ 選択              │  チェックボックス
├──────────────────────┤
│  00:12.5             │  タイムスタンプ
│  ◀ ▶ ✓              │  調整ボタン
└──────────────────────┘
```

**選択状態**:
- 通常: `border_width=2, border_color='#333'`
- 選択中: `border_width=4, border_color='#1e90ff'`, `fg_color='#1e3a5f'`

### 4. 選択中の自動スクロール

```python
def on_screenshot_click(self, screenshot_item):
    # 選択状態を更新
    self.selected_item = screenshot_item
    
    # 全アイテムの選択状態をリセット
    for item in self.screenshot_items:
        item.set_selected(False)
    
    # クリックされたアイテムを選択状態に
    screenshot_item.set_selected(True)
    
    # スクロールして中央に表示
    self.scroll_to_center(screenshot_item)
```

## Data Flow

```
ユーザーがサムネイルをクリック
  ↓
on_screenshot_click()
  ↓
1. 選択状態を更新（視覚的フィードバック）
2. 動画プレーヤーをシーク
3. スクロールして中央に表示
```

## Implementation Details

### サムネイルサイズ計算

```python
# 元画像サイズ: 1440×900 (16:10)
# 目標サイズ: 480×270 (16:9)

img = Image.open(screenshot.path)
img.thumbnail((480, 270), Image.Resampling.LANCZOS)
```

### 横スクロールの実装

CustomTkinterの`CTkScrollableFrame`を使用：
```python
thumbnail_scroll = ctk.CTkScrollableFrame(
    parent,
    orientation='horizontal',
    height=400,
    fg_color='transparent'
)
```

### 選択中のスクロール

```python
def scroll_to_center(self, item):
    # アイテムの位置を取得
    item_x = item.winfo_x()
    item_width = item.winfo_width()
    
    # スクロールエリアの幅
    scroll_width = self.thumbnail_scroll.winfo_width()
    
    # 中央に表示するためのスクロール位置
    target_x = item_x - (scroll_width - item_width) / 2
    
    # スクロール
    self.thumbnail_scroll._parent_canvas.xview_moveto(
        target_x / self.thumbnail_scroll._parent_canvas.winfo_width()
    )
```

## UI/UX Considerations

### レスポンシブ対応

- 最小ウィンドウサイズ: 1200×800
- サムネイルサイズは固定（480×270）
- 横スクロールで対応

### パフォーマンス

- サムネイル画像は遅延読み込み不要（数百枚程度なら問題なし）
- 画像キャッシュは既存の仕組みを利用

---
**Created**: 2025-11-07
