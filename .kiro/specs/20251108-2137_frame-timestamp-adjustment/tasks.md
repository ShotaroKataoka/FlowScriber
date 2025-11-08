# Tasks: Frame Timestamp Adjustment

## Implementation Checklist

### 1. Data Structure
- [x] Add `originalTimestamp?: number` to Frame interface

### 2. Frame Card UI
- [x] Add adjustment controls container (hidden by default)
- [x] Add ◀ button
- [x] Add ▶ button  
- [x] Add ✓ button (conditional)
- [x] Add timestamp display with original value
- [x] Add hover state styling
- [x] Add fade-in animation for controls

### 3. State Management
- [x] Implement `adjustTimestamp` function
- [x] Implement `applyAdjustment` function
- [x] Add boundary checks (0 ≤ timestamp ≤ videoDuration)
- [x] Save original timestamp on first adjustment

### 4. Video Integration
- [x] Connect adjustment to video seek
- [x] Update currentTime when adjusting

### 5. Styling
- [x] Style adjustment buttons
- [x] Style apply button (green accent)
- [x] Add hover animations
- [x] Add transition effects
- [x] Ensure consistent spacing

### 6. Testing
- [ ] Test hover interaction
- [ ] Test timestamp adjustment
- [ ] Test video seek integration
- [ ] Test boundary conditions
- [ ] Test original timestamp preservation
- [ ] Test apply button visibility

---
**Created**: 2025-11-08
**Completed**: 2025-11-08
