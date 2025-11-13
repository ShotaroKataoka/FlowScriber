# Requirements: Click Marker for PowerPoint Export
**Related SPECs**: 20251113-0704_click-marker-powerpoint-export

## Background & Context

### User Problems
FlowScriberはクリックタイミングでスクリーンショットを取得するが、PowerPoint出力時にクリック位置が視覚的に示されていない。手順書として使用する際、「どこをクリックしたか」が不明確で、ユーザーが迷う可能性がある。

### User Flow
```
1. 録画（クリック位置を記録）
2. Frame選択・編集（TimelineCanvas）
3. Export前にClick Marker設定 ← 今回の対象
4. Export実行（マーカー付きPowerPoint生成）
```

### Related Issues
- クリック位置が分からず、手順書として不完全
- 既存のclicks.jsonにクリック座標データは存在（活用されていない）

## Objectives

### Primary Goal
PowerPoint出力時にクリック位置を視覚的に示すマーカー（楕円 or 矩形）を自動挿入し、手順書の分かりやすさを劇的に向上させる

### Success Criteria
1. Export前にマーカー設定を簡単に変更できる
2. PowerPoint上でクリック位置が明確に視覚化される
3. 世界最高クラスのUI/UX（Linear, Figma, Arc並み）
4. 設定は保存され、次回Export時も維持される

## Scope

### In Scope

#### 1. UI追加（TimelineCanvas）
**設定ボタン（Export直前、1行）**:
- Click Markers設定ボタン
- 現在の設定をプレビュー表示（形・色）
- クリックでPopover展開

**設定Popover**:
- ON/OFF切り替え
- Shape選択（Circle / Rectangle）
- Color選択（Red, Blue, Green, Orange）
- Line Width調整（1-5pt）
- Size調整（50-150px）

#### 2. データ構造（edits.json）
```typescript
interface SessionEdits {
  frames: FrameEdit[];
  marker_settings?: {
    enabled: boolean;
    shape: 'circle' | 'rectangle';
    color: string; // Hex color
    line_width: number; // 1-5
    size: number; // 50-150
  };
}
```

#### 3. PowerPoint生成（Rust）
- clicks.jsonからクリック座標を取得
- edits.jsonからマーカー設定を取得
- 各スライドにマーカー図形を挿入（塗りつぶしなし、線のみ）

### Out of Scope
- Video Preview上でのマーカープレビュー（Phase 2）
- フレーム毎の個別マーカー設定（Phase 2）
- マーカーの手動配置・移動（Phase 2）
- アニメーション効果（Phase 2）

## Detailed Requirements

### R1: UI - Settings Button

#### R1.1 配置
- 位置: Frame List Card内、Export直前
- サイズ: 1行（高さ約40px）

#### R1.2 デザイン
```tsx
<button className="
  w-full flex items-center justify-between
  px-3 py-2 rounded-lg
  bg-white/5 hover:bg-white/10
  border border-white/20 hover:border-white/30
  transition-all duration-150
  hover:scale-[1.02]
">
  <span className="text-xs text-text-tertiary">Click Markers</span>
  
  {/* Current Settings Preview */}
  <div className="flex items-center gap-2">
    {enabled ? (
      <>
        <div className="w-4 h-4 border-2" style={{ borderColor, borderRadius }} />
        <span className="text-xs text-text-secondary">{shape}</span>
      </>
    ) : (
      <span className="text-xs text-text-tertiary">OFF</span>
    )}
    <ChevronRight className="w-3.5 h-3.5 rotate-90-if-open" />
  </div>
</button>
```

#### R1.3 インタラクション
- クリックでPopover展開/閉じる
- Chevronアイコンが回転（150ms）
- hover時に`scale-[1.02]`

### R2: UI - Settings Popover

#### R2.1 配置
- 位置: 設定ボタンの上部（`bottom-full mb-2`）
- サイズ: `w-72`（288px）
- z-index: 50

#### R2.2 デザイン
```tsx
<div className="
  absolute right-0 bottom-full mb-2 z-50
  w-72 p-5 rounded-xl
  bg-bg-secondary/95 backdrop-blur-xl
  border border-white/20
  shadow-[0_8px_32px_rgba(0,0,0,0.4)]
  animate-fade-in
  origin-bottom-right
">
```

#### R2.3 コンテンツ
**Header**:
- タイトル: "Click Markers"
- 閉じるボタン（X）

**ON/OFF Toggle**:
- 2つのボタン（ON / OFF）
- ON選択時: `bg-accent text-gray-900 shadow-[0_0_12px_rgba(255,153,0,0.3)]`
- OFF選択時: `bg-white/20 text-white border border-white/30`

**Shape Selection（enabled時のみ）**:
- 2つのボタン（Circle / Rectangle）
- 視覚的プレビュー（円 / 四角）
- 選択時: `bg-white/20 border-2 border-white/40`
- hover時: `scale-105`

**Color Selection（enabled時のみ）**:
- 4色（Red: #FF3B30, Blue: #007AFF, Green: #34C759, Orange: #FF9500）
- 選択時: `ring-2 ring-white scale-105` + Checkアイコン
- hover時: `scale-110`

**Line Width Slider（enabled時のみ）**:
- Range: 1-5pt
- デフォルト: 3pt
- ラベル: "Line Width: {value}pt"

**Size Slider（enabled時のみ）**:
- Range: 50-150px（step: 10）
- デフォルト: 80px
- ラベル: "Size: {value}px"

#### R2.4 インタラクション
- Backdrop（背景）クリックで閉じる
- 設定変更は即座に反映（リアルタイム）
- OFF時は設定項目を非表示（Progressive Disclosure）
- 各要素にMicro-interactions（scale, fade-in等）

### R3: データ保存（edits.json）

#### R3.1 デフォルト値
```typescript
{
  enabled: true,
  shape: 'circle',
  color: '#FF3B30', // iOS Red
  line_width: 3,
  size: 80
}
```

#### R3.2 保存タイミング
- 設定変更時に即座に保存
- useEdits hookを使用

#### R3.3 読み込み
- TimelineCanvas初期化時にedits.jsonから読み込み
- 設定が存在しない場合はデフォルト値を使用

### R4: PowerPoint生成（Rust）

#### R4.1 データ取得
```rust
// 1. clicks.jsonからクリック座標を取得
let clicks = load_clicks(&session_id)?;

// 2. edits.jsonからマーカー設定を取得
let edits = load_edits(&session_id)?;
let marker_settings = edits.marker_settings.unwrap_or_default();

// 3. 各フレームに対応するクリックを特定
for frame in frames {
    let click = find_closest_click(&clicks, frame.timestamp)?;
    // マーカー描画
}
```

#### R4.2 マーカー描画（PowerPoint XML）
```xml
<p:sp>
  <p:nvSpPr>
    <p:cNvPr id="{id}" name="Click Marker {n}"/>
    <p:cNvSpPr/>
    <p:nvPr/>
  </p:nvSpPr>
  <p:spPr>
    <a:xfrm>
      <a:off x="{click.x - size/2}" y="{click.y - size/2}"/>
      <a:ext cx="{size}" cy="{size}"/>
    </a:xfrm>
    <a:prstGeom prst="{shape}">  <!-- "ellipse" or "rect" -->
      <a:avLst/>
    </a:prstGeom>
    <a:noFill/>  <!-- 塗りつぶしなし -->
    <a:ln w="{line_width * 12700}">  <!-- EMU変換 -->
      <a:solidFill>
        <a:srgbClr val="{color}"/>  <!-- Hex color (without #) -->
      </a:solidFill>
    </a:ln>
  </p:spPr>
  <p:txBody>
    <a:bodyPr/>
    <a:lstStyle/>
    <a:p/>
  </p:txBody>
</p:sp>
```

#### R4.3 座標変換
```rust
// ピクセル座標 → EMU座標
// 1 pixel = 9525 EMU (at 96 DPI)
let marker_x_emu = (click.x as i64 - marker_size / 2) * 9525;
let marker_y_emu = (click.y as i64 - marker_size / 2) * 9525;
let marker_size_emu = marker_size * 9525;

// 線幅: pt → EMU
// 1 pt = 12700 EMU
let line_width_emu = marker_settings.line_width * 12700;
```

#### R4.4 enabled=false時
- マーカー描画をスキップ
- 通常のPowerPoint生成のみ

## Acceptance Criteria

### AC1: UI
- [ ] Export直前に設定ボタンが表示される
- [ ] ボタンに現在の設定がプレビュー表示される
- [ ] クリックでPopoverが展開/閉じる
- [ ] Popoverは世界最高クラスのデザイン（Glassmorphism, Micro-interactions）

### AC2: 設定
- [ ] ON/OFF切り替えが可能
- [ ] Shape（Circle / Rectangle）選択が可能
- [ ] Color（4色）選択が可能
- [ ] Line Width（1-5pt）調整が可能
- [ ] Size（50-150px）調整が可能
- [ ] 設定はedits.jsonに保存される

### AC3: PowerPoint生成
- [ ] enabled=true時、各スライドにマーカーが描画される
- [ ] マーカーはクリック位置を中心に配置される
- [ ] マーカーは塗りつぶしなし、線のみ
- [ ] Shape, Color, Line Width, Sizeが正しく反映される
- [ ] enabled=false時、マーカーは描画されない

### AC4: UX
- [ ] 設定変更は即座に保存される
- [ ] 次回Export時も設定が維持される
- [ ] Micro-interactionsが滑らか（150ms以下）
- [ ] Progressive Disclosure（OFF時は設定非表示）

---
**Created**: 2025-11-13
