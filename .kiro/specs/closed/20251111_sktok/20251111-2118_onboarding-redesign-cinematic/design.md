# Design: Onboarding画面デザイン刷新（Cinematic Minimalism）

**Related SPEC**: 20251111-2118_onboarding-redesign-cinematic

## Design Philosophy

**"Cinematic Minimalism"**
- Linear/Raycast的な洗練されたミニマリズム
- 映画的な画面遷移とマイクロインタラクション
- 説明ゼロ、体験ファースト（Show, Don't Tell）
- 大胆なタイポグラフィと贅沢な余白
- アプリ全体との統一感を保ちながら、特別感を演出

## Design System

### Colors
```css
/* Background */
--bg-base: #0a0e14;           /* アプリ全体と統一 */

/* Accent */
--accent: #ff9900;            /* オレンジ（唯一のアクセント） */
--accent-hover: #ffac31;

/* Text */
--text-primary: #ffffff;
--text-secondary: #b4bcc8;
--text-tertiary: #6b7280;

/* UI Elements */
--ui-bg: rgba(255, 255, 255, 0.05);  /* 半透明白背景 */
--ui-border: rgba(255, 255, 255, 0.1);
```

### Typography
```css
/* Hero Title */
font-size: 72px;
font-weight: 700;
line-height: 1.1;
letter-spacing: -0.02em;

/* Section Title */
font-size: 48px;
font-weight: 700;
line-height: 1.2;

/* Body Large */
font-size: 18px;
font-weight: 400;
line-height: 1.5;

/* Body */
font-size: 16px;
font-weight: 400;
line-height: 1.6;

/* Caption */
font-size: 14px;
font-weight: 400;
line-height: 1.5;
```

### Spacing
```css
/* Generous spacing for premium feel */
--space-xs: 0.5rem;   /* 8px */
--space-sm: 1rem;     /* 16px */
--space-md: 1.5rem;   /* 24px */
--space-lg: 2rem;     /* 32px */
--space-xl: 3rem;     /* 48px */
--space-2xl: 4rem;    /* 64px */
--space-3xl: 6rem;    /* 96px */
```

### Animations
```css
/* Timing */
--duration-fast: 0.3s;
--duration-normal: 0.6s;
--duration-slow: 1s;

/* Easing */
--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
```

## Component Design

### 1. WelcomeStep (Hero Screen)

**Layout**:
```
┌─────────────────────────────────────────┐
│                                         │
│              ● ○ ○ ○ ○                  │  Progress Dots
│                                         │
│                                         │
│           FlowScriber                   │  72px, Bold
│                                         │
│    Screen recordings → PowerPoint.      │  18px
│           In 3 clicks.                  │
│                                         │
│   ┌──────┐  ┌──────┐  ┌──────┐        │
│   │ 🎥   │  │ ✂️   │  │ 📥   │        │  Feature Cards
│   │Record│  │ Edit │  │Export│        │
│   │1click│  │1click│  │1click│        │
│   └──────┘  └──────┘  └──────┘        │
│                                         │
│         [Let's Go →]                    │  White Button
│                                         │
└─────────────────────────────────────────┘
```

**Specifications**:
- Background: `#0a0e14`
- Progress Dots: 10px, gap 12px, active = orange
- Title: 72px, Bold, white, center
- Subtitle: 18px, `#b4bcc8`, center, 2 lines
- Feature Cards: 3 columns, gap 24px
  - Card: padding 24px, bg `rgba(255,255,255,0.05)`, border-radius 12px
  - Icon: 48px, bg `rgba(255,153,0,0.1)`, color orange
  - Title: 18px, Bold, white
  - Subtitle: 14px, `#6b7280`
- Button: padding 16px 40px, bg white, color black, border-radius 8px

**Animations**:
- Fade in: 0.6s, ease-out-expo
- Cards: stagger 0.1s delay each
- Button: hover translateY(-2px), shadow increase

### 2. PermissionStep (Permission Screens)

**Layout**:
```
┌─────────────────────────────────────────┐
│                                         │
│              ○ ● ○ ○ ○                  │  Progress Dots
│                                         │
│              ┌─────┐                    │
│              │ 🖥️  │                    │  Icon 120px
│              └─────┘                    │
│                                         │
│        Screen Recording                 │  48px, Bold
│                                         │
│   We need this to capture your screen. │  16px
│   Don't worry, you control when we     │
│   record.                               │
│                                         │
│      [🔗 Open Settings]                 │  White Button
│                                         │
│   [I've enabled the permission →]      │  White Button
│                                         │
│       I'll do this later                │  Text Link
│                                         │
└─────────────────────────────────────────┘
```

**Specifications**:
- Background: `#0a0e14`
- Progress Dots: current step = orange
- Icon: 120px circle, bg `rgba(255,255,255,0.05)`, color orange
- Title: 48px, Bold, white, center
- Body: 16px, `#b4bcc8`, center, max-width 500px
- Buttons:
  - Primary: padding 16px 32px, bg white, color black
  - Secondary: same as primary, margin-top 12px
  - Text Link: 14px, `#6b7280`, hover underline
- Gap between elements: 32px

**Animations**:
- Icon: hover translateY(-4px), bg opacity increase
- Buttons: hover translateY(-2px), shadow increase

### 3. CompletionStep (Ready Screen)

**Layout**:
```
┌─────────────────────────────────────────┐
│                                         │
│              ○ ○ ○ ○ ●                  │  Progress Dots
│                                         │
│              ┌─────┐                    │
│              │  ✓  │                    │  Checkmark 100px
│              └─────┘                    │
│                                         │
│           You're Ready!                 │  48px, Bold
│                                         │
│    Let's create your first tutorial.    │  18px
│    It takes less than 2 minutes.        │
│                                         │
│       [Start Creating →]                │  White Button
│                                         │
└─────────────────────────────────────────┘
```

**Specifications**:
- Background: `#0a0e14`
- Progress Dots: all completed, last = orange
- Checkmark:
  - Circle: 100px, bg orange
  - Path: white, stroke-width 6px
  - Animation: draw from 0 to 100% in 0.5s
- Title: 48px, Bold, white, center
- Subtitle: 18px, `#b4bcc8`, center, 2 lines
- Button: padding 16px 40px, bg white, color black

**Animations**:
- Checkmark circle: scaleIn 0.5s
- Checkmark path: drawCheck 0.5s (delay 0.3s)
- Auto-transition to app after 1s

### 4. Progress Dots

**Specifications**:
```tsx
<div className="progress-dots">
  {[0,1,2,3,4].map(i => (
    <div 
      className={`dot ${i === current ? 'active' : ''} ${i < current ? 'completed' : ''}`}
    />
  ))}
</div>
```

**Styles**:
```css
.progress-dots {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-bottom: 48px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.dot.active {
  background: #ff9900;
  transform: scale(1.3);
}

.dot.completed {
  background: rgba(255, 255, 255, 0.5);
}
```

## Animation Specifications

### 1. Fade In (Entry Animation)
```css
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-in {
  animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}
```

### 2. Scale In (Icon Animation)
```css
@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
```

### 3. Draw Check (Checkmark Animation)
```css
@keyframes drawCheck {
  from {
    stroke-dashoffset: 100;
  }
  to {
    stroke-dashoffset: 0;
  }
}

.checkmark-path {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: drawCheck 0.5s ease-out 0.3s forwards;
}
```

### 4. Hover Effects
```css
/* Button Hover */
.button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Card Hover */
.feature-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
}

/* Icon Hover */
.permission-icon:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
}
```

## Responsive Design

### Breakpoints
```css
/* Mobile: < 768px */
@media (max-width: 768px) {
  .onboarding-title { font-size: 48px; }
  .feature-cards { grid-template-columns: 1fr; }
}

/* Tablet: 768px - 1024px */
@media (min-width: 769px) and (max-width: 1024px) {
  .onboarding-title { font-size: 60px; }
  .feature-cards { grid-template-columns: repeat(2, 1fr); }
}

/* Desktop: > 1024px */
@media (min-width: 1025px) {
  .onboarding-title { font-size: 72px; }
  .feature-cards { grid-template-columns: repeat(3, 1fr); }
}
```

## Implementation Notes

### File Structure
```
poc-tauri/src/components/onboarding/
├── Onboarding.tsx          # Main container (remove confetti)
├── Onboarding.css          # Complete rewrite
├── WelcomeStep.tsx         # Redesign
├── PermissionStep.tsx      # Simplify
├── CompletionStep.tsx      # Redesign
└── ProgressDots.tsx        # Keep as is
```

### Key Changes
1. **Onboarding.tsx**:
   - Remove all confetti functions
   - Remove celebration callbacks
   - Simplify step management

2. **Onboarding.css**:
   - Complete rewrite (15KB → 8KB)
   - Remove purple gradients
   - Remove confetti styles
   - Simplify animations

3. **WelcomeStep.tsx**:
   - Increase title size to 72px
   - Simplify feature cards
   - Update button style

4. **PermissionStep.tsx**:
   - Simplify layout
   - Remove celebration callback
   - Update icon size to 120px

5. **CompletionStep.tsx**:
   - Remove celebration callback
   - Simplify checkmark animation
   - Add auto-transition (1s delay)

---
**Created**: 2025-11-11
