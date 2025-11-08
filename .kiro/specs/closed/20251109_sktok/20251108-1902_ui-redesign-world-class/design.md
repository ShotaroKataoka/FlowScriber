# Design: 世界トップクラスのUI再設計

**Related SPECs**: 20251108-1902_ui-redesign-world-class

## Design Philosophy

**"Delightful Efficiency"** - 効率性と喜びの両立

- **Beautiful by default**: デフォルトで美しい
- **Fast by design**: 設計段階から高速
- **Intuitive interactions**: 直感的なインタラクション
- **Surprising details**: 驚きのディテール

---

## Visual Design System

### Color Palette

```css
@theme {
  /* Background - Mesh Gradient */
  --color-bg-base: #0a0e14;
  --color-bg-gradient-1: #1a1f2e;
  --color-bg-gradient-2: #2a1f3e;
  
  /* Glass Effects */
  --color-glass-light: rgba(255, 255, 255, 0.08);
  --color-glass-border: rgba(255, 255, 255, 0.12);
  
  /* Accent - AWS Orange */
  --color-accent: #ff9900;
  --color-accent-hover: #ffac31;
  --color-accent-glow: rgba(255, 153, 0, 0.4);
  
  /* Status Colors */
  --color-success: #00d9a3;
  --color-error: #ff5757;
  --color-info: #4a9eff;
  --color-recording: #ff3b30;
  
  /* Text */
  --color-text-primary: #ffffff;
  --color-text-secondary: #b4bcc8;
  --color-text-tertiary: #6b7280;
}
```

### Typography Scale

```css
/* Headings */
h1: 48px / 1.2 / 700
h2: 36px / 1.3 / 600
h3: 24px / 1.4 / 600
h4: 20px / 1.5 / 500

/* Body */
base: 16px / 1.6 / 400
small: 14px / 1.5 / 400
xs: 12px / 1.4 / 400
```

### Spacing System

```
4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96
```

### Border Radius

```
xs: 6px
sm: 8px
md: 12px
lg: 16px
xl: 20px
2xl: 24px
full: 9999px
```

### Shadows & Elevation

```css
/* Elevation Levels */
shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.1)
shadow-md: 0 4px 16px rgba(0, 0, 0, 0.15)
shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.2)
shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.25)

/* Glow Effects */
glow-accent: 0 0 20px rgba(255, 153, 0, 0.3)
glow-success: 0 0 20px rgba(0, 217, 163, 0.3)
```

---

## Component Design

### Background

```tsx
<div className="
  fixed inset-0 -z-10
  bg-gradient-to-br from-bg-base via-bg-gradient-1 to-bg-gradient-2
">
  {/* Optional: Animated mesh gradient */}
  <div className="absolute inset-0 opacity-30">
    <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
    <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-info/20 rounded-full blur-3xl" />
  </div>
</div>
```

### Glass Card

```tsx
<div className="
  bg-white/8 
  backdrop-blur-xl 
  border border-white/12
  rounded-xl
  shadow-lg
  transition-all duration-300
  hover:bg-white/10
  hover:shadow-xl
  hover:-translate-y-1
">
  {children}
</div>
```

### Button

```tsx
// Primary
<button className="
  relative overflow-hidden
  bg-accent hover:bg-accent-hover
  text-white font-medium
  px-6 py-3 rounded-lg
  shadow-md hover:shadow-lg
  hover:shadow-accent/50
  transition-all duration-300
  hover:-translate-y-0.5
  active:translate-y-0
  active:scale-98
">
  <span className="relative z-10">{children}</span>
  {/* Shine effect */}
  <div className="absolute inset-0 -translate-x-full hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
</button>

// Glass
<button className="
  bg-white/5 hover:bg-white/10
  border border-white/10 hover:border-white/20
  text-text-primary
  px-6 py-3 rounded-lg
  backdrop-blur-xl
  transition-all duration-300
  hover:-translate-y-0.5
  active:translate-y-0
">
  {children}
</button>
```

### Input

```tsx
<input className="
  w-full px-4 py-3
  bg-white/5 
  border border-white/10
  rounded-lg
  text-text-primary
  placeholder:text-text-tertiary
  backdrop-blur-xl
  transition-all duration-300
  focus:bg-white/8
  focus:border-accent/50
  focus:ring-2 focus:ring-accent/20
  focus:outline-none
" />
```

### Modal

```tsx
<div className="
  fixed inset-0 z-50
  flex items-center justify-center
  bg-black/60 backdrop-blur-md
  animate-fade-in
">
  <div className="
    bg-white/8 backdrop-blur-xl
    border border-white/12
    rounded-2xl p-8
    shadow-2xl
    max-w-2xl w-full
    animate-scale-in
  ">
    {children}
  </div>
</div>
```

---

## Animation System

### Keyframes

```css
@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scale-in {
  from { 
    opacity: 0;
    transform: scale(0.95);
  }
  to { 
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 20px rgba(255, 153, 0, 0.3); }
  50% { box-shadow: 0 0 40px rgba(255, 153, 0, 0.6); }
}
```

### Transition Timing

```css
/* Default */
transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1);

/* Fast */
transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1);

/* Slow */
transition: all 500ms cubic-bezier(0.4, 0, 0.2, 1);

/* Bounce */
transition: all 400ms cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

---

## Page Designs

### Projects Page

**Layout**:
```
┌─────────────────────────────────────┐
│  Projects              [+ 新規]     │
├─────────────────────────────────────┤
│  ┌─────┐  ┌─────┐  ┌─────┐         │
│  │ 📹  │  │ 📹  │  │ 📹  │         │
│  │Card │  │Card │  │Card │         │
│  └─────┘  └─────┘  └─────┘         │
└─────────────────────────────────────┘
```

**Enhancements**:
- Grid with gap-6
- Cards with hover lift effect
- Thumbnail with gradient overlay
- Smooth fade-in on load
- Empty state with illustration

### Record Page

**Layout**:
```
┌─────────────────────────────────────┐
│                                     │
│         ● 録画中                     │
│                                     │
│         00:42                       │
│                                     │
│         クリック: 12                 │
│                                     │
│         [■ 停止]                    │
│                                     │
└─────────────────────────────────────┘
```

**Enhancements**:
- Pulsing red dot animation
- Large, bold timer
- Glow effect on recording indicator
- Smooth number transitions
- Keyboard shortcut hint (Space to stop)

### Select Page

**Layout**:
```
┌──────────────────┬──────────────┐
│                  │              │
│   Video Player   │  Frames List │
│                  │  ┌────────┐  │
│                  │  │ Frame  │  │
│                  │  └────────┘  │
│  [+ 追加]        │  ┌────────┐  │
│                  │  │ Frame  │  │
└──────────────────┴──────────────┘
```

**Enhancements**:
- Video player with custom controls
- Frame thumbnails with hover preview
- Smooth scroll in frame list
- Drag to reorder (future)
- Keyboard navigation (arrow keys)

### Export Page

**Layout**:
```
┌─────────────────────────────────────┐
│  選択されたスクショ (8枚)            │
├─────────────────────────────────────┤
│  ┌───┐ ┌───┐ ┌───┐ ┌───┐          │
│  │ 1 │ │ 2 │ │ 3 │ │ 4 │          │
│  └───┘ └───┘ └───┘ └───┘          │
├─────────────────────────────────────┤
│  Options                            │
│  ☑ 楕円を挿入                       │
│  📁 保存先: /path/to/output.pptx   │
├─────────────────────────────────────┤
│  [PowerPointをエクスポート]          │
│  ████████░░ 80%                     │
└─────────────────────────────────────┘
```

**Enhancements**:
- Grid with hover zoom
- Progress bar with gradient
- Success animation on complete
- Preview modal with smooth transition

---

## Icon System

### Lucide React Icons

```bash
npm install lucide-react
```

**Usage**:
```tsx
import { Play, Square, Download, Plus, Check } from 'lucide-react';

<Play className="w-5 h-5" strokeWidth={2} />
```

**Icon Sizes**:
- Small: 16px (w-4 h-4)
- Medium: 20px (w-5 h-5)
- Large: 24px (w-6 h-6)
- XLarge: 32px (w-8 h-8)

---

## Microinteractions

### Hover States
- **Cards**: Lift + shadow increase
- **Buttons**: Lift + glow
- **Inputs**: Border glow
- **Icons**: Rotate or scale

### Click Feedback
- **Buttons**: Scale down (0.98)
- **Cards**: Quick scale pulse
- **Checkboxes**: Checkmark animation

### Loading States
- **Spinner**: Rotating gradient ring
- **Progress**: Animated gradient bar
- **Skeleton**: Shimmer effect

---

## Accessibility

### Focus States
```css
focus:outline-none
focus:ring-2 focus:ring-accent/50
focus:ring-offset-2 focus:ring-offset-bg-base
```

### Keyboard Navigation
- Tab: Navigate through interactive elements
- Enter/Space: Activate buttons
- Escape: Close modals
- Arrow keys: Navigate lists

### Screen Reader
- Proper ARIA labels
- Semantic HTML
- Alt text for images

---

## Performance

### Optimization
- Use `will-change` sparingly
- Prefer `transform` and `opacity` for animations
- Lazy load images
- Debounce scroll/resize handlers

### Target
- 60fps for all animations
- < 100ms interaction response
- < 3s initial load

---

## Implementation Priority

### Phase 1: Foundation (High Priority)
1. Background gradient
2. Glass card component
3. Button redesign
4. Typography system

### Phase 2: Interactions (Medium Priority)
5. Hover effects
6. Click animations
7. Page transitions
8. Loading states

### Phase 3: Polish (Low Priority)
9. Icon integration
10. Empty states
11. Success animations
12. Keyboard shortcuts

---
**Created**: 2025-11-08
