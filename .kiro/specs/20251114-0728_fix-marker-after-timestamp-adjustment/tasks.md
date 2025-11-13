# Tasks: Fix Marker After Timestamp Adjustment

## Implementation Checklist

### Phase 1: Code Modification

- [x] **Modify `pptx_generator.rs`**
  - [x] Locate `generate_slides` function
  - [x] Find marker search logic
  - [x] Change from `frame.adjusted_timestamp` to `frame.original_timestamp.unwrap_or(frame.adjusted_timestamp)`

### Phase 2: Testing

- [ ] **Test normal frame without adjustment**
  - [ ] Create recording with clicks
  - [ ] Export without adjustment
  - [ ] Verify markers displayed

- [ ] **Test normal frame with adjustment**
  - [ ] Create recording with clicks
  - [ ] Adjust frame timing (±0.1s)
  - [ ] Export
  - [ ] Verify markers displayed

- [ ] **Test manual frame**
  - [ ] Create recording
  - [ ] Add manual frame
  - [ ] Export
  - [ ] Verify no marker on manual frame

### Phase 3: Commit

- [ ] **Git commit**
  - [ ] Stage modified file
  - [ ] Commit with message: `🐛 fix(export): use original_timestamp for marker search after adjustment`

---

## Implementation Details

### Task 1: Modify marker search logic

**File**: `src-tauri/src/core/pptx_generator.rs`

**Location**: In `generate_slides` function, around line 275-290

**Find**:
```rust
let marker_xml = if marker_settings.enabled {
    if let Some(frame) = frame {
        if let Some(click) = Self::find_closest_click(clicks, frame.adjusted_timestamp) {
```

**Replace with**:
```rust
let marker_xml = if marker_settings.enabled {
    if let Some(frame) = frame {
        // Use original_timestamp if available, otherwise use adjusted_timestamp
        let search_timestamp = frame.original_timestamp.unwrap_or(frame.adjusted_timestamp);
        if let Some(click) = Self::find_closest_click(clicks, search_timestamp) {
```

---

**Created**: 2025-11-14
