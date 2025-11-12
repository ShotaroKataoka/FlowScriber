#!/bin/bash
SESSION_ID="session_20251110_132433"
SESSION_DIR="$HOME/Movies/FlowScriber/$SESSION_ID"

echo "Testing Export Logic"
echo "===================="
echo "Session: $SESSION_ID"
echo "Session dir: $SESSION_DIR"
echo ""

echo "Checking edits.json..."
if [ -f "$SESSION_DIR/flowscriber/edits.json" ]; then
    echo "✅ edits.json exists"
    echo "Content:"
    cat "$SESSION_DIR/flowscriber/edits.json" | jq '.frames | length'
    echo "frames found"
else
    echo "❌ edits.json not found"
    exit 1
fi

echo ""
echo "Checking thumbnails..."
THUMB_DIR="$SESSION_DIR/flowscriber/thumbnails"
THUMB_COUNT=$(ls "$THUMB_DIR"/thumb_frame_*.png 2>/dev/null | wc -l)
echo "✅ $THUMB_COUNT thumbnails found"

echo ""
echo "Thumbnails:"
ls "$THUMB_DIR"/thumb_frame_*.png 2>/dev/null | head -10
