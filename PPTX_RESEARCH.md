# python-pptx 機能調査レポート

## 概要

python-pptxは、PythonでPowerPoint (.pptx) ファイルを作成・編集できるライブラリです。
FlowScriberでの活用可能性を調査しました。

## できること ✅

### 1. スライド作成・レイアウト
- 新規プレゼンテーション作成
- スライドサイズ設定（16:9, 4:3など）
- レイアウト選択（タイトル、空白など）
- 既存のPPTXファイルを読み込んで編集

### 2. テキスト
- **テキストボックス追加**
  - 位置・サイズ指定
  - 複数段落
  - 箇条書き（レベル指定）
- **フォーマット**
  - フォントサイズ
  - フォント色
  - 太字、斜体、下線
  - 配置（左、中央、右）
  - 行間

### 3. 図形
- **基本図形**
  - 矩形、円、三角形
  - 矢印（右矢印、左矢印、両矢印など）
  - 吹き出し（角丸矩形、雲形など）
  - 線、多角形
- **スタイル**
  - 塗りつぶし色（単色、グラデーション）
  - 枠線の色・太さ
  - 透明度
  - 回転

### 4. 画像
- **画像追加**
  - PNG, JPEG対応
  - 位置・サイズ指定
  - トリミング
  - 透明度

### 5. 表
- **表作成**
  - 行・列数指定
  - セルの結合
  - セルの色
  - セル内テキストフォーマット
  - 枠線のスタイル

### 6. グループ化
- 複数の図形をグループ化
- グループ全体の移動・サイズ変更

### 7. その他
- スライドノート追加
- スライドの順序変更
- スライド削除
- プレゼンテーションプロパティ（作成者、タイトルなど）

## できないこと ❌

### 1. アニメーション
- オブジェクトのアニメーション効果
- 入場・退場アニメーション

### 2. トランジション
- スライド間のトランジション効果

### 3. スライドマスター
- スライドマスターの完全な制御
- テーマの適用

### 4. 高度な図形
- フリーフォーム（自由曲線）
- 一部の複雑な図形

### 5. チャート
- グラフの完全な制御（基本的なものは可能だが制限あり）

### 6. マルチメディア
- 動画・音声の埋め込み

## FlowScriberでの活用案

### 現在の実装
```python
# 1スライド1画像、中央配置
slide = prs.slides.add_slide(prs.slide_layouts[6])
slide.shapes.add_picture(image_path, left, top, width, height)
```

### 拡張案

#### 1. 画像 + 説明文
```python
# 画像
slide.shapes.add_picture(image_path, Inches(1), Inches(1), Inches(12), Inches(6))

# 説明文
text_box = slide.shapes.add_textbox(Inches(1), Inches(7.5), Inches(12), Inches(1))
text_frame = text_box.text_frame
text_frame.text = "手順1: AWSコンソールにログイン"
text_frame.paragraphs[0].font.size = Pt(24)
```

#### 2. 画像 + 矢印・吹き出しで注釈
```python
# 画像
slide.shapes.add_picture(image_path, Inches(1), Inches(1), Inches(12), Inches(6))

# 矢印
arrow = slide.shapes.add_shape(
    MSO_SHAPE.RIGHT_ARROW,
    Inches(3), Inches(3), Inches(2), Inches(0.5)
)
arrow.fill.solid()
arrow.fill.fore_color.rgb = RGBColor(255, 0, 0)

# 吹き出し
callout = slide.shapes.add_shape(
    MSO_SHAPE.ROUNDED_RECTANGLE,
    Inches(5.5), Inches(2.5), Inches(3), Inches(1)
)
callout.fill.solid()
callout.fill.fore_color.rgb = RGBColor(255, 255, 200)
callout.line.color.rgb = RGBColor(255, 0, 0)
callout.line.width = Pt(2)

callout_text = callout.text_frame
callout_text.text = "ここをクリック"
callout_text.paragraphs[0].font.size = Pt(18)
callout_text.paragraphs[0].font.color.rgb = RGBColor(255, 0, 0)
```

#### 3. 画像 + 手順番号
```python
# 画像
slide.shapes.add_picture(image_path, Inches(1), Inches(1), Inches(12), Inches(6))

# 手順番号（円形）
circle = slide.shapes.add_shape(
    MSO_SHAPE.OVAL,
    Inches(0.5), Inches(0.5), Inches(0.8), Inches(0.8)
)
circle.fill.solid()
circle.fill.fore_color.rgb = RGBColor(0, 112, 192)

number_text = circle.text_frame
number_text.text = "1"
number_text.paragraphs[0].font.size = Pt(36)
number_text.paragraphs[0].font.bold = True
number_text.paragraphs[0].font.color.rgb = RGBColor(255, 255, 255)
number_text.paragraphs[0].alignment = PP_ALIGN.CENTER
```

#### 4. 複数画像を1スライドに配置
```python
# 2x2グリッド
images = [img1, img2, img3, img4]
positions = [
    (Inches(0.5), Inches(1)),
    (Inches(8.5), Inches(1)),
    (Inches(0.5), Inches(5)),
    (Inches(8.5), Inches(5))
]

for img, (left, top) in zip(images, positions):
    slide.shapes.add_picture(img, left, top, Inches(7), Inches(3.5))
```

#### 5. 表形式で手順を整理
```python
# タイトル
title_box = slide.shapes.add_textbox(Inches(0.5), Inches(0.5), Inches(15), Inches(1))
title_frame = title_box.text_frame
title_frame.text = "手順一覧"
title_frame.paragraphs[0].font.size = Pt(36)

# 表
rows, cols = 4, 2
table = slide.shapes.add_table(rows, cols, Inches(1), Inches(2), Inches(14), Inches(5)).table

# ヘッダー
table.cell(0, 0).text = "手順"
table.cell(0, 1).text = "説明"

# データ
table.cell(1, 0).text = "1"
table.cell(1, 1).text = "AWSコンソールにログイン"

table.cell(2, 0).text = "2"
table.cell(2, 1).text = "EC2ダッシュボードを開く"

table.cell(3, 0).text = "3"
table.cell(3, 1).text = "インスタンスを起動"
```

## 推奨される拡張機能

### Phase 1: 説明文追加
- 各スライドに説明文を追加できる機能
- UI: Export画面で説明文入力フィールド

### Phase 2: 注釈機能
- 画像に矢印・吹き出しを追加
- UI: 画像編集画面で注釈ツール

### Phase 3: 手順番号
- 自動的に手順番号を追加
- UI: Export画面で「手順番号を追加」チェックボックス

### Phase 4: レイアウト選択
- 1スライド1画像 / 2x2グリッド / 表形式
- UI: Export画面でレイアウト選択

### Phase 5: テンプレート
- 会社ロゴ、ヘッダー・フッター
- UI: 設定画面でテンプレート選択

## 技術的な制約

### パフォーマンス
- 大量のスライド（100枚以上）でも問題なし
- 画像サイズが大きいとファイルサイズが増大

### 互換性
- PowerPoint 2007以降で開ける
- LibreOffice Impressでも開ける（一部機能制限あり）

### 依存関係
- python-pptx: 0.6.23
- Pillow: 画像処理に必要

## まとめ

python-pptxは、FlowScriberの機能拡張に十分な機能を提供しています。

**現在の実装**: 1スライド1画像、中央配置

**拡張可能な機能**:
1. ✅ 説明文追加（簡単）
2. ✅ 矢印・吹き出しで注釈（中程度）
3. ✅ 手順番号（簡単）
4. ✅ 複数画像を1スライドに配置（簡単）
5. ✅ 表形式で手順を整理（中程度）

**制約**:
- ❌ アニメーション・トランジション（不可能）
- ❌ 動画埋め込み（不可能）

FlowScriberの目的（操作手順書作成）には十分な機能があります。
