# Tasks: Click Marker for PowerPoint Export
**Related SPECs**: 20251113-0704_click-marker-powerpoint-export

## Implementation Checklist

### Phase 1: Frontend (TypeScript/React)

#### Task 1.1: Types & Interfaces
- [x] `src/features/timeline/types/marker.ts`作成
  - [x] `MarkerSettings` interface定義
  - [x] `MarkerShape` type定義
  - [x] `DEFAULT_MARKER_SETTINGS` 定数定義

#### Task 1.2: State Management
- [x] `src/features/timeline/components/TimelineCanvas.tsx`に状態追加
  - [x] `markersEnabled` state
  - [x] `markerShape` state
  - [x] `markerColor` state
  - [x] `markerLineWidth` state
  - [x] `markerSize` state
  - [x] `showMarkerSettings` state（Popover表示制御）

#### Task 1.3: Settings Button Component
- [x] TimelineCanvas内、Export直前に設定ボタン追加
  - [x] ボタンレイアウト（1行、左右配置）
  - [x] 左側: "Click Markers"ラベル
  - [x] 右側: 現在の設定プレビュー（形・色・名前）
  - [x] Chevronアイコン（回転アニメーション）
  - [x] クリックでPopover展開/閉じる

#### Task 1.4: Settings Popover Component
- [x] Popover構造
  - [x] Backdrop（背景、クリックで閉じる）
  - [x] Popover Content（`w-72 p-5 rounded-xl`）
  - [x] Glassmorphism（`bg-bg-secondary/95 backdrop-blur-xl`）
  - [x] Shadow（`shadow-[0_8px_32px_rgba(0,0,0,0.4)]`）
  - [x] Animation（`animate-fade-in origin-bottom-right`）

- [x] Header
  - [x] タイトル: "Click Markers"
  - [x] 閉じるボタン（X）

- [x] ON/OFF Toggle
  - [x] 2つのボタン（ON / OFF）
  - [x] ON選択時: `bg-accent text-gray-900 shadow-[0_0_12px_rgba(255,153,0,0.3)]`
  - [x] OFF選択時: `bg-white/20 text-white border border-white/30`

- [x] Shape Selection（enabled時のみ表示）
  - [x] 2つのボタン（Circle / Rectangle）
  - [x] 視覚的プレビュー（円 / 四角）
  - [x] 選択時: `bg-white/20 border-2 border-white/40`
  - [x] hover時: `scale-105` + 内部図形`scale-110`

- [x] Color Selection（enabled時のみ表示）
  - [x] 4色ボタン（Red, Blue, Green, Orange）
  - [x] 選択時: `ring-2 ring-white scale-105` + Checkアイコン
  - [x] hover時: `scale-110`

- [x] Line Width Slider（enabled時のみ表示）
  - [x] Range: 1-5pt
  - [x] ラベル: "Line Width: {value}pt"
  - [x] `accent-accent`（オレンジthumb）

- [x] Size Slider（enabled時のみ表示）
  - [x] Range: 50-150px（step: 10）
  - [x] ラベル: "Size: {value}px"
  - [x] `accent-accent`（オレンジthumb）

#### Task 1.5: Data Persistence
- [x] `useEdits` hookを拡張
  - [x] `marker_settings`フィールドをサポート
  - [x] 設定変更時に`saveEdits`を呼び出し
  - [x] debounce（100ms）で保存を最適化

- [x] 初期化時にedits.jsonから読み込み
  - [x] `marker_settings`が存在する場合は使用
  - [x] 存在しない場合は`DEFAULT_MARKER_SETTINGS`を使用

#### Task 1.6: Keyboard Support
- [x] `Escape`キーでPopoverを閉じる
- [x] Sliderは矢印キーで調整可能（デフォルト動作）

### Phase 2: Backend (Rust)

#### Task 2.1: Types & Structs
- [x] `src-tauri/src/models/marker.rs`作成
  - [x] `MarkerSettings` struct定義
  - [x] `MarkerShape` enum定義
  - [x] `Default` trait実装

#### Task 2.2: Data Loading
- [x] `src-tauri/src/core/pptx_generator.rs`に関数追加
  - [x] `load_marker_settings` (edits.jsonから読み込み)
  - [x] 存在しない場合はデフォルト値を返す

#### Task 2.3: Click Data Loading
- [x] `src-tauri/src/core/pptx_generator.rs`に関数追加
  - [x] `load_clicks(session_id: &str) -> Result<Vec<Click>>`
  - [x] clicks.jsonから読み込み

- [x] `find_closest_click(clicks: &[Click], timestamp: f64) -> Option<&Click>`
  - [x] フレームのタイムスタンプに最も近いクリックを検索
  - [x] 許容誤差: ±0.1秒

#### Task 2.4: PowerPoint Generation - Marker Drawing
- [x] `src-tauri/src/core/pptx_generator.rs`を拡張
  - [x] `generate_slides`関数にマーカー描画を追加
  - [x] `marker_settings.enabled == false`時はスキップ

- [x] マーカーXML生成関数
  - [x] `generate_marker_xml(click: &Click, settings: &MarkerSettings, id: u32) -> String`
  - [x] Shape mapping: `circle` → `ellipse`, `rectangle` → `rect`
  - [x] 座標変換: pixel → EMU（1px = 9525 EMU）
  - [x] 線幅変換: pt → EMU（1pt = 12700 EMU）
  - [x] 色変換: Hex（`#FF3B30` → `FF3B30`）

- [x] Slide XMLに挿入
  - [x] `<p:spTree>`内に`<p:sp>`（マーカー図形）を追加
  - [x] 画像の後に配置（z-order）

#### Task 2.5: Coordinate Conversion
- [x] pixel_to_emu: `pixel * 9525`
- [x] pt_to_emu: `pt * 12700`
- [x] hex_color_to_xml: `#`を削除

#### Task 2.6: Error Handling
- [x] clicks.jsonが存在しない場合のエラー処理
- [x] クリックデータが見つからない場合のwarning（マーカーをスキップ）

### Phase 3: Testing

#### Task 3.1: Frontend Testing
- [ ] 設定ボタンのクリックでPopoverが開く
- [ ] Backdropクリックで閉じる
- [ ] Escapeキーで閉じる
- [ ] ON/OFF切り替えが動作
- [ ] Shape選択が動作
- [ ] Color選択が動作
- [ ] Sliderが動作
- [ ] 設定がedits.jsonに保存される
- [ ] 次回起動時に設定が復元される

#### Task 3.2: Backend Testing
- [ ] clicks.jsonからクリックデータを読み込める
- [ ] edits.jsonからマーカー設定を読み込める
- [ ] マーカーXMLが正しく生成される
- [ ] 座標変換が正しい
- [ ] PowerPointにマーカーが描画される
- [ ] enabled=false時はマーカーが描画されない

#### Task 3.3: Integration Testing
- [ ] 録画 → Frame選択 → マーカー設定 → Export
- [ ] PowerPointを開いてマーカーが正しく表示される
- [ ] 複数フレームでマーカーが正しく配置される
- [ ] 異なる設定（Shape, Color, Size）が反映される

### Phase 4: Polish

#### Task 4.1: Animations
- [x] Chevron回転（150ms）
- [x] Button scale（150ms）
- [x] Shape icon scale（150ms）
- [x] Popover fade-in（200ms）
- [x] Check icon fade-in（150ms）

#### Task 4.2: Accessibility
- [ ] すべてのボタンにaria-label
- [ ] Sliderにaria-valuetext
- [ ] Color contrastがWCAG AA基準を満たす

#### Task 4.3: Performance
- [x] 設定変更時のdebounce（100ms）
- [x] Popover表示時のみレンダリング
- [x] `will-change-transform`でGPUアクセラレーション

---
**Created**: 2025-11-13
