# Tasks: PowerPoint Export - テンプレートサイズ優先

## Implementation Checklist

### Phase 1: Constants & Helper Function
- [x] Add template size constants
- [x] Implement `calculate_image_size()` helper function

### Phase 2: Update `generate()` Method
- [x] Calculate image display size
- [x] Pass offset parameters to `generate_slides()`
- [x] Remove width/height parameters from `update_presentation()`

### Phase 3: Update `generate_slides()` Method
- [x] Add offset_x, offset_y parameters
- [x] Update slide XML with offset values

### Phase 4: Update `update_presentation()` Method
- [x] Remove width_emu, height_emu parameters
- [x] Use template constants for slide size

### Phase 5: Testing
- [ ] Test with various image sizes
- [ ] Verify aspect ratio preservation
- [ ] Verify center alignment
- [ ] Test in PowerPoint

---
**Created**: 2025-11-12
