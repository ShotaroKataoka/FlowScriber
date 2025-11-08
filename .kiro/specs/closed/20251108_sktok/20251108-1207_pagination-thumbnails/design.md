# Design: サムネイルページング実装

## Architecture

### Data Flow
```
User clicks page button
  → Calculate page range (start_index, end_index)
  → Destroy all existing ScreenshotItems
  → Create ScreenshotItems for current page
  → Update page number display
  → Update button states
```

## Implementation Details

### 1. State Management

```python
class SelectView:
    def __init__(self, ...):
        self.current_page = 0  # 0-indexed
        self.page_size = 50
```

### 2. Page Calculation

```python
def get_total_pages(self):
    return math.ceil(len(self.session.screenshots) / self.page_size)

def get_page_range(self, page):
    start = page * self.page_size
    end = min(start + self.page_size, len(self.session.screenshots))
    return start, end
```

### 3. UI Layout

```
統計バー
┌─────────────────────────────────────────┐
│ Selected: 10 / 176    [◀] 1 / 4 [▶]   │
└─────────────────────────────────────────┘
```

### 4. Page Switching

```python
def change_page(self, page):
    # Destroy existing items
    for item in self.screenshot_items:
        item.destroy()
    self.screenshot_items.clear()
    
    # Create new items for page
    start, end = self.get_page_range(page)
    for screenshot in self.session.screenshots[start:end]:
        item = ScreenshotItem(...)
        item.pack(fill='x', pady=5)
        self.screenshot_items.append(item)
    
    # Update UI
    self.current_page = page
    self.update_page_controls()
```

### 5. Button States

- 最初のページ: 前へボタン無効
- 最後のページ: 次へボタン無効

## Technical Decisions

### サムネイルサイズ
- 380×210に戻す
- 理由: ページングなので常に50枚以下、メモリ問題なし

### ページサイズ
- 50枚固定
- 理由: シンプルさ優先、将来的に可変にも対応可能

### 破棄・再作成
- ページ切り替え時に完全に破棄
- 理由: CustomTkinterの制限を完全に回避

---
**Created**: 2025-11-08
