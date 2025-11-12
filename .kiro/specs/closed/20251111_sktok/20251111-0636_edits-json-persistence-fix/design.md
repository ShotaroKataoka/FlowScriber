# Design: edits.json永続化修正

**SPEC**: 20251111-0636_edits-json-persistence-fix

## Architecture

### Data Flow

```
User Action (±0.1s) 
  → UI Update (未確定)
  → Apply Button Click
  → applyAdjustment()
    → extract_single_frame (Rust)
    → Overwrite thumbnail
    → saveEdits (edits.json)
  → Toast: "Adjustment applied"

App Restart
  → process_session_frames (Rust)
    → Load clicks.json
    → Load edits.json
    → Merge frames
    → Return merged frames
  → useFrames (React)
    → Display frames
```

---

## Phase 1: applyAdjustment修正

### TypeScript (TimelineCanvas.tsx)

**修正箇所**: `applyAdjustment`関数

**実装**:
```typescript
const applyAdjustment = async (frameId: string) => {
  if (!sessionId) return;
  
  const frame = selectedFrames.find(f => f.id === frameId);
  if (!frame) return;
  
  try {
    // 1. 新しいタイムスタンプでサムネイル再生成
    const thumbnailPath = await window.__TAURI__.core.invoke('extract_single_frame', {
      sessionId,
      timestamp: frame.timestamp,
    });
    
    // 2. フレーム更新（originalTimestampクリア + 新しいサムネイル）
    const updatedFrames = selectedFrames.map(f => {
      if (f.id === frameId) {
        return {
          ...f,
          originalTimestamp: undefined,
          thumbnail: window.__TAURI__.core.convertFileSrc(thumbnailPath),
        };
      }
      return f;
    });
    
    setSelectedFrames(updatedFrames);
    
    // 3. edits.json保存
    const edits: SessionEdits = {
      frames: updatedFrames.map(f => ({
        frame_id: f.id,
        original_timestamp: f.originalTimestamp !== undefined ? f.originalTimestamp : null,
        adjusted_timestamp: f.timestamp,
        deleted: false,
      })),
    };
    
    await saveEdits(sessionId, edits);
    setToast({ message: 'Adjustment applied', type: 'success' });
  } catch (error) {
    console.error('Failed to apply adjustment:', error);
    setToast({ message: 'Failed to apply adjustment', type: 'error' });
  }
};
```

**変更点**:
- `async`関数に変更
- `extract_single_frame`でサムネイル再生成
- `saveEdits`で`edits.json`保存
- エラーハンドリング追加

---

## Phase 2: process_session_frames修正

### Rust (commands/video.rs)

**修正箇所**: `process_session_frames`関数

**実装**:
```rust
#[tauri::command]
pub async fn process_session_frames(session_id: String) -> Result<SessionFramesResult, String> {
    println!("=== Starting process_session_frames ===");
    
    let base_dir = dirs::video_dir()
        .ok_or("Failed to get video directory")?
        .join("FlowScriber");
    
    let session_dir = base_dir.join(&session_id);
    let video_path = session_dir.join("recording.mp4");
    let clicks_path = session_dir.join("flowscriber").join("clicks.json");
    let edits_path = session_dir.join("flowscriber").join("edits.json");
    
    // 1. Load clicks.json
    let clicks_json = std::fs::read_to_string(&clicks_path)
        .map_err(|e| format!("Failed to read clicks.json: {}", e))?;
    let clicks: Vec<ClickEvent> = serde_json::from_str(&clicks_json)
        .map_err(|e| format!("Failed to parse clicks.json: {}", e))?;
    
    // 2. Generate frames from clicks
    let processor = VideoProcessor::new(session_dir.clone());
    let click_frames = processor
        .process_clicks(&video_path, &clicks)
        .map_err(|e| format!("Failed to process clicks: {}", e))?;
    
    // 3. Load edits.json (if exists)
    let edits = if edits_path.exists() {
        let edits_json = std::fs::read_to_string(&edits_path)
            .map_err(|e| format!("Failed to read edits.json: {}", e))?;
        serde_json::from_str::<SessionEdits>(&edits_json)
            .map_err(|e| format!("Failed to parse edits.json: {}", e))?
    } else {
        // Create initial edits.json
        let edits = SessionEdits {
            frames: click_frames.iter().enumerate().map(|(i, frame)| {
                FrameEdit {
                    frame_id: format!("frame-{}", i),
                    original_timestamp: Some(frame.timestamp),
                    adjusted_timestamp: frame.timestamp,
                    deleted: false,
                }
            }).collect(),
        };
        
        let edits_json = serde_json::to_string_pretty(&edits)
            .map_err(|e| format!("Failed to serialize edits: {}", e))?;
        std::fs::write(&edits_path, edits_json)
            .map_err(|e| format!("Failed to write edits.json: {}", e))?;
        
        edits
    };
    
    // 4. Merge frames
    let mut result_frames = Vec::new();
    
    // 4.1. Add frames from clicks.json (if not deleted)
    for (i, click_frame) in click_frames.iter().enumerate() {
        let frame_id = format!("frame-{}", i);
        
        if let Some(edit) = edits.frames.iter().find(|e| e.frame_id == frame_id) {
            if !edit.deleted {
                result_frames.push(FrameInfo {
                    timestamp: edit.adjusted_timestamp,
                    thumbnail_path: click_frame.thumbnail_path.clone(),
                });
            }
        }
    }
    
    // 4.2. Add manual frames (original_timestamp: null)
    for edit in &edits.frames {
        if edit.original_timestamp.is_none() && !edit.deleted {
            // Manual frame - find thumbnail
            let thumbnail_path = session_dir
                .join("flowscriber")
                .join("thumbnails")
                .join(format!("thumb_frame_{}.png", edit.adjusted_timestamp));
            
            if thumbnail_path.exists() {
                result_frames.push(FrameInfo {
                    timestamp: edit.adjusted_timestamp,
                    thumbnail_path: thumbnail_path.to_string_lossy().to_string(),
                });
            }
        }
    }
    
    // 5. Sort by timestamp
    result_frames.sort_by(|a, b| a.timestamp.partial_cmp(&b.timestamp).unwrap());
    
    println!("=== Finished process_session_frames: {} frames ===", result_frames.len());
    Ok(SessionFramesResult {
        video_path,
        frames: result_frames,
    })
}
```

**変更点**:
- `edits.json`読み込み処理追加
- `clicks.json`とマージロジック実装
- 削除フラグ適用
- 手動追加フレーム対応
- タイムスタンプ調整適用

---

## Error Handling

### Phase 1 (TypeScript)
- `extract_single_frame`失敗 → トースト表示、元の状態を維持
- `saveEdits`失敗 → トースト表示、サムネイルは更新済み

### Phase 2 (Rust)
- `clicks.json`読み込み失敗 → エラー返却
- `edits.json`読み込み失敗 → 初期作成
- サムネイルファイル不在 → スキップ（ログ出力）

---

## Testing Strategy

### Manual Testing

**Phase 1**:
1. フレームのタイムスタンプを調整（±0.1s）
2. Applyボタンをクリック
3. サムネイルが更新されることを確認
4. `edits.json`に保存されることを確認

**Phase 2**:
1. 手動フレーム追加
2. タイムスタンプ調整 + Apply
3. フレーム削除
4. アプリ再起動
5. すべての編集内容が復元されることを確認

---
**Created**: 2025-11-11
