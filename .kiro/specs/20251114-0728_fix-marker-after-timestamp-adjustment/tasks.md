# Tasks: Fix Marker After Timestamp Adjustment

## Implementation Checklist

### Phase 1: Initial Fix - Marker Search Logic

- [x] **Modify `pptx_generator.rs`**
  - [x] Locate `generate_slides` function
  - [x] Find marker search logic
  - [x] Change from `frame.adjusted_timestamp` to `frame.original_timestamp.unwrap_or(frame.adjusted_timestamp)`

### Phase 2: Fix originalTimestamp Initialization

- [x] **Modify `useFrames.ts`**
  - [x] Set `originalTimestamp` on initial load from edits.json
  - [x] Ensure all frames have `originalTimestamp` for marker search

### Phase 3: Fix isAdjusting Flag

- [x] **Add `isAdjusting` flag to Frame interface**
  - [x] Modify `useFrames.ts` to add flag
  - [x] Set flag on adjustment start
  - [x] Clear flag on apply/cancel
  - [x] Auto-clear when timestamp matches original

- [x] **Update UI visibility logic**
  - [x] Change from `originalTimestamp !== undefined` to `isAdjusting`
  - [x] Fix adjustment UI always visible issue

### Phase 4: Fix originalTimestamp Overwrite

- [x] **Fix `saveMarkerSettings` auto-save issue**
  - [x] Remove `selectedFrames` from useEffect dependency
  - [x] Prevent overwriting `original_timestamp` with null after Apply

### Phase 5: Investigation - Marker Position Mismatch

- [x] **Add debug logs**
  - [x] Log Apply adjustment values
  - [x] Log edits.json save values
  - [x] Log Rust save_session_edits received values
  - [x] Log click matching in pptx_generator

- [ ] **Root cause analysis**
  - [ ] Investigate recording lag vs click timing
  - [ ] Determine if issue is in recording or export
  - [ ] Identify correct solution

### Phase 6: Testing

- [ ] **Test marker position accuracy**
  - [ ] Create recording with clicks
  - [ ] Verify markers match click positions
  - [ ] Test with/without adjustments

### Phase 7: Cleanup & Commit

- [x] **Git commits**
  - [x] Initial marker search fix
  - [x] originalTimestamp initialization
  - [x] isAdjusting flag implementation
  - [x] saveMarkerSettings fix
  - [x] Debug logs
  - [ ] Final fix and cleanup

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
