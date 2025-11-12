# Tasks: Copy Frame to Clipboard

## Setup
- [ ] Install Tauri clipboard-manager plugin
  - [ ] `cd src-tauri && cargo add tauri-plugin-clipboard-manager`
  - [ ] `npm install @tauri-apps/plugin-clipboard-manager`
- [ ] Add plugin to lib.rs
- [ ] Add clipboard permission to capabilities.json
- [ ] Add base64 dependency to Cargo.toml

## Backend Implementation
- [ ] Create `copy_frame_to_clipboard` Tauri command
  - [ ] Accept base64 image data
  - [ ] Decode base64 to bytes
  - [ ] Write to clipboard using plugin
  - [ ] Return Result<(), String>
- [ ] Register command in invoke_handler

## Frontend Implementation
- [ ] Add Clipboard icon import from lucide-react
- [ ] Create `captureCurrentFrame` function
  - [ ] Create canvas element
  - [ ] Set canvas size to video dimensions
  - [ ] Draw video frame to canvas
  - [ ] Convert to base64 PNG
- [ ] Create `handleCopyFrame` function
  - [ ] Call captureCurrentFrame
  - [ ] Invoke Tauri command
  - [ ] Show success/error toast
- [ ] Add "Copy Frame" button to Controls
  - [ ] Position: Left of "Add Frame" button
  - [ ] Style: Match existing button design
  - [ ] Disable when video not loaded
  - [ ] Add onClick handler

## Testing
- [ ] Test basic copy functionality
- [ ] Test paste in Slack
- [ ] Test paste in Keynote/PowerPoint
- [ ] Test paste in image editor
- [ ] Test error handling (video not loaded)
- [ ] Test with different video resolutions

## Documentation
- [ ] Update notes.md with implementation details
- [ ] Document any issues encountered

---
**Created**: 2025-11-13
