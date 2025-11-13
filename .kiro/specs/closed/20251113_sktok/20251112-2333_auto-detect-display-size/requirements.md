# Requirements: Auto-Detect Display Size for Recording
**Related SPECs**: auto-detect-display-size

## Background & Context

### User Problems

**現在の実装**:
- 録画サイズが1920x1080にハードコード
- ディスプレイサイズと不一致の場合、黒い帯が入る
- 2560x1440や3840x2160のディスプレイで問題発生

**問題箇所**:
```rust
// recorder_macos.rs
swift_recorder_create(
    path_cstr.as_ptr(),
    1920,  // ← ハードコード
    1080,  // ← ハードコード
    frame_rate as i32,
    bitrate
);
```

### Related Issues

- PowerPoint exportで黒い帯が表示される
- ディスプレイサイズに応じた録画ができない

## Objectives

1. **ディスプレイサイズの自動検出**
   - ScreenCaptureKitからディスプレイサイズを取得
   - 実サイズで録画

2. **ハードコードの削除**
   - 1920x1080の固定値を削除
   - 柔軟な録画サイズ対応

## Scope

### In Scope

- Swift側: ディスプレイサイズ自動検出
- Rust側: ハードコード削除（0 = auto detect）
- `ScreenRecorder.swift`の修正
- `recorder_macos.rs`の修正

### Out of Scope

- 複数ディスプレイ対応（将来対応）
- 録画サイズの手動指定UI（将来対応）

## Detailed Requirements

### R1: Swift側でディスプレイサイズ自動検出

**要件**:
- `init()`でwidth/heightが0の場合、ディスプレイサイズを自動取得
- `SCDisplay.width`と`SCDisplay.height`を使用

### R2: Rust側でハードコード削除

**要件**:
- `swift_recorder_create()`に0を渡す
- Swift側で自動検出させる

---
**Created**: 2025-11-12
