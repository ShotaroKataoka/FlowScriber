# Design: ScreenCaptureKit移行

**SPEC**: 20251111-0915_screencapturekit-migration

## Architecture Overview

### Current Architecture (ffmpeg)

```
User Action
  ↓
recorder.rs
  ↓
ffmpeg command (external process)
  ↓
AVFoundation (macOS)
  ↓
recording.mp4
```

**問題**:
- ffmpeg依存（配布困難）
- プロセス間通信のオーバーヘッド
- 制御の制約

### New Architecture (ScreenCaptureKit)

```
User Action
  ↓
recorder.rs
  ↓
ScreenCaptureKit (SCStream)
  ↓
VideoToolbox (VTCompressionSession)
  ↓
MP4 Writer
  ↓
recording.mp4
```

**メリット**:
- ネイティブAPI（依存なし）
- 直接制御（低レイテンシ）
- ハードウェアエンコード

---

## Phase 1: 技術調査

### ScreenCaptureKit API

**主要コンポーネント**:

```swift
// 1. 録画可能なコンテンツを取得
SCShareableContent.getExcludingDesktopWindows { content, error in
    // displays, windows, applications
}

// 2. フィルター作成（ディスプレイ全体）
let filter = SCContentFilter(display: display, excludingWindows: [])

// 3. 設定
let config = SCStreamConfiguration()
config.width = 1920
config.height = 1080
config.minimumFrameInterval = CMTime(value: 1, timescale: 30) // 30fps
config.pixelFormat = kCVPixelFormatType_32BGRA

// 4. ストリーム作成
let stream = SCStream(filter: filter, configuration: config, delegate: self)

// 5. 出力追加
stream.addStreamOutput(self, type: .screen, sampleHandlerQueue: queue)

// 6. 開始
stream.startCapture()
```

**フレームコールバック**:
```swift
func stream(_ stream: SCStream, didOutputSampleBuffer sampleBuffer: CMSampleBuffer, of type: SCStreamOutputType) {
    // sampleBuffer → VideoToolbox → MP4
}
```

### VideoToolbox API

**H.264エンコード**:

```swift
// 1. セッション作成
VTCompressionSessionCreate(
    allocator: kCFAllocatorDefault,
    width: 1920,
    height: 1080,
    codecType: kCMVideoCodecType_H264,
    encoderSpecification: nil,
    imageBufferAttributes: nil,
    compressedDataAllocator: nil,
    outputCallback: compressionOutputCallback,
    refcon: context,
    compressionSessionOut: &session
)

// 2. プロパティ設定
VTSessionSetProperty(session, kVTCompressionPropertyKey_RealTime, kCFBooleanTrue)
VTSessionSetProperty(session, kVTCompressionPropertyKey_ProfileLevel, kVTProfileLevel_H264_High_AutoLevel)
VTSessionSetProperty(session, kVTCompressionPropertyKey_AverageBitRate, 5000000) // 5Mbps

// 3. エンコード
VTCompressionSessionEncodeFrame(session, imageBuffer, presentationTimeStamp, duration, nil, nil, nil)

// 4. コールバック
func compressionOutputCallback(outputCallbackRefCon: UnsafeMutableRawPointer?, sourceFrameRefCon: UnsafeMutableRawPointer?, status: OSStatus, infoFlags: VTEncodeInfoFlags, sampleBuffer: CMSampleBuffer?) {
    // sampleBuffer → MP4 Writer
}
```

### Rust実装の選択肢

#### Option 1: screencapturekit-rs

**調査項目**:
- GitHub: https://github.com/svtlabs/screencapturekit-rs
- メンテナンス状況
- API完全性
- サンプルコード

**評価基準**:
- ✅ 型安全
- ✅ Rust idiomatic
- ❓ メンテナンス継続性
- ❓ 機能完全性

#### Option 2: 直接FFI

**実装方法**:
1. Objective-C wrapper作成
2. Rust FFI binding
3. unsafe block管理

**評価基準**:
- ✅ 完全制御
- ✅ 最新API使用可能
- ❌ 実装コスト高
- ❌ unsafe多用

#### Option 3: Swift統合

**実装方法**:
1. Swift実装（ScreenCaptureKit + VideoToolbox）
2. Rust FFI経由で呼び出し

**評価基準**:
- ✅ Swift = macOS最適
- ✅ 実装しやすい
- ❌ ビルド複雑化
- ❌ Rust/Swift境界のオーバーヘッド

### PoC実装

**最小限の実装**:
```rust
// Pseudo code
pub struct ScreenRecorder {
    stream: Option<SCStream>,
    encoder: Option<VTCompressionSession>,
}

impl ScreenRecorder {
    pub fn start(&mut self) -> Result<()> {
        // 1. Get shareable content
        let content = get_shareable_content()?;
        
        // 2. Create filter (primary display)
        let filter = create_display_filter(&content.displays[0])?;
        
        // 3. Create configuration
        let config = create_stream_config(1920, 1080, 30)?;
        
        // 4. Create stream
        let stream = create_stream(filter, config)?;
        
        // 5. Add output handler
        stream.add_output(self.frame_callback)?;
        
        // 6. Start
        stream.start()?;
        
        self.stream = Some(stream);
        Ok(())
    }
    
    fn frame_callback(&mut self, sample_buffer: CMSampleBuffer) {
        // Encode with VideoToolbox
        // Write to MP4
    }
}
```

---

## Phase 2: 実装方針決定

### 選定基準

**評価マトリクス**:

| 項目 | screencapturekit-rs | 直接FFI | Swift統合 |
|------|---------------------|---------|-----------|
| 実装コスト | 低 | 高 | 中 |
| 型安全性 | 高 | 低 | 中 |
| パフォーマンス | 高 | 高 | 中 |
| メンテナンス性 | 中 | 低 | 高 |
| 将来の拡張性 | 中 | 高 | 高 |

**推奨**: screencapturekit-rs → 機能不足なら直接FFI

### アーキテクチャ設計

**recorder.rs設計**:

```rust
use screencapturekit::*;
use videotoolbox::*;

pub struct ScreenRecorder {
    // ScreenCaptureKit
    stream: Option<SCStream>,
    content: Option<SCShareableContent>,
    
    // VideoToolbox
    encoder: Option<VTCompressionSession>,
    
    // Output
    output_file: Option<File>,
    mp4_writer: Option<MP4Writer>,
    
    // State
    state: RecordingState,
    start_time: Option<u64>,
    frame_count: u64,
}

impl ScreenRecorder {
    pub fn new(output_dir: PathBuf) -> Self { ... }
    
    pub fn start(&mut self) -> Result<()> {
        // 1. Get shareable content
        // 2. Create filter
        // 3. Create configuration
        // 4. Create stream
        // 5. Create encoder
        // 6. Start capture
    }
    
    pub fn stop(&mut self) -> Result<RecordingResult> {
        // 1. Stop stream
        // 2. Flush encoder
        // 3. Finalize MP4
        // 4. Return result
    }
    
    fn handle_frame(&mut self, sample_buffer: CMSampleBuffer) -> Result<()> {
        // 1. Extract CVPixelBuffer
        // 2. Encode with VideoToolbox
        // 3. Write to MP4
    }
    
    fn handle_encoded_frame(&mut self, sample_buffer: CMSampleBuffer) -> Result<()> {
        // 1. Extract H.264 data
        // 2. Write to MP4 container
    }
}
```

**エンコーディング戦略**:
- リアルタイムエンコード
- ハードウェアエンコード優先
- ビットレート: 5Mbps（1080p）、10Mbps（4K）
- キーフレーム間隔: 2秒

**MP4コンテナ**:
- mp4parse/mp4 crate使用
- ftyp, moov, mdat boxes
- H.264 + AAC（将来）

---

## Phase 3: 実装

### 実装ステップ

**Step 1: 依存関係追加**
```toml
[dependencies]
screencapturekit = "0.x"  # または直接FFI
core-foundation = "0.9"
core-media = "0.1"
core-video = "0.1"
mp4 = "0.14"
```

**Step 2: recorder.rs書き換え**
- 既存ffmpegコード削除
- ScreenCaptureKit統合
- VideoToolbox統合
- MP4 Writer統合

**Step 3: エラーハンドリング**
```rust
#[derive(Error, Debug)]
pub enum RecordingError {
    #[error("Screen capture permission denied")]
    PermissionDenied,
    
    #[error("Failed to create stream: {0}")]
    StreamCreationFailed(String),
    
    #[error("Encoding failed: {0}")]
    EncodingFailed(String),
    
    #[error("File I/O error: {0}")]
    IoError(#[from] std::io::Error),
}
```

**Step 4: パフォーマンス最適化**
- フレームドロップ処理
- メモリプール
- 非同期I/O

---

## Phase 4: 統合テスト

### テスト戦略

**Unit Tests**:
```rust
#[cfg(test)]
mod tests {
    #[test]
    fn test_recorder_lifecycle() {
        let mut recorder = ScreenRecorder::new(temp_dir());
        recorder.start().unwrap();
        std::thread::sleep(Duration::from_secs(5));
        let result = recorder.stop().unwrap();
        assert!(result.file_path.exists());
    }
}
```

**Integration Tests**:
- 録画 → 停止 → ファイル確認
- 録画 → クリック検知 → フレーム抽出
- 録画 → Export to PPT

**Performance Tests**:
- CPU使用率測定
- メモリ使用量測定
- ファイルサイズ測定

---

## Risk Management

### 技術的リスク

**Risk 1: screencapturekit-rs機能不足**
- 確率: 中
- 影響: 高
- 対策: 直接FFI実装に切り替え

**Risk 2: VideoToolbox統合の複雑さ**
- 確率: 中
- 影響: 中
- 対策: 既存実装（OBS Studio）を参考

**Risk 3: MP4コンテナ生成の問題**
- 確率: 低
- 影響: 高
- 対策: mp4 crateの使用、既存実装参考

### スケジュールリスク

**Risk 1: 実装時間超過**
- 確率: 中
- 影響: 中
- 対策: Phase 1で早期に技術的実現可能性を確認

---

## Success Metrics

**機能**:
- ✅ 録画開始・停止
- ✅ MP4ファイル生成
- ✅ 配布版アプリで動作

**品質**:
- ✅ 動画品質: 1080p, 30fps, 5Mbps
- ✅ CPU使用率: < 30%
- ✅ メモリ使用量: < 500MB

**体験**:
- ✅ 録画開始: < 500ms
- ✅ 録画停止: < 1s
- ✅ ファイル生成: 即座

---
**Created**: 2025-11-11
