#!/bin/bash
SESSION_DIR="/Users/sktok/work/hobby/flowscriber/poc-tauri/recordings/session_20251108_170704"
VIDEO_PATH="$SESSION_DIR/video.mp4"
THUMBNAILS_DIR="$SESSION_DIR/thumbnails"

mkdir -p "$THUMBNAILS_DIR"

# Test frame extraction at 0.979 seconds
echo "Testing frame extraction..."
ffmpeg -ss 0.979 -i "$VIDEO_PATH" -vframes 1 -y "$THUMBNAILS_DIR/frame_0.979.png" 2>&1 | grep -E "(error|Error|failed|Failed)" || echo "Success"

# Check if file was created
if [ -f "$THUMBNAILS_DIR/frame_0.979.png" ]; then
    echo "Frame extracted successfully"
    ls -lh "$THUMBNAILS_DIR/frame_0.979.png"
else
    echo "Frame extraction failed"
fi
