# Design: Dynamic Display Resolution for Marker Calculation

## Overview
録画時のディスプレイ解像度は既にsession.jsonに保存されている（`recording_display_width`, `recording_display_height`）。エクスポート時にこの情報を読み込み、マーカー位置計算に使用する。

## Current Implementation

### 既存の解像度保存
`src-tauri/src/core/session_manager.rs`で既に実装済み：
```rust
let session_info = serde_json::json!({
    "session_id": session_id.0,
    "recording_display_id": recording_result.display_id,
    "recording_display_width": recording_result.display_width,
    "recording_display_height": recording_result.display_height,
});
```

### 現在のマーカー位置計算
`src-tauri/src/core/pptx_generator.rs`:
- 固定のテンプレートサイズ（1280x720）を使用
- 画像サイズは動的に取得
- マーカー位置は画像サイズとスケール比率から計算

## Design Changes

### 1. session.jsonから解像度を読み込む
`PowerPointGenerator::load_clicks()`を拡張：
- 既存のsession.json読み込み処理を利用
- `recording_display_width`と`recording_display_height`を抽出
- Option<(u32, u32)>として返す

### 2. マーカー位置計算に解像度を使用
`PowerPointGenerator::generate()`を修正：
- session.jsonから解像度を取得
- 解像度がある場合はそれを使用、ない場合は画像サイズをフォールバック
- `generate_marker_xml()`に解像度を渡す

### 3. マーカー位置計算ロジック
現在の計算：
```
click_x_emu = click.x * 9525
click_x_emu_scaled = click_x_emu * (scaled_width / image_width_emu)
```

変更後：
```
click_x_emu = click.x * 9525
click_x_emu_scaled = click_x_emu * (scaled_width / recording_width_emu)
```

## Implementation Plan

### ファイル変更
- `src-tauri/src/core/pptx_generator.rs`のみ変更

### 変更内容
1. `load_clicks()`の戻り値を`(Vec<ClickEvent>, Option<(u32, u32)>)`に変更
2. session.jsonから`recording_display_width`と`recording_display_height`を読み込み
3. `generate()`で解像度を取得し、マーカー計算に使用
4. `generate_marker_xml()`のシグネチャを更新

---
**Created**: 2025-11-14
