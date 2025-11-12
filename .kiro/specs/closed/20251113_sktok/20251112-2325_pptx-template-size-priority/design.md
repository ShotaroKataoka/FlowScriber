# Design: PowerPoint Export - テンプレートサイズ優先
**Related SPECs**: pptx-template-size-priority

## Implementation

### Constants

```rust
// Template size (1280x720 at 96 DPI)
const TEMPLATE_WIDTH_EMU: i64 = 12192000;   // 1280 * 9525
const TEMPLATE_HEIGHT_EMU: i64 = 6858000;   // 720 * 9525
```

### Image Sizing Logic

```rust
fn calculate_image_size(image_width_emu: i64, image_height_emu: i64) -> (i64, i64, i64, i64) {
    // Calculate scale to fit in template
    let scale = f64::min(
        TEMPLATE_WIDTH_EMU as f64 / image_width_emu as f64,
        TEMPLATE_HEIGHT_EMU as f64 / image_height_emu as f64
    );
    
    // Calculate scaled dimensions
    let scaled_width = (image_width_emu as f64 * scale) as i64;
    let scaled_height = (image_height_emu as f64 * scale) as i64;
    
    // Calculate center offset
    let offset_x = (TEMPLATE_WIDTH_EMU - scaled_width) / 2;
    let offset_y = (TEMPLATE_HEIGHT_EMU - scaled_height) / 2;
    
    (scaled_width, scaled_height, offset_x, offset_y)
}
```

### Changes

**1. `generate()` method**:
```rust
// Get image dimensions (for display size calculation)
let (image_width_emu, image_height_emu) = if !image_paths.is_empty() {
    self.get_image_dimensions_emu(&image_paths[0])?
} else {
    (TEMPLATE_WIDTH_EMU, TEMPLATE_HEIGHT_EMU)
};

// Calculate display size
let (scaled_width, scaled_height, offset_x, offset_y) = 
    calculate_image_size(image_width_emu, image_height_emu);

// Generate slides with calculated size
self.generate_slides(image_paths, &temp_dir, scaled_width, scaled_height, offset_x, offset_y)?;

// Update presentation with template size (fixed)
self.update_presentation(image_paths.len(), &temp_dir)?;
```

**2. `generate_slides()` signature**:
```rust
fn generate_slides(
    &self, 
    image_paths: &[PathBuf], 
    temp_dir: &Path, 
    width_emu: i64, 
    height_emu: i64,
    offset_x: i64,
    offset_y: i64
) -> Result<()>
```

**3. Slide XML**:
```xml
<a:xfrm>
  <a:off x="{offset_x}" y="{offset_y}"/>
  <a:ext cx="{width_emu}" cy="{height_emu}"/>
</a:xfrm>
```

**4. `update_presentation()` signature**:
```rust
fn update_presentation(&self, slide_count: usize, temp_dir: &Path) -> Result<()> {
    // Use template size (fixed)
    let xml = format!(
        r#"<p:sldSz cx="{}" cy="{}"/>"#,
        TEMPLATE_WIDTH_EMU,
        TEMPLATE_HEIGHT_EMU
    );
}
```

---
**Created**: 2025-11-12
