# Requirements: PowerPoint Export - テンプレートサイズ優先
**Related SPECs**: pptx-template-size-priority

## Background & Context

### User Problems

**現在の実装**:
- 画像の実サイズ（例: 1920x1080）でスライドサイズを上書き
- テンプレート（1280x720）が無理に拡大される
- PowerPointファイルが想定より大きくなる

**問題**:
- テンプレートのデザインが崩れる
- ファイルサイズが不必要に大きい
- 標準的なプレゼンテーションサイズ（720p）から逸脱

### Related Issues

- テンプレート: `template_dark.pptx` (1280x720, 16:9)
- 録画解像度: ディスプレイ依存（1920x1080以上が多い）

## Objectives

1. **テンプレートサイズの維持**
   - スライドサイズを1280x720 EMUに固定
   - テンプレートのデザインを保持

2. **画像品質の維持**
   - 画像ファイルは元のサイズを維持
   - PowerPoint内で拡大しても高品質

3. **適切な配置**
   - アスペクト比を保持
   - スライド内に収まるようにリサイズ計算
   - 中央配置

## Scope

### In Scope

- `pptx_generator.rs`の修正
  - テンプレートサイズを定数化
  - 画像表示サイズの計算ロジック追加
  - 中央配置オフセットの計算
  - スライドサイズの固定化

### Out of Scope

- 画像ファイルの実リサイズ（品質維持のため）
- テンプレートファイルの変更
- 他のexport機能への影響

## Detailed Requirements

### R1: テンプレートサイズの固定化

**要件**:
- スライドサイズを1280x720 EMU（12192000 x 6858000）に固定
- 画像サイズに関わらず、スライドサイズは変更しない

### R2: 画像表示サイズの計算

**要件**:
- 画像の実サイズを取得
- アスペクト比を保持したまま、スライド内に収まるサイズを計算
- スケール = min(template_width / image_width, template_height / image_height)

### R3: 中央配置

**要件**:
- 画像をスライドの中央に配置
- オフセット計算: x = (template_width - scaled_width) / 2

---
**Created**: 2025-11-12
