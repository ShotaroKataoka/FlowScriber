# Requirements: Onboarding Dark Redesign

## Background & Context

### Problem
Current onboarding doesn't match FlowScriber's design philosophy:
- **Too bright**: White background + colorful gradients
- **Tone mismatch**: Other screens are dark, onboarding is bright
- **Too flashy**: Overuse of gradients

### FlowScriber Design Philosophy
From existing screens (EmptyState, Timeline, etc.):
- **Dark mode**: `#0a0e14` background
- **Simple white buttons**: `bg-white hover:bg-white/90`
- **Subtle animations**: `hover:-translate-y-1`
- **Accent color**: `#ff9900` (orange)
- **Minimal**: Less decoration, function-focused
- **Professional**: Clean, sophisticated

## Objectives

Redesign onboarding to match FlowScriber's design philosophy while keeping world-class elements:
- Dark background
- Simple white buttons
- Subtle animations
- Progress dots
- Skip functionality
- Celebration UI (keep)

## Scope

### In Scope
- Dark background (`#0a0e14`)
- White text with proper hierarchy
- Simple white buttons (no 3D gradients)
- Subtle hover effects
- Keep progress dots (simplified)
- Keep skip functionality
- Keep celebration UI
- Keep sequential animations (subtle)

### Out of Scope
- Colorful gradients
- 3D button effects
- Bright colors
- Heavy decorations

## Detailed Requirements

### Color Palette
- **Background**: `#0a0e14` (dark)
- **Text Primary**: `#ffffff`
- **Text Secondary**: `#b4bcc8`
- **Text Tertiary**: `#6b7280`
- **Accent**: `#ff9900`
- **Button**: `white` with `text-gray-900`

### Typography
- **Title**: 48px, white, font-weight: 700
- **Subtitle**: 20px, `#b4bcc8`, font-weight: 400
- **Body**: 16px, `#6b7280`, font-weight: 400

### Buttons
- Simple white button: `bg-white hover:bg-white/90`
- Subtle hover: `hover:-translate-y-1`
- No gradients, no 3D effects

### Animations
- Subtle fade-in
- Subtle hover effects
- Keep sequential card display (0.1s delay)
- Keep celebration UI

---
**Created**: 2025-11-11
