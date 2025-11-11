# Requirements: Remove Help Modal

## Background & Context

### Current Issues
- Help modal contains incorrect/outdated shortcuts
- Low value for users (information already in Onboarding)
- Not aligned with world-class app standards

### World-Class Reference
- Loom: No Help modal, Onboarding only
- CleanShot X: Shortcuts list only
- Arc Browser: Contextual tips

## Objectives

Remove Help modal and provide better alternatives:
1. Delete Help modal completely
2. Add "View Tutorial" in Settings to replay Onboarding
3. Keep shortcuts accessible via tooltips in Timeline

## Scope

### In Scope
- Remove Help modal component
- Remove Cmd+/ shortcut
- Add "View Tutorial" button in Settings
- Settings triggers Onboarding replay

### Out of Scope
- Tooltip implementation in Timeline (future)
- Documentation website (future)

## Detailed Requirements

### 1. Remove Help Modal
- Delete HelpModal.tsx
- Remove showHelp state from App.tsx
- Remove Cmd+/ handler from CommandPalette

### 2. Add View Tutorial in Settings
- Add button in Settings modal
- Button triggers Onboarding display
- Settings modal closes when Onboarding starts

### 3. Onboarding Replay
- Onboarding can be triggered from Settings
- Same flow as initial onboarding
- After completion, return to previous screen

---
**Created**: 2025-11-11
