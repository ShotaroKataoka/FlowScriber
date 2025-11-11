# Design: ネイティブ動画処理への移行

**SPEC**: 20251111-1113_native-video-processing

---

## Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Application Layer                     │
│  (video_processor.rs, pptx_generator.rs)                │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│              Platform Abstraction Layer                  │
│  trait VideoProcessor + trait ImageMetadata             │
└─────────────────────────────────────────────────────────┘
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
    ┌──────────────────┐      ┌──────────────────┐
    │  macOS (今回)    │      │  Windows (将来)  │
    │  AVFoundation    │      │  ffmpeg or       │
    │                  │      │  Windows API     │
    └──────────────────┘      └──────────────────┘
```

### 録画実装との統一

**同じパターン**:
1. Platform abstraction (trait)
2. macOS実装 (Swift + FFI)
3. Build system (build.rs)
4. 将来のWindows対応を考慮

---

## Component Design

### 1. Platform Abstraction Layer

#### video_processor_trait.rs

```rust
use std::path::Path;
use anyhow::Result;

/// Platform-independent video processing interface
pub trait VideoProcessor: Send + Sync {
    /// Extract a frame from video at specified timestamp
    /// 
    /// # Arguments
    /// * `video_path` - Path to video file
    /// * `timestamp` - Time in seconds
    /// * `output_path` - Path to save extracted frame (PNG)
    fn extract_frame(
        &self,
        video_path: &Path,
        timestamp: f64,
        output_path: &Path
    ) -> Result<()>;
}
```

#### image_metadata_trait.rs

```rust
use std::path::Path;
use anyhow::Result;

/// Platform-independent image metadata interface
pub trait ImageMetadata: Send + Sync {
    /// Get image/video dimensions
    /// 
    /// # Arguments
    /// * `path` - Path to image or video file
    /// 
    /// # Returns
    /// * `(width, height)` in pixels
    fn get_dimensions(&self, path: &Path) -> Result<(u32, u32)>;
}
```

#### mod.rs (Platform Selection)

```rust
// Platform-specific implementations
#[cfg(target_os = "macos")]
mod video_processor_macos;
#[cfg(target_os = "macos")]
mod image_metadata_macos;

#[cfg(target_os = "windows")]
mod video_processor_windows;
#[cfg(target_os = "windows")]
mod image_metadata_windows;

// Platform type aliases
#[cfg(target_os = "macos")]
pub type PlatformVideoProcessor = video_processor_macos::MacOSVideoProcessor;
#[cfg(target_os = "macos")]
pub type PlatformImageMetadata = image_metadata_macos::MacOSImageMetadata;

#[cfg(target_os = "windows")]
pub type PlatformVideoProcessor = video_processor_windows::WindowsVideoProcessor;
#[cfg(target_os = "windows")]
pub type PlatformImageMetadata = image_metadata_windows::WindowsImageMetadata;
```

---

### 2. macOS Implementation (AVFoundation)

#### Swift Layer

**VideoProcessor.swift**:
```swift
import AVFoundation
import AppKit

@available(macOS 10.15, *)
class VideoProcessor {
    func extractFrame(videoPath: String, timestamp: Double, outputPath: String) throws {
        let videoURL = URL(fileURLWithPath: videoPath)
        let asset = AVAsset(url: videoURL)
        
        // Create image generator
        let generator = AVAssetImageGenerator(asset: asset)
        generator.requestedTimeToleranceBefore = .zero
        generator.requestedTimeToleranceAfter = .zero
        generator.appliesPreferredTrackTransform = true
        
        // Generate image at timestamp
        let time = CMTime(seconds: timestamp, preferredTimescale: 600)
        let cgImage = try generator.copyCGImage(at: time, actualTime: nil)
        
        // Convert to NSImage and save as PNG
        let size = NSSize(width: cgImage.width, height: cgImage.height)
        let image = NSImage(cgImage: cgImage, size: size)
        
        guard let tiffData = image.tiffRepresentation,
              let bitmapImage = NSBitmapImageRep(data: tiffData),
              let pngData = bitmapImage.representation(using: .png, properties: [:]) else {
            throw NSError(domain: "VideoProcessor", code: 1, 
                         userInfo: [NSLocalizedDescriptionKey: "Failed to convert image to PNG"])
        }
        
        try pngData.write(to: URL(fileURLWithPath: outputPath))
    }
}

@available(macOS 10.15, *)
class ImageMetadata {
    func getDimensions(path: String) throws -> (Int, Int) {
        let url = URL(fileURLWithPath: path)
        
        // Try as video first
        let asset = AVAsset(url: url)
        if let track = asset.tracks(withMediaType: .video).first {
            let size = track.naturalSize.applying(track.preferredTransform)
            return (Int(abs(size.width)), Int(abs(size.height)))
        }
        
        // Fallback to image
        if let image = NSImage(contentsOfFile: path) {
            return (Int(image.size.width), Int(image.size.height))
        }
        
        throw NSError(domain: "ImageMetadata", code: 2,
                     userInfo: [NSLocalizedDescriptionKey: "Unsupported file format"])
    }
}
```

**VideoProcessorBridge.swift**:
```swift
import Foundation

// C FFI functions
@_cdecl("swift_extract_frame")
public func swift_extract_frame(
    videoPath: UnsafePointer<CChar>,
    timestamp: Double,
    outputPath: UnsafePointer<CChar>,
    errorOut: UnsafeMutablePointer<UnsafeMutablePointer<CChar>?>
) -> Bool {
    if #available(macOS 10.15, *) {
        let processor = VideoProcessor()
        do {
            try processor.extractFrame(
                videoPath: String(cString: videoPath),
                timestamp: timestamp,
                outputPath: String(cString: outputPath)
            )
            return true
        } catch {
            let errorMessage = error.localizedDescription
            errorOut.pointee = strdup(errorMessage)
            return false
        }
    } else {
        errorOut.pointee = strdup("macOS 10.15 or later required")
        return false
    }
}

@_cdecl("swift_get_dimensions")
public func swift_get_dimensions(
    path: UnsafePointer<CChar>,
    widthOut: UnsafeMutablePointer<Int32>,
    heightOut: UnsafeMutablePointer<Int32>,
    errorOut: UnsafeMutablePointer<UnsafeMutablePointer<CChar>?>
) -> Bool {
    if #available(macOS 10.15, *) {
        let metadata = ImageMetadata()
        do {
            let (width, height) = try metadata.getDimensions(path: String(cString: path))
            widthOut.pointee = Int32(width)
            heightOut.pointee = Int32(height)
            return true
        } catch {
            let errorMessage = error.localizedDescription
            errorOut.pointee = strdup(errorMessage)
            return false
        }
    } else {
        errorOut.pointee = strdup("macOS 10.15 or later required")
        return false
    }
}

@_cdecl("swift_free_string")
public func swift_free_string(ptr: UnsafeMutablePointer<CChar>) {
    free(ptr)
}
```

#### Rust FFI Layer

**video_processor_macos.rs**:
```rust
use std::ffi::{CStr, CString};
use std::os::raw::c_char;
use std::path::Path;
use anyhow::{Context, Result};
use super::video_processor_trait::VideoProcessor;

extern "C" {
    fn swift_extract_frame(
        video_path: *const c_char,
        timestamp: f64,
        output_path: *const c_char,
        error_out: *mut *mut c_char,
    ) -> bool;
    
    fn swift_free_string(ptr: *mut c_char);
}

pub struct MacOSVideoProcessor;

impl MacOSVideoProcessor {
    pub fn new() -> Self {
        Self
    }
}

impl VideoProcessor for MacOSVideoProcessor {
    fn extract_frame(
        &self,
        video_path: &Path,
        timestamp: f64,
        output_path: &Path
    ) -> Result<()> {
        let video_path_str = CString::new(video_path.to_string_lossy().as_ref())
            .context("Invalid video path")?;
        let output_path_str = CString::new(output_path.to_string_lossy().as_ref())
            .context("Invalid output path")?;
        
        let mut error_ptr: *mut c_char = std::ptr::null_mut();
        
        let success = unsafe {
            swift_extract_frame(
                video_path_str.as_ptr(),
                timestamp,
                output_path_str.as_ptr(),
                &mut error_ptr,
            )
        };
        
        if success {
            Ok(())
        } else {
            let error_msg = if !error_ptr.is_null() {
                let msg = unsafe { CStr::from_ptr(error_ptr).to_string_lossy().into_owned() };
                unsafe { swift_free_string(error_ptr) };
                msg
            } else {
                "Unknown error".to_string()
            };
            
            anyhow::bail!("Failed to extract frame: {}", error_msg)
        }
    }
}

unsafe impl Send for MacOSVideoProcessor {}
unsafe impl Sync for MacOSVideoProcessor {}
```

**image_metadata_macos.rs**:
```rust
use std::ffi::{CStr, CString};
use std::os::raw::c_char;
use std::path::Path;
use anyhow::{Context, Result};
use super::image_metadata_trait::ImageMetadata;

extern "C" {
    fn swift_get_dimensions(
        path: *const c_char,
        width_out: *mut i32,
        height_out: *mut i32,
        error_out: *mut *mut c_char,
    ) -> bool;
    
    fn swift_free_string(ptr: *mut c_char);
}

pub struct MacOSImageMetadata;

impl MacOSImageMetadata {
    pub fn new() -> Self {
        Self
    }
}

impl ImageMetadata for MacOSImageMetadata {
    fn get_dimensions(&self, path: &Path) -> Result<(u32, u32)> {
        let path_str = CString::new(path.to_string_lossy().as_ref())
            .context("Invalid path")?;
        
        let mut width: i32 = 0;
        let mut height: i32 = 0;
        let mut error_ptr: *mut c_char = std::ptr::null_mut();
        
        let success = unsafe {
            swift_get_dimensions(
                path_str.as_ptr(),
                &mut width,
                &mut height,
                &mut error_ptr,
            )
        };
        
        if success {
            Ok((width as u32, height as u32))
        } else {
            let error_msg = if !error_ptr.is_null() {
                let msg = unsafe { CStr::from_ptr(error_ptr).to_string_lossy().into_owned() };
                unsafe { swift_free_string(error_ptr) };
                msg
            } else {
                "Unknown error".to_string()
            };
            
            anyhow::bail!("Failed to get dimensions: {}", error_msg)
        }
    }
}

unsafe impl Send for MacOSImageMetadata {}
unsafe impl Sync for MacOSImageMetadata {}
```

---

### 3. Build System

**build.rs** (既存に追加):
```rust
#[cfg(target_os = "macos")]
fn build_swift_video_processor() {
    use std::process::Command;
    
    println!("cargo:rerun-if-changed=src/swift/VideoProcessor.swift");
    println!("cargo:rerun-if-changed=src/swift/VideoProcessorBridge.swift");
    
    // Compile Swift files
    let output = Command::new("swiftc")
        .args(&[
            "-emit-library",
            "-parse-as-library",
            "-o", "libvideoprocessor.dylib",
            "src/swift/VideoProcessor.swift",
            "src/swift/VideoProcessorBridge.swift",
        ])
        .output()
        .expect("Failed to compile Swift code");
    
    if !output.status.success() {
        panic!("Swift compilation failed: {}", String::from_utf8_lossy(&output.stderr));
    }
    
    // Link library
    println!("cargo:rustc-link-search=native=.");
    println!("cargo:rustc-link-lib=dylib=videoprocessor");
    
    // Link frameworks
    println!("cargo:rustc-link-lib=framework=AVFoundation");
    println!("cargo:rustc-link-lib=framework=AppKit");
}
```

---

### 4. Integration

**video_processor.rs** (既存コード更新):
```rust
use crate::core::{PlatformVideoProcessor, VideoProcessor};

pub struct VideoProcessorService {
    processor: PlatformVideoProcessor,
}

impl VideoProcessorService {
    pub fn new() -> Self {
        Self {
            processor: PlatformVideoProcessor::new(),
        }
    }
    
    pub fn extract_frame(
        &self,
        video_path: &Path,
        timestamp: f64,
        output_path: &Path
    ) -> Result<()> {
        self.processor.extract_frame(video_path, timestamp, output_path)
    }
}
```

**pptx_generator.rs** (既存コード更新):
```rust
use crate::core::{PlatformImageMetadata, ImageMetadata};

pub struct PPTXGenerator {
    metadata: PlatformImageMetadata,
}

impl PPTXGenerator {
    pub fn new() -> Self {
        Self {
            metadata: PlatformImageMetadata::new(),
        }
    }
    
    fn get_image_dimensions(&self, path: &Path) -> Result<(u32, u32)> {
        self.metadata.get_dimensions(path)
    }
}
```

---

## Error Handling

### Error Types

```rust
#[derive(Error, Debug)]
pub enum VideoProcessingError {
    #[error("File not found: {0}")]
    FileNotFound(String),
    
    #[error("Unsupported format: {0}")]
    UnsupportedFormat(String),
    
    #[error("Timestamp out of range: {0}")]
    TimestampOutOfRange(f64),
    
    #[error("Platform error: {0}")]
    PlatformError(String),
}
```

---

## Performance Considerations

### AVAssetImageGenerator Optimization

```swift
generator.requestedTimeToleranceBefore = .zero
generator.requestedTimeToleranceAfter = .zero
generator.appliesPreferredTrackTransform = true
```

- `requestedTimeTolerance = .zero`: ピクセル完璧な精度
- `appliesPreferredTrackTransform`: 回転を自動適用

### Expected Performance

- フレーム抽出: 100フレーム < 2秒
- 解像度取得: < 10ms

---

## Testing Strategy

### Unit Tests

```rust
#[cfg(test)]
mod tests {
    use super::*;
    
    #[test]
    fn test_extract_frame() {
        let processor = PlatformVideoProcessor::new();
        let result = processor.extract_frame(
            Path::new("test.mp4"),
            1.5,
            Path::new("output.png")
        );
        assert!(result.is_ok());
    }
    
    #[test]
    fn test_get_dimensions() {
        let metadata = PlatformImageMetadata::new();
        let (width, height) = metadata.get_dimensions(Path::new("test.png")).unwrap();
        assert!(width > 0 && height > 0);
    }
}
```

---

**Created**: 2025-11-11
