# Tasks: PowerPoint Generation

## Phase 1: Core Implementation

### 1.1 Dependencies
- [ ] Add `zip = "0.6"` to Cargo.toml
- [ ] Add `walkdir = "2.3"` to Cargo.toml
- [ ] Add `chrono = "0.4"` to Cargo.toml

### 1.2 PowerPointGenerator
- [ ] Create `src-tauri/src/core/pptx_generator.rs`
- [ ] Implement `PowerPointGenerator` struct
- [ ] Implement `create_directory_structure()`
- [ ] Implement `generate_content_types()`
- [ ] Implement `generate_rels()`
- [ ] Implement `generate_presentation()`
- [ ] Implement `generate_slides()`
- [ ] Implement minimal XML files (slideMaster, slideLayout, core, app)
- [ ] Implement `copy_images()`
- [ ] Implement `create_pptx()` (ZIP compression)
- [ ] Implement `cleanup()`

### 1.3 Testing
- [ ] Test with 1 frame
- [ ] Test with multiple frames
- [ ] Open generated PPTX in PowerPoint
- [ ] Verify images are displayed correctly

## Phase 2: Tauri Integration

### 2.1 Command
- [ ] Create `src-tauri/src/commands/export.rs`
- [ ] Implement `export_to_powerpoint` command
- [ ] Register command in `main.rs`
- [ ] Test from frontend

### 2.2 Error Handling
- [ ] Handle file not found errors
- [ ] Handle permission errors
- [ ] Handle ZIP errors
- [ ] Return user-friendly error messages

## Phase 3: UI Integration

### 3.1 Export Button
- [ ] Add "Export to PowerPoint" button to TimelineCanvas
- [ ] Disable when no frames selected
- [ ] Show loading state during export

### 3.2 File Dialog
- [ ] Integrate Tauri save dialog
- [ ] Set default filename: `presentation.pptx`
- [ ] Filter: `.pptx` only

### 3.3 Feedback
- [ ] Show success toast
- [ ] Show error toast
- [ ] Loading spinner during export

## Phase 4: Polish

### 4.1 Performance
- [ ] Optimize image copying
- [ ] Optimize ZIP compression
- [ ] Test with large number of frames (50+)

### 4.2 Edge Cases
- [ ] Handle empty frame list
- [ ] Handle missing thumbnail files
- [ ] Handle disk space errors
- [ ] Handle invalid output path

### 4.3 Documentation
- [ ] Add comments to code
- [ ] Update README
- [ ] Create report.md

---
**Created**: 2025-11-09
