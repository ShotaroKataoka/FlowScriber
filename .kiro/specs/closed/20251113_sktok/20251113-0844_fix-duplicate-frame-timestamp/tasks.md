# Tasks: Fix Duplicate Frame Timestamp

## Duplicate Prevention
- [x] Create `isDuplicateTimestamp` helper function
  - [x] Check if newTimestamp matches any existing frame
  - [x] Exclude current frame and deleted frames
  - [x] Use threshold (< 0.01s) for comparison
- [x] Update `handleAdjustTimestamp` function
  - [x] Call `isDuplicateTimestamp` before adjustment
  - [x] Show error toast if duplicate
  - [x] Return early without adjustment
- [ ] Test duplicate prevention
  - [ ] Create frames at 1.0s, 2.0s, 3.0s
  - [ ] Try to adjust 2.0s → 3.0s (should fail)
  - [ ] Try to adjust 2.0s → 2.1s (should succeed)

## Keyboard Navigation Fix
- [x] Identify current keyboard navigation code
- [x] Create `navigateToNextFrame` function
  - [x] Get sorted frame list
  - [x] Find current frame index
  - [x] Select next index
  - [x] Seek video to next frame timestamp
- [x] Create `navigateToPreviousFrame` function
  - [x] Get sorted frame list
  - [x] Find current frame index
  - [x] Select previous index
  - [x] Seek video to previous frame timestamp
- [x] Update keyboard event handler
  - [x] Call `navigateToNextFrame` on ArrowDown
  - [x] Call `navigateToPreviousFrame` on ArrowUp
- [x] Handle edge cases
  - [x] First frame: ↑ does nothing
  - [x] Last frame: ↓ does nothing
  - [x] No frame selected: Do nothing
- [x] Add currentFrameId state
- [x] Update currentFrameId on frame click
- [x] Update currentFrameId on auto-scroll
- [x] Update isClosest to use currentFrameId

## Testing
- [ ] Test with duplicate frames
  - [ ] Create frames: 1.0s, 1.0s, 2.0s
  - [ ] Navigate with ↓↑ keys
  - [ ] Verify all frames are reachable
- [ ] Test with normal frames
  - [ ] Create frames: 1.0s, 2.0s, 3.0s
  - [ ] Navigate with ↓↑ keys
  - [ ] Verify smooth navigation
- [ ] Test edge cases
  - [ ] First frame + ↑ key
  - [ ] Last frame + ↓ key
  - [ ] Empty frame list

## Documentation
- [ ] Update notes.md with implementation details
- [ ] Document any issues encountered

---
**Created**: 2025-11-13
