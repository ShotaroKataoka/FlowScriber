# Notes: Copy Frame to Clipboard

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-13 08:19] SPEC Created
Q-SPEC Framework interview completed. User wants to copy individual frames to clipboard for quick sharing in Slack/documents without full PowerPoint export.

**Key Decisions**:
- Placement: Video Preview下のControls、Add Frameボタンの左側
- Technology: Tauri clipboard-manager plugin + HTML5 Canvas API
- Format: PNG (元の動画解像度を維持)
- Scope: 現在表示中のフレームのみ（マーカーなし）

**Research Findings**:
- Tauri公式clipboard-manager pluginが画像サポート
- HTML5 Canvas APIでvideo要素から直接フレームキャプチャ可能
- 権限設定が必要: `clipboard-manager:allow-write-image`

**Next Steps**: Setup → Backend → Frontend → Testing

### [2025-11-13 08:20] Setup Completed
- Installed `tauri-plugin-clipboard-manager` (Rust + npm)
- Added plugin to lib.rs
- Added `clipboard-manager:allow-write-image` permission to capabilities.json
- Added `arboard` and `image` crates for image processing

### [2025-11-13 08:24] Backend Implementation
Created `src-tauri/src/commands/clipboard.rs`:
- Decode base64 PNG from frontend
- Use `image` crate to decode PNG to RGBA
- Create `tauri::image::Image` from RGBA bytes
- Write to clipboard using `app.clipboard().write_image()`

**Issues Encountered**:
1. Initially tried `write_image_binary()` → doesn't exist, use `write_image()`
2. Type mismatch: Expected `&Image`, found `&Vec<u8>` → need to decode PNG
3. Type mismatch: Expected `&Image`, found `&ImageData` → use `tauri::image::Image` not `arboard::ImageData`
4. `Image::new()` doesn't return Result → remove `.map_err()`

### [2025-11-13 08:27] Frontend Implementation
Added to TimelineCanvas.tsx:
- `captureCurrentFrame()`: Canvas APIで動画フレームをキャプチャ、base64 PNGに変換
- `handleCopyFrame()`: Tauri commandを呼び出し、成功/失敗トースト表示
- "Copy Frame" button: Add Frameボタンの左側に配置、動画未ロード時は無効化

**Issues Encountered**:
- Syntax error: 重複した`catch`ブロック → 削除
- Syntax error: 余分な`};` → 削除

### [2025-11-13 08:38] Implementation Completed
All tasks completed. Feature is working as expected.

**Final Implementation**:
- Backend: `copy_frame_to_clipboard` Tauri command
- Frontend: Copy Frame button with Canvas API capture
- UX: Toast notifications for success/error
- Button disabled when video not loaded

---
**Created**: 2025-11-13
