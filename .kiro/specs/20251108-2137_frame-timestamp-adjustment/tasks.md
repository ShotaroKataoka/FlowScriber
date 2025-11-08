# Tasks: Frame Timestamp Adjustment

## Implementation Checklist

### 1. Data Structure
- [ ] Add `originalTimestamp?: number` to Frame interface

### 2. Frame Card UI
- [ ] Add adjustment controls container (hidden by default)
- [ ] Add ◀ button
- [ ] Add ▶ button  
- [ ] Add ✓ button (conditional)
- [ ] Add timestamp display with original value
- [ ] Add hover state styling
- [ ] Add fade-in animation for controls

### 3. State Management
- [ ] Implement `adjustTimestamp` function
- [ ] Implement `applyAdjustment` function
- [ ] Add boundary checks (0 ≤ timestamp ≤ videoDuration)
- [ ] Save original timestamp on first adjustment

### 4. Video Integration
- [ ] Connect adjustment to video seek
- [ ] Update currentTime when adjusting

### 5. Styling
- [ ] Style adjustment buttons
- [ ] Style apply button (green accent)
- [ ] Add hover animations
- [ ] Add transition effects
- [ ] Ensure consistent spacing

### 6. Testing
- [ ] Test hover interaction
- [ ] Test timestamp adjustment
- [ ] Test video seek integration
- [ ] Test boundary conditions
- [ ] Test original timestamp preservation
- [ ] Test apply button visibility

---
**Created**: 2025-11-08
