# FlowScriber Glossary

## Application Overview

**FlowScriber**
- Screen recording → Frame extraction → PowerPoint generation tool
- Workflow: Record → Edit → Export

---

## Screens & States

### EmptyState
- Initial screen
- "Start Recording" button
- Displayed when no session is active

### RecordingScreen
- Active recording screen
- Shows: Countdown, recording time, click count
- "Stop Recording" button

### TimelineCanvas
- Post-recording editing screen
- Components: Video Preview, Frame List, Playback Controls
- Main workspace for frame editing and export

---

## TimelineCanvas Components

### Video Preview Area
- Video playback area
- Click to play/pause
- Displays current video frame

### Seekbar
- Timeline scrubber
- Drag to change video position
- Shows current time and total duration

### Playback Controls
- Play/Pause button
- Speed Dial: Playback speed selector (0.25x, 0.5x, 1x, 1.5x, 2x)

### Frame List
- Right sidebar showing all frames
- Header: "Selected (N)"
- Scrollable list of Frame Cards

### Frame Card
- Individual frame in Frame List
- Components:
  - Thumbnail image
  - Timestamp display
  - Adjustment buttons (±0.1s)
  - Delete button (X)
- Highlights:
  - Orange border: Closest frame to current time
  - Green border: Last captured frame

---

## Recording Implementation

### macOS Recording Stack
- **Swift + AVFoundation**: Native screen recording
- **ScreenCaptureKit**: macOS 12.3+ screen capture API
- **AVAssetWriter**: Video encoding (H.264)
- **No ffmpeg**: Direct native implementation

### Recording Flow
```
SessionManager::start_with_settings(fps, quality)
  → ScreenRecorder::start_with_settings(fps, quality)
  → swift_recorder_create(width, height, fps, bitrate)
  → Swift ScreenRecorder (AVFoundation)
```

### Quality Settings
- **Frame Rate**: 30/60/120 fps (passed to Swift)
- **Bitrate**: High (10 Mbps) / Medium (5 Mbps) / Low (2 Mbps)
- **Codec**: H.264 (AVVideoCodecType.h264)

---

## Data Structures

### Session
- One recording unit
- Contains: session_id, recording.mp4, clicks.json, edits.json, thumbnails
- Location: `~/Movies/FlowScriber/{session_id}/`

### Click
- Click event during recording
- Stored in: `clicks.json`
- Immutable (recording truth)
- Properties: relative_time, x, y

### Frame
- Generated from Click
- Has thumbnail image
- UI display unit
- Properties: id, timestamp, originalTimestamp, thumbnail

### Edit
- Editing operation on Frame
- Stored in: `edits.json`
- Mutable (editing history)
- Types: Timestamp adjustment, Deletion, Manual addition

### Thumbnail
- Frame image (PNG)
- Stored in: `flowscriber/thumbnails/`
- Naming: `thumb_frame_{timestamp}.png`

---

## Features & Operations

### Timestamp Adjustment
- ±0.1s buttons on Frame Card
- Fine-tune frame timing
- Saved in edits.json

### Frame Deletion
- X button on Frame Card
- Remove frame from export
- Marked as deleted in edits.json

### Manual Frame Addition
- Add frame at current video time
- Generates new thumbnail
- Saved in edits.json

### Keyboard Navigation
- `Space`: Play/Pause
- `↑`: Previous frame
- `↓`: Next frame
- `←`: -0.1s
- `→`: +0.1s

### Export
- PowerPoint generation
- Uses frames from Frame List
- Applies edits (adjusted timestamps, deletions)

---

## File Structure

```
~/Movies/FlowScriber/
└── {session_id}/
    ├── recording.mp4           # Recording (video file)
    └── flowscriber/            # Internal Directory
        ├── clicks.json         # Click Records (immutable)
        ├── edits.json          # Edit Records (mutable)
        └── thumbnails/         # Thumbnail Directory
            └── thumb_frame_*.png
```

### clicks.json
```json
[
  {
    "relative_time": 1.497,
    "x": 100,
    "y": 200
  }
]
```

### edits.json
```json
{
  "frames": [
    {
      "frame_id": "frame-0",
      "original_timestamp": 1.497,
      "adjusted_timestamp": 1.6,
      "deleted": false
    },
    {
      "frame_id": "manual-1",
      "original_timestamp": null,
      "adjusted_timestamp": 3.5,
      "deleted": false
    }
  ]
}
```

---

## Rust Structures

```rust
// Click (clicks.json)
pub struct ClickEvent {
    pub relative_time: f64,
    pub x: i32,
    pub y: i32,
}

// Edit (edits.json)
pub struct FrameEdit {
    pub frame_id: String,
    pub original_timestamp: Option<f64>,  // None = manual addition
    pub adjusted_timestamp: f64,
    pub deleted: bool,
}

pub struct SessionEdits {
    pub frames: Vec<FrameEdit>,
}
```

---

## TypeScript Types

```typescript
// Frame (UI)
interface Frame {
  id: string;
  timestamp: number;              // Display timestamp (adjusted)
  originalTimestamp?: number;     // Original timestamp
  thumbnail: string;
  deleted?: boolean;
}

// Edit (edits.json)
interface FrameEdit {
  frame_id: string;
  original_timestamp: number | null;
  adjusted_timestamp: number;
  deleted: boolean;
}

interface SessionEdits {
  frames: FrameEdit[];
}
```

---

**Last Updated**: 2025-11-09
