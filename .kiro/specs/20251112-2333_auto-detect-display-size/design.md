# Design: Auto-Detect Display Size for Recording
**Related SPECs**: auto-detect-display-size

## Implementation

### Swift Side: ScreenRecorder.swift

```swift
init(outputPath: String, width: Int, height: Int, fps: Int, bitrate: Int) throws {
    self.outputPath = outputPath
    let url = URL(fileURLWithPath: outputPath)
    
    // Auto-detect display size if width/height are 0
    let (finalWidth, finalHeight) = try Self.resolveDisplaySize(width: width, height: height)
    
    // Create AVAssetWriter with resolved size
    assetWriter = try AVAssetWriter(url: url, fileType: .mp4)
    
    let videoSettings: [String: Any] = [
        AVVideoCodecKey: AVVideoCodecType.h264,
        AVVideoWidthKey: finalWidth,
        AVVideoHeightKey: finalHeight,
        // ...
    ]
    // ...
}

private static func resolveDisplaySize(width: Int, height: Int) throws -> (Int, Int) {
    // If both are 0, auto-detect
    if width == 0 && height == 0 {
        let content = try await SCShareableContent.current
        guard let display = content.displays.first else {
            throw NSError(domain: "ScreenRecorder", code: 2, 
                         userInfo: [NSLocalizedDescriptionKey: "No display found"])
        }
        return (display.width, display.height)
    }
    
    // Otherwise use provided values
    return (width, height)
}
```

### Rust Side: recorder_macos.rs

```rust
// Change hardcoded values to 0
self.swift_handle = swift_recorder_create(
    path_cstr.as_ptr(),
    0,  // Auto-detect
    0,  // Auto-detect
    frame_rate as i32,
    bitrate
);
```

---
**Created**: 2025-11-12
