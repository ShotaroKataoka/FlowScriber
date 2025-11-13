# Requirements: マルチディスプレイ対応クリック検知

**Related SPECs**: 20251113-1120_display-selection

## Background & Context

### User Problems

現在のクリックイベント検知は画面全体の絶対座標のみを記録しており、マルチディスプレイ環境で以下の問題が発生：

1. **座標の不正確さ**: 録画ディスプレイ外でクリックした場合、座標が録画範囲外を指す
2. **不要なフレーム生成**: 録画ディスプレイ外のクリックでもフレーム生成される
3. **PowerPoint図形の位置ずれ**: 絶対座標を使用しているため、ディスプレイ相対位置が不明

### Related Issues

- PowerPointエクスポート時にクリック位置に図形を挿入
- マルチディスプレイ環境での座標計算が不正確
- ディスプレイ外クリックの扱いが未定義

## Objectives

1. **ディスプレイ相対座標の記録**: クリックしたディスプレイ内での座標を記録
2. **ディスプレイ情報の保存**: 録画ディスプレイとクリックディスプレイのIDとサイズを保存
3. **ディスプレイ外クリックの制御**: 録画ディスプレイ外のクリックをフレーム生成するか設定可能に

## Scope

### In Scope

**Phase 1: データ構造の拡張**
- `ClickEvent` にディスプレイ情報追加
- `Session` に録画ディスプレイ情報追加
- clicks.json のスキーマ更新

**Phase 2: クリック検知の改善**
- macOS API でクリック時のディスプレイID取得
- ディスプレイ内相対座標の計算
- 既存のグローバルマウスフックとの統合

**Phase 3: フレーム生成の制御**
- 録画ディスプレイ外クリックのフィルタリング
- 設定による動作切り替え
- 既存のフレーム生成ロジックとの統合

### Out of Scope

- ウィンドウ単位のクリック検知（将来的な拡張）
- クリック以外のマウスイベント（ドラッグ、ホバー等）
- リアルタイムプレビューでのディスプレイ表示

## Detailed Requirements

### R1: ClickEvent データ構造の拡張

**現在**:
```rust
pub struct ClickEvent {
    pub timestamp: u64,
    pub relative_time: f64,
    pub x: f64,
    pub y: f64,
}
```

**変更後**:
```rust
pub struct ClickEvent {
    pub timestamp: u64,
    pub relative_time: f64,
    pub x: f64,                    // クリックしたディスプレイ内のx座標
    pub y: f64,                    // クリックしたディスプレイ内のy座標
    pub display_id: String,        // クリックしたディスプレイID
    pub display_width: u32,        // クリックしたディスプレイ幅
    pub display_height: u32,       // クリックしたディスプレイ高さ
}
```

**理由**: 
- ディスプレイ相対座標を正確に記録
- フレーム生成時に録画ディスプレイとの比較が可能
- PowerPoint図形の位置計算が正確に

### R2: Session データ構造の拡張

**追加フィールド**:
```rust
pub struct Session {
    // 既存フィールド...
    pub recording_display_id: String,      // 録画ディスプレイID
    pub recording_display_width: u32,      // 録画ディスプレイ幅
    pub recording_display_height: u32,     // 録画ディスプレイ高さ
}
```

**理由**:
- 録画時のディスプレイ情報を保存
- フレーム生成時に録画ディスプレイとクリックディスプレイを比較
- 将来的な解像度変更にも対応

### R3: クリック検知時のディスプレイ特定

**実装方法**:
- macOS `NSScreen` API でマウス座標からディスプレイを特定
- ディスプレイ内相対座標を計算
- グローバルマウスフックに統合

**技術的制約**:
- macOS専用実装（Windows/Linuxは将来対応）
- NSScreen API はメインスレッドから呼び出す必要がある可能性

### R4: フレーム生成の制御

**判定ロジック**:
```rust
if click.display_id == session.recording_display_id {
    // 録画ディスプレイ内 → フレーム生成
    generate_frame(click);
} else {
    // 録画ディスプレイ外 → 設定に応じて処理
    if settings.include_external_clicks {
        generate_frame(click);  // フレーム生成
    } else {
        skip_frame(click);      // スキップ
    }
}
```

**設定項目**:
- `include_external_clicks`: boolean（デフォルト: false）
- Settings画面で変更可能

### R5: 後方互換性

**既存データの扱い**:
- 既存の clicks.json（ディスプレイ情報なし）も読み込み可能
- 欠損フィールドはデフォルト値で補完
- マイグレーション不要

**デフォルト値**:
```rust
display_id: "1",
display_width: 1920,
display_height: 1080,
```

---

## Impact Analysis

### 影響を受けるコンポーネント

#### 🔴 High Impact (要修正)

**1. `src-tauri/src/models/click.rs`**
- ClickEvent 構造体の拡張
- シリアライズ/デシリアライズの互換性確認

**2. `src-tauri/src/core/click_detector.rs`**
- ディスプレイID取得ロジック追加
- 座標変換ロジック追加
- macOS API 統合

**3. `src-tauri/src/core/session_manager.rs`**
- Session 構造体の拡張
- 録画開始時にディスプレイ情報を保存

**4. `src-tauri/src/core/video_processor.rs`**
- フレーム生成時のフィルタリング追加
- ディスプレイ外クリックの判定

**5. `src-tauri/src/core/pptx_generator.rs`**
- 座標計算ロジックの更新
- ディスプレイ相対座標を使用

#### 🟡 Medium Impact (確認必要)

**6. `src-tauri/src/models/session.rs`**
- Session 構造体の拡張
- JSON シリアライズの互換性

**7. Frontend: TimelineCanvas**
- clicks.json の読み込み
- 新しいフィールドの表示（オプション）

**8. Settings**
- `include_external_clicks` 設定項目追加

#### 🟢 Low Impact (影響なし)

**9. DisplaySelector**
- 既存機能との統合のみ

**10. RecordingScreen**
- 表示のみ、ロジック変更なし

---

## Technical Considerations

### macOS API 調査

**NSScreen でディスプレイ特定**:
```swift
// マウス座標からディスプレイを特定
let mouseLocation = NSEvent.mouseLocation
let screen = NSScreen.screens.first { screen in
    NSMouseInRect(mouseLocation, screen.frame, false)
}
let displayID = screen?.deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")]
```

**座標変換**:
```swift
// グローバル座標 → ディスプレイ相対座標
let relativeX = mouseLocation.x - screen.frame.origin.x
let relativeY = mouseLocation.y - screen.frame.origin.y
```

### パフォーマンス考慮

- クリック検知は既存のグローバルフック使用（追加オーバーヘッド最小）
- ディスプレイ特定は O(n) だが、ディスプレイ数は通常 1-3 個
- フレーム生成時のフィルタリングは O(1) 判定

---
**Created**: 2025-11-13
