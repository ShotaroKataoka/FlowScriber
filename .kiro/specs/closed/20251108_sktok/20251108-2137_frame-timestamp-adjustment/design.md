# Design: Frame Timestamp Adjustment

## Architecture

### Component Structure
```
TimelineCanvas
└── Frame List
    └── Frame Card (modified)
        ├── Thumbnail
        ├── Frame Info
        └── Adjustment Controls (hover only)
            ├── ◀ Button
            ├── Timestamp Display
            ├── ▶ Button
            └── ✓ Button
```

## Component Design

### Frame Card State
```typescript
interface FrameCardState {
  frame: Frame;
  isHovered: boolean;
  isAdjusting: boolean; // 調整中かどうか
}
```

### Adjustment Controls
**表示条件**: `isHovered === true`

**レイアウト**:
```tsx
<div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
  <button onClick={() => adjust(-0.1)}>◀</button>
  <span>{formatTime(timestamp)}</span>
  <button onClick={() => adjust(+0.1)}>▶</button>
  {isAdjusting && <button onClick={applyAdjustment}>✓</button>}
</div>
```

### Timestamp Display
**通常**:
```
00:05.2
```

**調整中**:
```
00:05.4
(was 00:05.2)
```

## State Management

### Frame State
```typescript
const [frames, setFrames] = useState<Frame[]>([...]);

const adjustTimestamp = (frameId: string, delta: number) => {
  setFrames(frames.map(f => {
    if (f.id === frameId) {
      // 初回調整時に元のタイムスタンプを保存
      const originalTimestamp = f.originalTimestamp ?? f.timestamp;
      return {
        ...f,
        timestamp: f.timestamp + delta,
        originalTimestamp
      };
    }
    return f;
  }));
  
  // 動画をシーク
  const newTimestamp = frames.find(f => f.id === frameId)!.timestamp + delta;
  seekVideo(newTimestamp);
};

const applyAdjustment = (frameId: string) => {
  // 確定（現状はUI更新のみ）
  // Phase 2でフレーム再抽出を実装
};
```

## UI Styling

### Button Design
```css
/* ◀▶ボタン */
.adjust-button {
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  transition: all 0.2s;
}

.adjust-button:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: scale(1.05);
}

/* ✓ボタン */
.apply-button {
  background: #00d9a3; /* accent green */
  color: white;
}
```

### Animation
```css
.adjustment-controls {
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 0.2s, transform 0.2s;
}

.frame-card:hover .adjustment-controls {
  opacity: 1;
  transform: translateY(0);
}
```

## Integration Points

### Video Player
```typescript
// TimelineCanvasから動画プレーヤーへのシーク
const seekVideo = (timestamp: number) => {
  setCurrentTime(timestamp);
};
```

### Frame List
```typescript
// 最も近いフレームへの自動スクロール（既存機能）
useEffect(() => {
  const closestFrame = selectedFrames.reduce((prev, curr) => {
    return Math.abs(curr.timestamp - currentTime) < Math.abs(prev.timestamp - currentTime) 
      ? curr : prev;
  });
  
  frameRefs.current[closestFrame.id]?.scrollIntoView({ 
    behavior: 'smooth', 
    block: 'nearest' 
  });
}, [currentTime, selectedFrames]);
```

## Error Handling

### Boundary Checks
```typescript
const adjustTimestamp = (frameId: string, delta: number) => {
  const frame = frames.find(f => f.id === frameId);
  if (!frame) return;
  
  const newTimestamp = frame.timestamp + delta;
  
  // 0秒未満にはしない
  if (newTimestamp < 0) return;
  
  // 動画の長さを超えないようにする
  if (newTimestamp > videoDuration) return;
  
  // 更新処理...
};
```

## Future Enhancements (Phase 2)

### Frame Re-extraction
```rust
// Rust側でフレーム再抽出
#[tauri::command]
async fn extract_frame_at_timestamp(
    video_path: String,
    timestamp: f64,
    output_path: String
) -> Result<(), String> {
    // FFmpegでフレーム抽出
}
```

---
**Created**: 2025-11-08
