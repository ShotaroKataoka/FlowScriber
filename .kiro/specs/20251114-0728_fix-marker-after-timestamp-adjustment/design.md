# Design: Fix Marker After Timestamp Adjustment

## Overview

マーカー検索時に `original_timestamp` を優先的に使用することで、タイミング調整後もマーカーが正しく表示されるようにする。

---

## Current Implementation

**File**: `src-tauri/src/core/pptx_generator.rs`

**Function**: `generate_slides`

**Current Logic**:
```rust
// Get frame timestamp
let frame = edits.frames.iter()
    .filter(|f| !f.deleted)
    .nth(i);

// Find closest click for this frame
let marker_xml = if marker_settings.enabled {
    if let Some(frame) = frame {
        if let Some(click) = Self::find_closest_click(clicks, frame.adjusted_timestamp) {
            self.generate_marker_xml(click, marker_settings, 3, offset_x, offset_y, image_width_emu, image_height_emu, scaled_width, scaled_height)
        } else {
            String::new()
        }
    } else {
        String::new()
    }
} else {
    String::new()
};
```

**Problem**: `frame.adjusted_timestamp` を使用しているため、調整後は元のクリックとマッチしない

---

## New Implementation

**Modified Logic**:
```rust
// Get frame timestamp
let frame = edits.frames.iter()
    .filter(|f| !f.deleted)
    .nth(i);

// Find closest click for this frame
let marker_xml = if marker_settings.enabled {
    if let Some(frame) = frame {
        // Use original_timestamp if available, otherwise use adjusted_timestamp
        let search_timestamp = frame.original_timestamp.unwrap_or(frame.adjusted_timestamp);
        
        if let Some(click) = Self::find_closest_click(clicks, search_timestamp) {
            self.generate_marker_xml(click, marker_settings, 3, offset_x, offset_y, image_width_emu, image_height_emu, scaled_width, scaled_height)
        } else {
            String::new()
        }
    } else {
        String::new()
    }
} else {
    String::new()
};
```

**Changes**:
- `original_timestamp` を優先的に使用
- `None` の場合（手動追加フレーム）は `adjusted_timestamp` にフォールバック

---

## Data Flow

### Normal Frame (with click)
```
1. User clicks at 5.0s
   → clicks.json: { relative_time: 5.0 }

2. Frame captured at 5.05s
   → edits.json: { original_timestamp: 5.05, adjusted_timestamp: 5.05 }

3. User adjusts to 5.15s
   → edits.json: { original_timestamp: 5.05, adjusted_timestamp: 5.15 }

4. Export:
   → Search with original_timestamp (5.05)
   → Find click at 5.0s (diff: 50ms < 100ms)
   → Marker displayed ✅
```

### Manual Frame (no click)
```
1. User manually adds frame at 10.0s
   → edits.json: { original_timestamp: null, adjusted_timestamp: 10.0 }

2. Export:
   → Search with adjusted_timestamp (10.0)
   → No click found (no click at 10.0s)
   → No marker ✅
```

---

## Testing Strategy

### Test Cases

1. **Normal frame without adjustment**:
   - Click at 5.0s
   - Frame at 5.05s
   - Expected: Marker displayed

2. **Normal frame with adjustment**:
   - Click at 5.0s
   - Frame at 5.05s → adjusted to 5.15s
   - Expected: Marker displayed (using original_timestamp 5.05s)

3. **Manual frame**:
   - No click
   - Frame manually added at 10.0s
   - Expected: No marker

4. **Multiple adjustments**:
   - Click at 5.0s
   - Frame at 5.05s → 5.15s → 5.25s
   - Expected: Marker displayed (using original_timestamp 5.05s)

---

## Impact Analysis

### Modified Files
- `src-tauri/src/core/pptx_generator.rs` (1 line change)

### Compatibility
- ✅ Backward compatible (existing data structure unchanged)
- ✅ No migration needed
- ✅ No UI changes required

---

**Created**: 2025-11-14
