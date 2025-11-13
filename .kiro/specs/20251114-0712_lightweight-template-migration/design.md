# Design: Lightweight Template Migration

## Overview

新しい軽量テンプレート（36KB）への移行と、PNG 定義の追加、Blank レイアウトの使用。

---

## Architecture Changes

### Modified Files

```
src-tauri/
├── src/
│   ├── core/pptx_generator.rs  # PNG定義追加、レイアウト変更
│   └── commands/export.rs      # パス変更
├── resources/
│   ├── template.pptx           # 新（リネーム）
│   └── template_dark＿.pptx     # 削除
└── tauri.conf.json             # resources更新
```

---

## Detailed Design

### 1. PNG Definition Addition

**File**: `src-tauri/src/core/pptx_generator.rs`

**Function**: `update_content_types`

**Current Implementation**:
```rust
fn update_content_types(&self, slide_count: usize, temp_dir: &Path) -> Result<()> {
    // Read original Content_Types.xml
    let original = fs::read_to_string(temp_dir.join("[Content_Types].xml"))?;

    // Generate slide overrides
    let slide_overrides: Vec<String> = (0..slide_count)
        .map(|i| {
            format!(
                r#"<Override PartName="/ppt/slides/slide{}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>"#,
                i + 1
            )
        })
        .collect();

    // Insert before closing </Types>
    let updated = original.replace("</Types>", &format!("{}</Types>", slide_overrides.join("")));

    fs::write(temp_dir.join("[Content_Types].xml"), updated)?;
    Ok(())
}
```

**New Implementation**:
```rust
fn update_content_types(&self, slide_count: usize, temp_dir: &Path) -> Result<()> {
    // Read original Content_Types.xml
    let original = fs::read_to_string(temp_dir.join("[Content_Types].xml"))?;

    // Add PNG definition if not exists
    let with_png = if !original.contains("image/png") {
        // Insert PNG definition after <Types> tag
        original.replace(
            "<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">",
            "<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"png\" ContentType=\"image/png\"/>"
        )
    } else {
        original
    };

    // Generate slide overrides
    let slide_overrides: Vec<String> = (0..slide_count)
        .map(|i| {
            format!(
                r#"<Override PartName="/ppt/slides/slide{}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>"#,
                i + 1
            )
        })
        .collect();

    // Insert before closing </Types>
    let updated = with_png.replace("</Types>", &format!("{}</Types>", slide_overrides.join("")));

    fs::write(temp_dir.join("[Content_Types].xml"), updated)?;
    Ok(())
}
```

**Changes**:
- PNG 定義の存在チェック
- 存在しない場合、`<Types>` タグの直後に挿入
- 冪等性を保証

---

### 2. Blank Layout Usage

**File**: `src-tauri/src/core/pptx_generator.rs`

**Function**: `generate_slides`

**Current**:
```rust
let slide_rels = format!(
    r#"<?xml version='1.0' encoding='UTF-8' standalone='yes'?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout8.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image{}.png"/>
</Relationships>"#,
    slide_num
);
```

**New**:
```rust
let slide_rels = format!(
    r#"<?xml version='1.0' encoding='UTF-8' standalone='yes'?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout7.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image{}.png"/>
</Relationships>"#,
    slide_num
);
```

**Changes**:
- `slideLayout8.xml` → `slideLayout7.xml`
- Blank レイアウトを使用

---

### 3. Template Path Update

**File**: `src-tauri/src/commands/export.rs`

**Current**:
```rust
let template_path = app_handle
    .path()
    .resolve("resources/template_dark.pptx", tauri::path::BaseDirectory::Resource)
    .map_err(|e| format!("Failed to resolve template path: {}", e))?;
```

**New**:
```rust
let template_path = app_handle
    .path()
    .resolve("resources/template.pptx", tauri::path::BaseDirectory::Resource)
    .map_err(|e| format!("Failed to resolve template path: {}", e))?;
```

---

### 4. Configuration Update

**File**: `src-tauri/tauri.conf.json`

**Current**:
```json
"resources": [
  "resources/template_dark.pptx"
]
```

**New**:
```json
"resources": [
  "resources/template.pptx"
]
```

---

## File Operations

### Template File Management

```bash
# 1. Rename new template
mv src-tauri/resources/template_dark.pptx src-tauri/resources/template.pptx

# 2. Delete old template
rm src-tauri/resources/template_dark＿.pptx
```

---

## Testing Strategy

### Manual Testing

1. **Export Test**:
   - 録画セッションを作成
   - PowerPoint にエクスポート
   - PowerPoint で開く
   - エラーが出ないことを確認

2. **Layout Test**:
   - 生成されたスライドが白紙であることを確認
   - 画像のみが表示されることを確認

3. **Marker Test**:
   - マーカー有効でエクスポート
   - マーカーが正しく表示されることを確認

### Verification Points

- [ ] PowerPoint でエラーなく開ける
- [ ] 画像が正しく表示される
- [ ] スライドが白紙（余計な要素なし）
- [ ] マーカーが正しく表示される
- [ ] ファイルサイズが適切

---

## Rollback Plan

問題が発生した場合：

1. 旧テンプレートを復元
2. コードを元に戻す
3. `tauri.conf.json` を元に戻す

---

**Created**: 2025-11-14
