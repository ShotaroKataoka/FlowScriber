# Requirements: クリック位置強調機能

## 背景

スクリーンショットにクリック位置が記録されているが、PowerPointでは視覚的に分からない。
クリック位置を楕円で強調表示したい。

## 目的

PowerPoint生成時に、クリック位置を楕円で強調表示する機能を追加する。

## 機能要件

### 1. Export画面にオプション追加

#### チェックボックス
- **ラベル**: "Highlight Click Positions"
- **デフォルト**: チェックあり
- **動作**: チェックありの場合、クリック位置に楕円を追加

### 2. 設定画面に強調スタイル設定追加

#### 設定グループ: "PowerPoint Export"
- Click Offset（既存）
- Video Quality（既存）
- **Highlight Settings（新規）**

#### Highlight Settings
```
┌─────────────────────────────────────┐
│ Highlight Settings                  │
├─────────────────────────────────────┤
│ Color: [#FF0000]  [色選択ボタン]    │
│ Line Width: [3] pt                  │
│ Size: [5] % of image                │
│ Fill: [ ] Transparent               │
└─────────────────────────────────────┘
```

##### Color
- HEXカラーコード入力（例: #FF0000）
- デフォルト: #FF0000（赤）

##### Line Width
- 枠線の太さ（pt）
- 範囲: 1-10
- デフォルト: 3

##### Size
- 楕円のサイズ（画像サイズの%）
- 範囲: 1-20
- デフォルト: 5

##### Fill
- チェックあり: 塗りつぶしあり（半透明）
- チェックなし: 塗りつぶしなし（透明）
- デフォルト: チェックなし

### 3. PowerPoint生成時の処理

#### データの流れ
1. Screenshot.click_position (x, y) を取得
2. 画像サイズを取得
3. 画像上の相対位置を計算
4. 設定から楕円スタイルを取得
5. 楕円を画像の上に配置

#### 楕円の配置
```python
# 画像追加
slide.shapes.add_picture(image_path, left, top, width, height)

# クリック位置に楕円追加
if highlight_enabled and screenshot.click_position:
    x, y = screenshot.click_position
    
    # 画像上の相対位置を計算
    rel_x = x / screenshot.original_width
    rel_y = y / screenshot.original_height
    
    # PowerPoint上の絶対位置
    abs_x = left + (width * rel_x)
    abs_y = top + (height * rel_y)
    
    # 楕円サイズ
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
    ellipse.fill.background()  # 透明
    ellipse.line.color.rgb = RGBColor.from_string(color)
    ellipse.line.width = Pt(line_width)
```

## 非機能要件

### ユーザビリティ
- 設定画面で色をプレビュー表示
- HEXカラーコード入力時にバリデーション

### パフォーマンス
- 楕円追加による生成時間の増加は最小限

## 制約条件

- クリック位置が記録されていないスクリーンショットには楕円を追加しない

## 成功基準

- Export画面で「Highlight Click Positions」チェックボックスが表示される
- 設定画面で楕円スタイルを設定できる
- PowerPoint生成時にクリック位置に楕円が追加される
- 楕円の色・サイズ・枠線が設定通りに表示される
