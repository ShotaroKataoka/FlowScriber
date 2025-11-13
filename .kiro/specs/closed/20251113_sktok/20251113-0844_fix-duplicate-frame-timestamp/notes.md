# Notes: Fix Duplicate Frame Timestamp

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-13 08:44] SPEC Created
User reported issue with duplicate frame timestamps causing UI/UX problems.

**Problem**:
1. Frame adjustment (±0.1s) can create duplicate timestamps
2. When duplicate exists, one frame becomes unreachable
3. Keyboard navigation (↓ key) gets stuck in infinite loop

**Example**:
```
Frame List:
A (1.0s)
B (2.0s) ← selected
C (2.0s) ← duplicate
D (3.0s)

Press ↓:
→ Seek to 2.0s
→ Find closest frame → B selected again
→ C is never selected, D is unreachable
```

**Solution**:
1. Duplicate prevention: Check before adjustment, show error toast
2. Keyboard navigation fix: Use array index instead of timestamp

**Next Steps**: Implementation → Testing

### [2025-11-13 08:45] Implementation Started

**Keyboard Navigation Fix**:
- Added `currentFrameId` state to track currently selected frame
- Modified ArrowUp/ArrowDown handlers to use array index instead of timestamp
- Updated `handleFrameClick` to set `currentFrameId`
- Changed `isClosest` calculation to use `currentFrameId` instead of timestamp comparison

**Duplicate Prevention**:
- Initially added duplicate check in `adjustTimestamp` (±0.1s buttons)
- Added error toast when duplicate detected

### [2025-11-13 08:49] Keyboard Navigation Issue

**Problem**: Keyboard navigation still not working correctly.

**Root Cause**: `setCurrentTime` triggers auto-scroll useEffect, which overwrites `currentFrameId` with "closest frame" calculation.

**Solution**: Modified auto-scroll useEffect to only set `currentFrameId` if not already set (initial state only).

### [2025-11-13 08:51] Duplicate Check Timing Change

**User Feedback**: Duplicate check should happen at confirmation (Check button), not during adjustment (±0.1s buttons).

**Reasoning**: Users should be able to freely adjust during editing, only validate on confirmation.

**Changes**:
- Removed duplicate check from `adjustTimestamp`
- Added duplicate check to `applyAdjustment` (Check button handler)
- Check only against confirmed frames (`originalTimestamp === undefined`)
- Error toast: "Cannot confirm: Another frame exists at this timestamp"

### [2025-11-13 08:56] Implementation Completed

**Final Implementation**:
1. ✅ Keyboard navigation uses array index (currentFrameId tracking)
2. ✅ Duplicate prevention at confirmation time only
3. ✅ Auto-scroll doesn't interfere with keyboard navigation
4. ✅ Orange border correctly shows current frame

**Key Learnings**:
- State updates can trigger unintended side effects in useEffect
- Duplicate validation timing matters for UX (during edit vs on confirm)
- Array index-based navigation is more reliable than timestamp-based

---
**Created**: 2025-11-13
