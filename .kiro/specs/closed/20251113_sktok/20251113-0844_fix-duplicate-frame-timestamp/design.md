# Design: Fix Duplicate Frame Timestamp
**Related SPECs**: fix-duplicate-frame-timestamp

## Problem Analysis

### Current Behavior
```
Frame List (sorted by timestamp):
A (timestamp: 1.0s)
B (timestamp: 2.0s)  ← 現在選択
C (timestamp: 2.0s)  ← Bと同じ
D (timestamp: 3.0s)

User presses ↓ key:
1. Next frame timestamp = 2.0s
2. Seek video to 2.0s
3. Find closest frame to 2.0s → B is selected (again)
4. C is never selected, D is unreachable
```

### Root Cause
1. **Duplicate timestamps**: ±0.1s adjustment can create duplicate timestamps
2. **Timestamp-based navigation**: Keyboard navigation uses timestamp, not array index

## Solution Design

### 1. Duplicate Prevention

**Check Function**:
```typescript
const isDuplicateTimestamp = (
  newTimestamp: number, 
  currentFrameId: string, 
  frames: Frame[]
): boolean => {
  return frames.some(f => 
    f.id !== currentFrameId && 
    !f.deleted && 
    Math.abs(f.timestamp - newTimestamp) < 0.01
  );
};
```

**Adjustment Handler**:
```typescript
const handleAdjustTimestamp = (frameId: string, delta: number) => {
  const frame = selectedFrames.find(f => f.id === frameId);
  if (!frame) return;
  
  const newTimestamp = frame.timestamp + delta;
  
  // Check for duplicate
  if (isDuplicateTimestamp(newTimestamp, frameId, selectedFrames)) {
    setToast({ 
      message: 'Cannot adjust: Another frame exists at this timestamp', 
      type: 'error' 
    });
    return;
  }
  
  // Proceed with adjustment
  // ... existing logic
};
```

### 2. Keyboard Navigation Fix

**Current Implementation**:
```typescript
// Find next frame by timestamp
const nextFrame = selectedFrames
  .filter(f => !f.deleted)
  .sort((a, b) => a.timestamp - b.timestamp)
  .find(f => f.timestamp > currentTime);
```

**New Implementation**:
```typescript
// Find next frame by array index
const currentIndex = sortedFrames.findIndex(f => f.id === currentFrameId);
const nextIndex = currentIndex + 1;
if (nextIndex < sortedFrames.length) {
  const nextFrame = sortedFrames[nextIndex];
  // Select and seek to next frame
}
```

**Key Changes**:
- Use array index instead of timestamp comparison
- Maintain sorted frame list
- Direct index-based navigation

## Implementation Details

### Frame List Sorting
Frame List is already sorted by timestamp in UI:
```typescript
const sortedFrames = selectedFrames
  .filter(f => !f.deleted)
  .sort((a, b) => a.timestamp - b.timestamp);
```

### Keyboard Event Handler
```typescript
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      navigateToNextFrame();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      navigateToPreviousFrame();
    }
  };
  
  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [selectedFrames, currentFrameId]);

const navigateToNextFrame = () => {
  const sortedFrames = selectedFrames
    .filter(f => !f.deleted)
    .sort((a, b) => a.timestamp - b.timestamp);
  
  const currentIndex = sortedFrames.findIndex(f => f.id === currentFrameId);
  if (currentIndex === -1 || currentIndex === sortedFrames.length - 1) return;
  
  const nextFrame = sortedFrames[currentIndex + 1];
  setCurrentTime(nextFrame.timestamp);
  if (videoRef.current) {
    videoRef.current.currentTime = nextFrame.timestamp;
  }
};

const navigateToPreviousFrame = () => {
  const sortedFrames = selectedFrames
    .filter(f => !f.deleted)
    .sort((a, b) => a.timestamp - b.timestamp);
  
  const currentIndex = sortedFrames.findIndex(f => f.id === currentFrameId);
  if (currentIndex <= 0) return;
  
  const prevFrame = sortedFrames[currentIndex - 1];
  setCurrentTime(prevFrame.timestamp);
  if (videoRef.current) {
    videoRef.current.currentTime = prevFrame.timestamp;
  }
};
```

## Edge Cases

### 1. No Current Frame Selected
- Do nothing (no frame to navigate from)

### 2. First/Last Frame
- ↑ on first frame: Do nothing
- ↓ on last frame: Do nothing

### 3. Deleted Frames
- Filter out deleted frames before navigation

### 4. Empty Frame List
- No navigation possible

## Testing Strategy

### Manual Testing
1. Create frames at 1.0s, 2.0s, 3.0s
2. Adjust 2.0s frame to 3.0s (should show error toast)
3. Adjust 2.0s frame to 2.1s (should succeed)
4. Create duplicate frames (1.0s, 1.0s, 2.0s)
5. Test ↓↑ navigation through all frames
6. Verify all frames are reachable

---
**Created**: 2025-11-13
