# Design: Click Marker for PowerPoint Export
**Related SPECs**: 20251113-0704_click-marker-powerpoint-export

## Design Philosophy

### Core Principles
1. **Popover Pattern**: 設定は軽量なPopoverで（Modal不要）
2. **Progressive Disclosure**: OFF時は詳細設定を非表示
3. **Immediate Feedback**: 設定変更は即座に保存
4. **World-Class Quality**: Linear, Figma, Arc並みのUI/UX

### Design Language
- **Glassmorphism**: 白/グレーの半透明背景
- **Intentional Color**: オレンジはONボタンのみ
- **Fast Micro-interactions**: 150ms以下の高速アニメーション
- **Visual Preview**: 現在の設定を視覚的に表示

## Component Design

### 1. Settings Button

#### Visual Design
```tsx
<div className="mb-3 px-1">
  <button
    onClick={() => setShowMarkerSettings(!showMarkerSettings)}
    className="
      group relative w-full
      flex items-center justify-between
      px-3 py-2 rounded-lg
      bg-white/5 hover:bg-white/10
      border border-white/20 hover:border-white/30
      transition-all duration-150
      hover:scale-[1.02]
    "
  >
    {/* Left: Label */}
    <span className="text-xs text-text-tertiary">
      Click Markers
    </span>
    
    {/* Right: Current Settings Preview */}
    <div className="flex items-center gap-2">
      {markersEnabled ? (
        <>
          {/* Visual Preview */}
          <div 
            className="w-4 h-4 border-2 transition-all duration-150"
            style={{ 
              borderColor: markerColor,
              borderRadius: markerShape === 'circle' ? '50%' : '20%',
            }}
          />
          {/* Shape Name */}
          <span className="text-xs text-text-secondary font-medium">
            {markerShape === 'circle' ? 'Circle' : 'Rectangle'}
          </span>
        </>
      ) : (
        <span className="text-xs text-text-tertiary">OFF</span>
      )}
      
      {/* Chevron Icon */}
      <ChevronRight 
        className={`
          w-3.5 h-3.5 text-text-tertiary
          transition-transform duration-150
          ${showMarkerSettings ? 'rotate-90' : ''}
        `}
      />
    </div>
  </button>
</div>
```

#### Design Rationale
- **超コンパクト**: 1行のみ（高さ約40px）
- **視覚的プレビュー**: 形・色が一目で分かる
- **Micro-interaction**: Chevronが回転（可愛い）
- **Glassmorphism**: 白/グレーの半透明背景

#### States
- **Idle**: `bg-white/5 border-white/20`
- **Hover**: `bg-white/10 border-white/30 scale-[1.02]`
- **Open**: Chevron回転90度

### 2. Settings Popover

#### Visual Design
```tsx
{showMarkerSettings && (
  <>
    {/* Backdrop */}
    <div 
      className="fixed inset-0 z-40"
      onClick={() => setShowMarkerSettings(false)}
    />
    
    {/* Popover Content */}
    <div className="
      absolute right-0 bottom-full mb-2 z-50
      w-72 p-5 rounded-xl
      bg-bg-secondary/95 backdrop-blur-xl
      border border-white/20
      shadow-[0_8px_32px_rgba(0,0,0,0.4)]
      animate-fade-in
      origin-bottom-right
    ">
      {/* Content */}
    </div>
  </>
)}
```

#### Design Rationale
- **Glassmorphism**: `bg-bg-secondary/95 backdrop-blur-xl`
- **Positioning**: 設定ボタンの上部（`bottom-full`）
- **Animation**: `animate-fade-in origin-bottom-right`
- **Backdrop**: クリックで閉じる（UX標準）

### 3. ON/OFF Toggle

#### Visual Design
```tsx
<div className="mb-4">
  <label className="text-xs text-text-tertiary mb-2 block">
    Enable
  </label>
  <div className="flex gap-2">
    <button
      onClick={() => setMarkersEnabled(true)}
      className={`
        flex-1 py-2 rounded-lg text-xs font-medium
        transition-all duration-150
        ${markersEnabled 
          ? 'bg-accent text-gray-900 shadow-[0_0_12px_rgba(255,153,0,0.3)]' 
          : 'bg-white/5 text-text-tertiary hover:bg-white/10'
        }
      `}
    >
      ON
    </button>
    <button
      onClick={() => setMarkersEnabled(false)}
      className={`
        flex-1 py-2 rounded-lg text-xs font-medium
        transition-all duration-150
        ${!markersEnabled 
          ? 'bg-white/20 text-white border border-white/30' 
          : 'bg-white/5 text-text-tertiary hover:bg-white/10'
        }
      `}
    >
      OFF
    </button>
  </div>
</div>
```

#### Design Rationale
- **Intentional Color**: ONボタンのみオレンジ（重要なアクション）
- **Visual Hierarchy**: ON（目立つ）vs OFF（控えめ）
- **Fast Animation**: 150ms

#### States
- **ON Selected**: `bg-accent text-gray-900 shadow-[0_0_12px_rgba(255,153,0,0.3)]`
- **OFF Selected**: `bg-white/20 text-white border-white/30`
- **Unselected**: `bg-white/5 text-text-tertiary`

### 4. Shape Selection

#### Visual Design
```tsx
<div>
  <label className="text-xs text-text-tertiary mb-2 block">
    Shape
  </label>
  <div className="flex gap-2">
    <button
      onClick={() => setMarkerShape('circle')}
      className={`
        group/shape
        flex-1 py-3 rounded-lg
        transition-all duration-150
        hover:scale-105
        ${markerShape === 'circle'
          ? 'bg-white/20 border-2 border-white/40'
          : 'bg-white/5 border border-white/20 hover:bg-white/10'
        }
      `}
    >
      <div className="
        w-8 h-8 mx-auto rounded-full border-2 border-white
        transition-transform duration-150
        group-hover/shape:scale-110
      " />
    </button>
    <button
      onClick={() => setMarkerShape('rectangle')}
      className={`
        group/shape
        flex-1 py-3 rounded-lg
        transition-all duration-150
        hover:scale-105
        ${markerShape === 'rectangle'
          ? 'bg-white/20 border-2 border-white/40'
          : 'bg-white/5 border border-white/20 hover:bg-white/10'
        }
      `}
    >
      <div className="
        w-8 h-8 mx-auto rounded border-2 border-white
        transition-transform duration-150
        group-hover/shape:scale-110
      " />
    </button>
  </div>
</div>
```

#### Design Rationale
- **Visual Preview**: 実際の形を表示（円 / 四角）
- **Micro-interaction**: hover時にscale-110（可愛い）
- **Clear Selection**: 選択時は`border-2 border-white/40`

#### States
- **Selected**: `bg-white/20 border-2 border-white/40`
- **Unselected**: `bg-white/5 border border-white/20`
- **Hover**: `scale-105` + 内部図形が`scale-110`

### 5. Color Selection

#### Visual Design
```tsx
<div>
  <label className="text-xs text-text-tertiary mb-2 block">
    Color
  </label>
  <div className="flex gap-2">
    {[
      { color: '#FF3B30', name: 'Red' },
      { color: '#007AFF', name: 'Blue' },
      { color: '#34C759', name: 'Green' },
      { color: '#FF9500', name: 'Orange' },
    ].map(({ color, name }) => (
      <button
        key={color}
        onClick={() => setMarkerColor(color)}
        className={`
          group/color
          flex-1 h-10 rounded-lg
          transition-all duration-150
          hover:scale-110
          ${markerColor === color
            ? 'ring-2 ring-white ring-offset-2 ring-offset-bg-secondary scale-105'
            : ''
          }
        `}
        style={{ backgroundColor: color }}
        title={name}
      >
        {markerColor === color && (
          <Check className="w-4 h-4 mx-auto text-white" strokeWidth={3} />
        )}
      </button>
    ))}
  </div>
</div>
```

#### Design Rationale
- **Color Psychology**: Red（注意）, Blue（情報）, Green（成功）, Orange（強調）
- **Visual Feedback**: 選択時にCheckアイコン + Ring
- **Micro-interaction**: hover時にscale-110

#### States
- **Selected**: `ring-2 ring-white scale-105` + Checkアイコン
- **Unselected**: 通常表示
- **Hover**: `scale-110`

### 6. Sliders (Line Width & Size)

#### Visual Design
```tsx
<div>
  <label className="text-xs text-text-tertiary mb-2 flex justify-between">
    <span>Line Width</span>
    <span className="text-text-secondary font-medium">{markerLineWidth}pt</span>
  </label>
  <input
    type="range"
    min="1"
    max="5"
    value={markerLineWidth}
    onChange={(e) => setMarkerLineWidth(Number(e.target.value))}
    className="
      w-full h-2 rounded-full
      bg-white/10
      accent-accent
      cursor-pointer
    "
  />
</div>

<div>
  <label className="text-xs text-text-tertiary mb-2 flex justify-between">
    <span>Size</span>
    <span className="text-text-secondary font-medium">{markerSize}px</span>
  </label>
  <input
    type="range"
    min="50"
    max="150"
    step="10"
    value={markerSize}
    onChange={(e) => setMarkerSize(Number(e.target.value))}
    className="
      w-full h-2 rounded-full
      bg-white/10
      accent-accent
      cursor-pointer
    "
  />
</div>
```

#### Design Rationale
- **Real-time Feedback**: 値をラベルに表示
- **Accent Color**: スライダーのthumbはオレンジ
- **Smooth Interaction**: ドラッグで即座に変更

## Animation Specifications

### Micro-interactions

#### 1. Chevron Rotation
```css
transition: transform 150ms ease-out
transform: rotate(90deg) /* when open */
```

#### 2. Button Scale
```css
transition: all 150ms ease-out
transform: scale(1.02) /* hover */
transform: scale(1.05) /* shape/color hover */
transform: scale(1.10) /* color hover */
```

#### 3. Shape Icon Scale
```css
transition: transform 150ms ease-out
transform: scale(1.10) /* hover */
```

#### 4. Popover Fade-in
```css
animation: fade-in 200ms ease-out
transform-origin: bottom-right
```

#### 5. Check Icon Fade-in
```css
animation: fade-in 150ms ease-out
```

### Animation Timing
- **Fast interactions**: 150ms（ボタンhover、scale変化）
- **Popover**: 200ms（fade-in）
- **Easing**: `ease-out`（自然な減速）

## Data Structure

### TypeScript Types
```typescript
interface MarkerSettings {
  enabled: boolean;
  shape: 'circle' | 'rectangle';
  color: string; // Hex color (e.g., "#FF3B30")
  line_width: number; // 1-5
  size: number; // 50-150
}

interface SessionEdits {
  frames: FrameEdit[];
  marker_settings?: MarkerSettings;
}
```

### Default Values
```typescript
const DEFAULT_MARKER_SETTINGS: MarkerSettings = {
  enabled: true,
  shape: 'circle',
  color: '#FF3B30', // iOS Red
  line_width: 3,
  size: 80,
};
```

### edits.json Example
```json
{
  "frames": [...],
  "marker_settings": {
    "enabled": true,
    "shape": "circle",
    "color": "#FF3B30",
    "line_width": 3,
    "size": 80
  }
}
```

## PowerPoint Implementation

### Marker XML Structure
```xml
<p:sp>
  <p:nvSpPr>
    <p:cNvPr id="{id}" name="Click Marker {n}"/>
    <p:cNvSpPr/>
    <p:nvPr/>
  </p:nvSpPr>
  <p:spPr>
    <a:xfrm>
      <a:off x="{x_emu}" y="{y_emu}"/>
      <a:ext cx="{size_emu}" cy="{size_emu}"/>
    </a:xfrm>
    <a:prstGeom prst="{shape}">  <!-- "ellipse" or "rect" -->
      <a:avLst/>
    </a:prstGeom>
    <a:noFill/>  <!-- No fill -->
    <a:ln w="{line_width_emu}">
      <a:solidFill>
        <a:srgbClr val="{color_hex}"/>  <!-- Without # -->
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

### Coordinate Conversion
```rust
// Pixel → EMU (1 pixel = 9525 EMU at 96 DPI)
let marker_x_emu = (click.x as i64 - marker_size / 2) * 9525;
let marker_y_emu = (click.y as i64 - marker_size / 2) * 9525;
let marker_size_emu = marker_size * 9525;

// pt → EMU (1 pt = 12700 EMU)
let line_width_emu = marker_settings.line_width * 12700;

// Hex color (remove #)
let color_hex = marker_settings.color.trim_start_matches('#');
```

### Shape Mapping
```rust
let shape_name = match marker_settings.shape {
    "circle" => "ellipse",
    "rectangle" => "rect",
    _ => "ellipse",
};
```

## Accessibility

### Keyboard Navigation
- Popoverは`Escape`キーで閉じる
- Sliderは矢印キーで調整可能

### Screen Reader
- ラベルは明確に（"Enable", "Shape", "Color"等）
- 現在の値を読み上げ（"Line Width: 3pt"）

### Color Contrast
- すべてのテキストはWCAG AA基準を満たす
- Color選択時のCheckアイコンで視覚的補助

## Performance

### Optimization
- 設定変更時のdebounce（100ms）でedits.json保存を最適化
- Popover表示時のみレンダリング（条件付きレンダリング）
- `will-change-transform`でGPUアクセラレーション

### Bundle Size
- 新規依存なし（既存のlucide-reactのみ）
- 追加コード: 約200行（TypeScript）

---
**Created**: 2025-11-13
