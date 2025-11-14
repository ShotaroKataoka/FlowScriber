# Requirements: Lightweight Template Migration

## Background & Context

### Current Situation
- 現在のテンプレート: `template_dark.pptx` (2.7MB)
- 大量の不要なメディアファイル、レイアウト、拡張機能を含む
- 新しい軽量テンプレート: `template.pptx` (36KB) が追加された

### Problem
新しいテンプレートに切り替えると、生成されたPPTXが破損する：
- PowerPointで「コンテンツに問題が見つかりました」エラー
- 原因: 新テンプレートに PNG 定義がない
- 原因: 現在 `slideLayout8` を使用しているが、blank レイアウトが望ましい

## Objectives

1. 新しい軽量テンプレート（36KB）を使用可能にする
2. PNG 画像を正しく認識できるようにする
3. Blank レイアウト（`slideLayout7`）を使用する
4. テンプレートファイル名を `template.pptx` に統一する

## Scope

### In Scope
- `pptx_generator.rs` の修正
  - `update_content_types`: PNG 定義を追加
  - `generate_slides`: `slideLayout7` (blank) を使用
- テンプレートファイルの整理
  - 新: `template.pptx` (36KB) を使用
  - 旧: `template_dark＿.pptx` (2.7MB) を削除
- 設定ファイルの更新
  - `tauri.conf.json`: resources を `template.pptx` に変更
  - `export.rs`: パスを `template.pptx` に変更

### Out of Scope
- テンプレートの内部構造の変更
- 他のレイアウトのサポート
- テンプレートの動的切り替え機能

## Detailed Requirements

### 1. PNG 定義の追加

**背景**: 
新テンプレートの `[Content_Types].xml` に PNG 定義が存在しない

**要件**:
- `update_content_types` 関数で PNG 定義を追加
- `<Default Extension="png" ContentType="image/png"/>` を挿入
- 既に存在する場合は追加しない（冪等性）

### 2. Blank レイアウトの使用

**背景**:
現在 `slideLayout8` (objTx: オブジェクト+テキスト) を使用しているが、完全に白紙のスライドが望ましい

**要件**:
- `slideLayout7` (blank) に変更
- スライド生成時の参照を更新

**レイアウト一覧**:
```
slideLayout7: type="blank"  ← 使用
slideLayout8: type="objTx"  ← 現在
```

### 3. テンプレートファイルの統一

**要件**:
- 最終的なファイル名: `template.pptx`
- 現在の `template_dark.pptx` (36KB) を `template.pptx` にリネーム
- `template_dark＿.pptx` (2.7MB) を削除

### 4. 設定ファイルの更新

**tauri.conf.json**:
```json
"resources": [
  "resources/template.pptx"  // template_dark.pptx から変更
]
```

**export.rs**:
```rust
.resolve("resources/template.pptx", ...)  // template_dark.pptx から変更
```

## Success Criteria

1. 新テンプレートで生成された PPTX が PowerPoint で正常に開ける
2. 画像が正しく表示される
3. スライドが完全に白紙（blank レイアウト）
4. ファイルサイズが削減される（2.7MB → 36KB のテンプレート使用）

---
**Created**: 2025-11-14
