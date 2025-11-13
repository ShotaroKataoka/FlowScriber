# Tasks: Lightweight Template Migration

## Implementation Checklist

### Phase 1: Code Modifications

- [x] **Modify `pptx_generator.rs`**
  - [x] Update `update_content_types` function to add PNG definition
  - [x] Update `generate_slides` function to use `slideLayout7.xml`

- [x] **Modify `export.rs`**
  - [x] Change template path from `template_dark.pptx` to `template.pptx`

- [x] **Update `tauri.conf.json`**
  - [x] Change resources from `template_dark.pptx` to `template.pptx`

### Phase 2: Template File Management

- [x] **Rename template file**
  - [x] `mv src-tauri/resources/template_dark.pptx src-tauri/resources/template.pptx`

- [x] **Delete old template**
  - [x] `rm src-tauri/resources/template_dark＿.pptx`

### Phase 3: Testing

- [ ] **Build and test**
  - [ ] `npm run tauri dev`
  - [ ] Create test recording
  - [ ] Export to PowerPoint
  - [ ] Open in PowerPoint - verify no errors
  - [ ] Verify blank layout (no extra elements)
  - [ ] Verify images display correctly

- [ ] **Test with markers**
  - [ ] Enable markers in settings
  - [ ] Export with markers
  - [ ] Verify markers display correctly

### Phase 4: Commit

- [ ] **Git commit**
  - [ ] Stage modified files
  - [ ] Commit with message: `♻️ refactor(export): migrate to lightweight template with blank layout`

---

## Implementation Details

### Task 1: Update `update_content_types`

**File**: `src-tauri/src/core/pptx_generator.rs`

**Location**: Line ~260-275

**Change**:
```rust
fn update_content_types(&self, slide_count: usize, temp_dir: &Path) -> Result<()> {
    let original = fs::read_to_string(temp_dir.join("[Content_Types].xml"))?;

    // Add PNG definition if not exists
    let with_png = if !original.contains("image/png") {
        original.replace(
            "<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">",
            "<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"png\" ContentType=\"image/png\"/>"
        )
    } else {
        original
    };

    let slide_overrides: Vec<String> = (0..slide_count)
        .map(|i| {
            format!(
                r#"<Override PartName="/ppt/slides/slide{}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>"#,
                i + 1
            )
        })
        .collect();

    let updated = with_png.replace("</Types>", &format!("{}</Types>", slide_overrides.join("")));

    fs::write(temp_dir.join("[Content_Types].xml"), updated)?;
    Ok(())
}
```

### Task 2: Update `generate_slides` - slideLayout reference

**File**: `src-tauri/src/core/pptx_generator.rs`

**Location**: Line ~180 (in `generate_slides` function)

**Change**:
```rust
// Find this line:
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout8.xml"/>

// Replace with:
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout7.xml"/>
```

### Task 3: Update `export.rs` - template path

**File**: `src-tauri/src/commands/export.rs`

**Location**: Line ~50

**Change**:
```rust
// Find this line:
.resolve("resources/template_dark.pptx", tauri::path::BaseDirectory::Resource)

// Replace with:
.resolve("resources/template.pptx", tauri::path::BaseDirectory::Resource)
```

### Task 4: Update `tauri.conf.json`

**File**: `src-tauri/tauri.conf.json`

**Location**: `bundle.resources` section

**Change**:
```json
"resources": [
  "resources/template.pptx"
]
```

---

**Created**: 2025-11-14
