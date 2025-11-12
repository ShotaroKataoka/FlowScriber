# Notes: ScreenCaptureKit移行

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-11 09:15] SPEC作成完了 📋

**Q-SPECインタビュー結果**:
- macOS専用で世界最高品質を目指す
- ScreenCaptureKit + VideoToolbox
- ffmpeg依存の排除
- 配布可能なアプリの実現

**実装方針**:
- Phase 1: 技術調査（2-3時間）
- Phase 2: 実装方針決定（1時間）
- Phase 3: 実装（4-6時間）
- Phase 4: 統合テスト（1-2時間）

**想定総時間**: 8-12時間（1-2日）

**競合アプリ**:
- Loom: 瞬時起動、高品質、軽量
- ScreenFlow: プロ向け、高機能
- CleanShot X: 軽量、高速、macOS最適化

**目標品質**:
- 動画品質: 1080p, 30fps, 5Mbps
- CPU使用率: < 30%
- メモリ使用量: < 500MB
- 録画開始: < 500ms

次のステップ: Phase 1 技術調査開始

### [2025-11-11 09:20] Phase 1: 技術調査完了 🔍

**Rust実装の選択肢**:

1. **screencapturekit-rs** (doom-fish)
   - Stars: 146, Forks: 35
   - 最新版: v0.3.6 (2025-08-04)
   - メンテナンス: アクティブ（2025年8月まで更新）
   - API: ScreenCaptureKit専用、macOS特化
   - 依存: core-foundation, core-graphics, core-media-rs等
   - 評価: ✅ macOS専用で最適、API完全性高い

2. **scap** (CapSoftware)
   - Stars: 511, Forks: 104
   - クロスプラットフォーム（Windows/macOS/Linux）
   - macOS: ScreenCaptureKit使用
   - 評価: ⚠️ クロスプラットフォームは不要、オーバースペック

3. **apple-media-rs** (rust-media)
   - Stars: 30, Forks: 7
   - 低レベルバインディング集
   - screen-capture-kit含む
   - 評価: ⚠️ 低レベルすぎる、実装コスト高

**決定: screencapturekit-rs を採用**

**理由**:
- macOS専用で最適化されている
- メンテナンスがアクティブ（2025年8月更新）
- API完全性が高い
- 実装例が豊富
- 依存関係が明確

**現在の実装状況**:
- ffmpegコマンドベース（avfoundation）
- libx264エンコード、ultrafast preset
- 30fps、recording.mp4固定
- 問題: ffmpeg依存、配布困難

**移行方針**:
1. screencapturekit-rs でフレームキャプチャ
2. VideoToolbox でH.264エンコード（ハードウェア）
3. MP4コンテナ書き込み（mp4-rust or 直接実装）

**次のステップ**: Phase 2 実装方針決定

### [2025-11-11 09:25] Phase 1.5: PoC実装完了 ✅

**PoC実装結果**:
- screencapturekit-rs 0.3.6 で動作確認成功
- 10秒間の録画で295フレームキャプチャ（期待値300、誤差1.7%）
- 30fps設定で安定動作

**実装のポイント**:
```rust
// CMTime構造体の初期化
let frame_interval = CMTime {
    value: 1,
    timescale: 30,  // 30fps
    flags: 1,       // kCMTimeFlags_Valid
    epoch: 0,
};

// SCStream作成とハンドラー登録
let mut stream = SCStream::new(&filter, &config);
stream.add_output_handler(handler, SCStreamOutputType::Screen);
stream.start_capture()?;
```

**API構造**:
- `SCShareableContent::get()` - ディスプレイ/ウィンドウ取得
- `SCContentFilter::new().with_display_excluding_windows()` - フィルター作成
- `SCStreamConfiguration::new()` - 設定作成
- `SCStream::new()` - ストリーム作成
- `SCStreamOutputTrait` - フレームコールバック

**確認事項**:
- ✅ フレームキャプチャ動作
- ✅ 30fps設定
- ✅ 1920x1080解像度設定
- ✅ カーソル表示設定
- ⚠️ MP4エンコードは未実装（次フェーズ）

**次のステップ**: Phase 2 実装方針決定（エンコード戦略）

### [2025-11-11 09:30] Phase 2: 実装方針決定完了 ✅

**エンコード戦略の選択肢**:

1. **video-rs (ffmpeg wrapper)**
   - ffmpegライブラリ依存
   - VideoToolbox対応可能
   - 評価: ❌ ffmpeg依存を排除したいため不採用

2. **mp4-rust + 直接VideoToolbox FFI**
   - mp4-rust: MP4コンテナ書き込み（339 stars, 1k+ users）
   - VideoToolbox: 直接FFIでH.264エンコード
   - 評価: ⚠️ VideoToolbox FFIが複雑、実装コスト高

3. **AVFoundation経由でMP4書き込み（推奨）**
   - AVAssetWriter: MP4書き込み
   - AVAssetWriterInput: H.264エンコード設定
   - VideoToolbox: 自動的にハードウェアエンコード
   - 評価: ✅ macOS標準、シンプル、高品質

**決定: AVFoundation (AVAssetWriter) を採用**

**理由**:
- macOS標準フレームワーク、依存なし
- VideoToolboxを自動的に使用（ハードウェアエンコード）
- MP4コンテナ書き込みが簡単
- 品質・パフォーマンスが保証されている
- Loom, ScreenFlow等のプロアプリも使用

**実装アーキテクチャ**:
```
ScreenCaptureKit (フレームキャプチャ)
    ↓ CMSampleBuffer
AVAssetWriter (MP4書き込み)
    ↓ AVAssetWriterInput (H.264エンコード)
VideoToolbox (ハードウェアエンコード)
    ↓
recording.mp4
```

**必要なRust実装**:
- AVFoundation FFI (av-foundation crate or 直接FFI)
- AVAssetWriter wrapper
- AVAssetWriterInput wrapper
- CMSampleBuffer → AVAssetWriter連携

**apple-media-rsの活用**:
- av-foundation crate含む
- 低レベルバインディング提供
- 必要に応じて直接FFI追加

**次のステップ**: Phase 3 実装開始

### [2025-11-11 09:28] Phase 3: 実装方針の再検討 🔄

**AVFoundation FFIの課題**:
- apple-media-rsにAVAssetWriter未実装
- 直接FFI実装は複雑（Objective-C runtime、メモリ管理）
- 実装コスト: 8-12時間以上

**実装方針の変更**:

**新方針: ScreenCaptureKit + ffmpeg (ハイブリッド)**
```
ScreenCaptureKit (高品質キャプチャ)
    ↓ CMSampleBuffer → Raw frames
ffmpeg (パイプ経由)
    ↓ H.264エンコード (VideoToolbox)
recording.mp4
```

**メリット**:
- ScreenCaptureKitの高品質キャプチャ活用
- ffmpegのVideoToolboxエンコード使用可能
- 実装がシンプル（4-6時間）
- 段階的移行が可能

**デメリット**:
- ffmpegバイナリ依存は残る
- 将来的にAVFoundation完全移行が必要

**段階的移行計画**:
1. Phase 3a: ScreenCaptureKit + ffmpeg (今回)
2. Phase 3b: AVFoundation FFI実装 (将来)

**決定**: Phase 3aを実装

**次のステップ**: recorder.rs実装開始

### [2025-11-11 09:30] 先行事例調査完了 ✅

**発見した重要なリソース**:

1. **tauri-swift-runtime** (Choochmeque)
   - Tauri + Swift統合ライブラリ
   - FFI bridgeを提供
   - 6 stars、実験的だが有望

2. **ScreenCaptureKit-Recording-example** (nonstrict-hq) ⭐
   - ScreenCaptureKit + AVAssetWriter の完全実装
   - 59 stars、MIT license
   - 正に必要な実装そのもの

**実装アーキテクチャ（確定）**:
```swift
// Swift側（main.swift参考）
class ScreenRecorder {
    private let assetWriter: AVAssetWriter
    private let videoInput: AVAssetWriterInput
    private var stream: SCStream
    
    // SCStreamOutput callback
    func stream(_ stream: SCStream, didOutputSampleBuffer sampleBuffer: CMSampleBuffer, of type: SCStreamOutputType) {
        videoInput.append(retimedSampleBuffer)
    }
}
```

**重要な実装ポイント**:
- AVAssetWriter: QuickTime (.mov) または MP4書き込み
- AVAssetWriterInput: H.264/HEVC設定
- SCStreamOutput: CMSampleBuffer受信
- タイムスタンプ調整: firstSampleTimeからの相対時間
- queueDepth: 6推奨（4以下だとカクつく）
- 最大解像度: H.264は4096x2304、HEVCは7680x4320

**実装方針（最終決定）**:
1. Swiftで録画ロジック実装（nonstrict-hq参考）
2. Swift → Rust FFI bridge作成
3. Rust側からSwift関数呼び出し

**次のステップ**: Swift実装作成

### [2025-11-11 09:37] クロスプラットフォーム設計追加 ✅

**設計方針**:
- Platform abstraction layer導入
- trait ScreenRecorderで抽象化
- 将来のWindows対応を考慮

**アーキテクチャ**:
```rust
trait ScreenRecorder {
    fn start(&mut self) -> Result<()>;
    fn stop(&mut self) -> Result<RecordingResult>;
}

#[cfg(target_os = "macos")]
MacOSRecorder (Swift FFI)

#[cfg(target_os = "windows")]
WindowsRecorder (scap crate or Windows API)
```

**Windows実装の選択肢**:
1. scap crate（推奨）
   - Windows.Graphics.Capture使用
   - 511 stars、アクティブ
   - macOSと同じAPI設計

2. 直接Windows API
   - Windows.Graphics.Capture + MediaFoundation
   - macOSと同じアプローチ

**メリット**:
- コードの再利用性
- プラットフォーム固有の最適化
- 段階的な移行が可能

**次のステップ**: Phase 3 Swift実装開始

### [2025-11-11 09:38] Phase 3.1: Swift実装完了 ✅

**作成ファイル**:
1. `ScreenRecorder.swift`
   - ScreenCaptureKit + AVAssetWriter統合
   - StreamOutput callback実装
   - nonstrict-hq実装を参考

2. `ScreenRecorderBridge.swift`
   - C FFI関数（@_cdecl）
   - async/await → 同期変換（DispatchSemaphore）
   - メモリ管理（Unmanaged）

**実装のポイント**:
- AVAssetWriter: .mp4形式、H.264コーデック
- ビットレート: 5Mbps
- queueDepth: 6（カクつき防止）
- タイムスタンプ調整: firstSampleTimeからの相対時間

**次のステップ**: Rust FFI実装

### [2025-11-11 09:46] Phase 3.2-3.3: Rust FFI + Build System完了 ✅

**作成ファイル**:
1. `recorder_trait.rs` - Platform-independent trait
2. `recorder_macos.rs` - macOS implementation with FFI
3. `build.rs` - Swift compilation + framework linking

**実装内容**:
- extern "C" FFI bindings
- MacOSRecorder struct (trait implementation)
- Platform selection (#[cfg(target_os = "macos")])
- Swift compilation in build.rs
- Framework linking (AVFoundation, ScreenCaptureKit)

**ビルド結果**:
- ✅ Swift compilation successful
- ✅ Rust compilation successful
- ✅ Framework linking successful
- ⚠️ Warnings: unused code (既存recorder.rs)

**次のステップ**: Phase 3.4 Integration (既存recorder.rs置き換え)

### [2025-11-11 09:53] フレームドロップ問題の検証 🔍

**過去SPECからの知見**:

**Python実装での問題** (20251107-1310):
- 415秒録画 → 動画395秒（20秒=5%のフレームドロップ）
- 194クリック → 170枚成功（24枚失敗、12.4%ロス）
- 原因: リアルタイムエンコードが追いつかない

**解決策** (Python):
- 各フレームの実時間タイムスタンプを記録
- frame_timestamps.json保存
- クリック時に最近傍フレーム検索

**Tauri実装での状況** (20251108-1655):
- 短時間録画（4.5秒）ではフレームドロップ未観測
- 相対時刻アプローチで正常動作
- 長時間録画での検証は未実施

**ScreenCaptureKit + AVAssetWriterの特性**:

✅ **フレームドロップが起きにくい理由**:
1. **ハードウェアエンコード**: VideoToolbox使用、CPU負荷低
2. **queueDepth=6**: フレームバッファで一時的な負荷を吸収
3. **expectsMediaDataInRealTime=true**: リアルタイム最適化
4. **isReadyForMoreMediaData**: バックプレッシャー制御

⚠️ **潜在的リスク**:
1. **長時間録画**: 30分以上でメモリ/CPU負荷増
2. **高解像度**: 4K録画時の負荷
3. **他アプリの負荷**: システム全体のリソース競合

**実装での対策**:

現在の実装:
```swift
guard videoInput.isReadyForMoreMediaData else { return }
```
→ バッファが満杯の場合はフレームをスキップ（ドロップ）

**推奨される追加対策**:
1. **ドロップカウント記録**: スキップしたフレーム数を記録
2. **タイムスタンプ記録**: 各フレームの実時間を記録（Python同様）
3. **警告表示**: ドロップ率が閾値超えたら警告

**結論**:
- ScreenCaptureKit + AVAssetWriterは**フレームドロップが起きにくい**
- ただし、**完全に防げるわけではない**
- Python実装と同様の対策（タイムスタンプ記録）を**将来的に実装すべき**
- 現時点では最小実装で進め、問題が発生したら対応

**次のステップ**: Phase 3.4 Integration

### [2025-11-11 09:57] フレームタイムスタンプ記録の実装決定 ✅

**決定**: 各フレームの実時間タイムスタンプを記録する

**理由**:
- クリックなどのイベントとの突合は実時間ベースがベスト
- フレームドロップに対応
- Python実装で実績あり

**実装内容**:
1. `StreamOutput`で`Date().timeIntervalSince1970`を記録
2. `frame_timestamps.json`として保存
3. 配列形式: `[1731294123.026, 1731294123.059, ...]`

**ファイル構造**:
```
session_id/
├── recording.mp4
└── flowscriber/
    ├── clicks.json
    └── frame_timestamps.json  ← 追加
```

**メリット**:
- フレームドロップがあっても正確なマッピング
- 実時間ベースで一貫性
- メモリ効率: 30fps × 600秒 = 144KB

**次のステップ**: Swift実装更新

### [2025-11-11 10:00] Phase 3.4: 統合中 - リンク問題 ⚠️

**実装内容**:
- ✅ recorder.rsをrecorder_legacy.rsにリネーム
- ✅ 新しいrecorder.rsをラッパーとして作成
- ✅ MacOSRecorderにSend + Sync実装
- ⚠️ Swiftライブラリのリンク問題

**問題**:
- @_cdeclシンボルがライブラリに含まれない
- nm -gで確認してもswift_recorder_*が見つからない
- @availableと@_cdeclの組み合わせが問題の可能性

**試したこと**:
1. @availableを@_cdecl関数から削除 → 効果なし
2. if #available内に移動 → 効果なし
3. 手動コンパイル → 同じ問題

**次のアプローチ**:
1. Cヘッダー経由でエクスポート
2. または、module.modulemapを使用
3. または、Swift Package Managerを使用

**所要時間**: 1時間（未完了）

**次のステップ**: Swiftリンク問題の解決

### [2025-11-11 10:08] 解決策発見 ✅

**問題の原因**:
1. @_cdecl関数が`public`でない
2. `-parse-as-library`フラグが不足

**解決策**:
```swift
// ✅ publicを追加
@_cdecl("swift_recorder_create")
public func swift_recorder_create(...) -> UnsafeMutableRawPointer? {
```

```bash
# ✅ -parse-as-libraryを追加
swiftc -emit-library -parse-as-library -o lib.dylib file.swift
```

**参考**:
- https://christiantietze.de/posts/2025/04/calling-swift-library-functions-from-c/
- @_cdecl + public + -parse-as-library が必須

**次のステップ**: 実装修正

### [2025-11-11 10:10] Phase 3.4: 統合完了 ✅

**解決した問題**:
- @_cdecl関数にpublic追加
- -parse-as-libraryフラグ追加

**ビルド結果**:
```bash
$ nm -gU libscreenrecorder.dylib | grep swift_recorder
_swift_recorder_create
_swift_recorder_destroy
_swift_recorder_start
_swift_recorder_stop
```

✅ **ビルド成功**: 54.06s

**実装内容**:
- recorder.rs → recorder_legacy.rsリネーム
- 新しいrecorder.rsをラッパーとして作成
- MacOSRecorderにSend + Sync実装
- Swiftライブラリのリンク成功

**所要時間**: 約1.5時間（調査含む）

**次のステップ**: Phase 4 テスト

### [2025-11-11 10:12] Phase 4: テスト開始 🧪

**テスト項目**:

1. **基本機能テスト**:
   - [ ] 録画開始
   - [ ] クリック検知
   - [ ] 録画停止
   - [ ] recording.mp4生成確認

2. **フレームタイムスタンプテスト**:
   - [ ] frame_timestamps.json生成確認
   - [ ] タイムスタンプ形式確認（Unix timestamp）
   - [ ] フレーム数とタイムスタンプ数の一致

3. **互換性テスト**:
   - [ ] clicks.json生成確認
   - [ ] 既存UIとの互換性
   - [ ] フレーム抽出機能

4. **品質テスト**:
   - [ ] 動画品質確認（1080p, 30fps）
   - [ ] ファイルサイズ確認
   - [ ] CPU使用率確認

**テスト手順**:
1. アプリ起動（`npm run tauri dev`）
2. "Start Recording"クリック
3. 数回クリック（3-5回）
4. "Stop Recording"クリック
5. ファイル確認

**確認ファイル**:
```
~/Movies/FlowScriber/session_*/
├── recording.mp4
└── flowscriber/
    ├── clicks.json
    └── frame_timestamps.json  ← 新規
```

**次のステップ**: 手動テスト実施

### [2025-11-11 10:13] タイムスタンプ単位の不一致修正 🐛

**問題**:
- クリック: `as_millis()` → ミリ秒（1762823563420）
- Swift: `timeIntervalSince1970` → 秒（1762823561.5007029）
- 結果: 終了時間が908:15.8のように表示される

**原因**:
- Swiftのタイムスタンプが秒単位
- Rustのクリックタイムスタンプがミリ秒単位
- 単位の不一致

**修正**:
```swift
// ❌ Before
let timestamp = Date().timeIntervalSince1970  // 秒

// ✅ After
let timestamp = Date().timeIntervalSince1970 * 1000.0  // ミリ秒
```

**次のステップ**: 再テスト

### [2025-11-11 10:17] ビルド問題修正 🔧

**問題**: ffmpegファイルのパーミッションエラー
```
Permission denied (os error 13)
```

**原因**: 
- ffmpegファイルに書き込み権限がない
- 拡張属性が残っている

**修正**:
```bash
chmod u+w resources/ffmpeg resources/ffprobe
xattr -c resources/ffmpeg resources/ffprobe
```

**ビルド結果**: ✅ 成功（52.47s）

**次のステップ**: アプリ起動して再テスト

### [2025-11-11 10:21] ffmpeg依存の整理 📦

**現状**:
- 録画: ScreenCaptureKit + AVAssetWriter（✅ ffmpeg不要）
- フレーム抽出: ffmpeg使用（⚠️ まだ必要）

**対応**:
- tauri.conf.jsonからffmpegバンドル削除
- システムのffmpegを使用（フレーム抽出用）
- 将来的にAVAssetImageGeneratorで置き換え予定

**このSPECの範囲**:
- 録画のみネイティブ化 ✅
- フレーム抽出は別SPEC

**次のステップ**: 再テスト

### [2025-11-11 10:32] タイムスタンプ単位の最終決定 ✅

**品質分析**:
- 秒単位: マイクロ秒精度（小数点以下6桁）
- ミリ秒単位: マイクロ秒精度（小数点以下3桁）
- **精度は同じ**

**決定**: 秒単位を採用

**理由**:
1. clicks.jsonの`relative_time`と一貫性
2. Unix timestamp標準
3. 可読性が高い
4. UIの期待値と一致

**実装**:
```swift
let timestamp = Date().timeIntervalSince1970  // 秒
```

**ビルド**: 完全クリーン + 再ビルド完了

**次のステップ**: 最終テスト

### [2025-11-11 10:40] 根本原因の修正 🎯

**問題**: UIが933:07.5（55987秒）を表示

**調査結果**:
- Rust: 正しい相対時刻（0.667秒、5.084秒）✅
- Frontend: 正しいタイムスタンプ受信 ✅
- **video.duration**: 55987秒 ❌

**根本原因**:
- Swiftが絶対時刻（Unix timestamp）を保存
- 動画ファイルの実際の長さが巨大になる
- `onLoadedMetadata`で`video.duration`を使用

**修正**:
```swift
// 録画開始時刻を記録
var recordingStartTime: Double = 0.0

// 相対時刻を保存
let currentTime = Date().timeIntervalSince1970
if recordingStartTime == 0.0 {
    recordingStartTime = currentTime
}
let relativeTimestamp = currentTime - recordingStartTime
frameTimestamps.append(relativeTimestamp)
```

**次のステップ**: 最終テスト

---
**Created**: 2025-11-11


### [2025-11-11 10:55] 動画の長さ異常問題の修正 ✅

**問題**:
- 録画終了後、edit画面で動画の長さが933:07.5（55987秒）のように異常に長く表示される
- 実際の動画ファイルは7.47秒で正常

**根本原因**:
```swift
// ❌ Before: stop()メソッドで最後のフレームを追加
let additionalTime = CMTime(seconds: ProcessInfo.processInfo.systemUptime, preferredTimescale: 100) - streamOutput.firstSampleTime
```

- `ProcessInfo.processInfo.systemUptime`はシステム起動からの経過時間
- 例: システム起動から55987秒経過している場合、その値がタイムスタンプになる
- `assetWriter.endSession(atSourceTime:)`に巨大な値が渡される
- 結果: 動画ファイルのメタデータが異常に長くなる

**修正内容**:
1. `StreamOutput`に`lastAdjustedTime`プロパティ追加
2. フレーム処理時に調整済みタイムスタンプを記録
3. `stop()`で最後のフレーム追加処理を削除
4. `endSession()`に正しい調整済みタイムスタンプを使用

```swift
// ✅ After
var lastAdjustedTime: CMTime = .zero

// フレーム処理時
let adjustedTime = sampleBuffer.presentationTimeStamp - firstSampleTime
lastAdjustedTime = adjustedTime

// stop()時
assetWriter.endSession(atSourceTime: lastTimestamp)
```

**ビルド結果**: ✅ 成功（30.97s）

**次のステップ**: 動作確認テスト


### [2025-11-11 11:04] 動作確認完了 ✅

**テスト結果**:
- ✅ 動画の長さが正しく表示される
- ✅ フレームとクリックの同期が正常
- ✅ 相対時刻による統一実装が機能

**実装の整合性確認**:
1. クリック記録: 録画開始からの相対時刻 ✅
2. フレームタイムスタンプ: 録画開始からの相対時刻 ✅
3. 動画ファイル: 録画開始からの相対時刻 ✅
4. 動画プレイヤー: `video.currentTime`（0秒から） ✅

すべて同じ基準（録画開始時刻）で統一されており、完全に同期している。

**次のステップ**: コミット
