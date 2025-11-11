# Requirements: Celebration UI in Onboarding

## Background & Context

### User Experience Goal
Create world-class onboarding experience with magical, delightful celebrations.
Each permission grant should feel rewarding and build excitement.

### Reference
- Linear: Progressive micro-animations
- Stripe: Satisfying completion animations
- Notion: Simple but memorable celebrations

## Objectives

Add 4-stage celebration effects to Onboarding:
1. Screen Recording permission: Light celebration
2. Accessibility permission: Colorful celebration
3. Input Monitoring permission: Strong celebration
4. "Get Started" button: Grand finale celebration

## Scope

### In Scope
- Install canvas-confetti library
- 4 different celebration patterns
- Trigger celebrations on permission grants
- Grand finale on "Get Started"

### Out of Scope
- Sound effects (future)
- Custom confetti shapes (use defaults)

## Detailed Requirements

### 1. Screen Recording Permission ✨
**Timing**: After permission granted
**Effect**: Light, elegant
- 50 particles
- From top, narrow spread
- Accent colors (#FF9900, #FFB84D)

### 2. Accessibility Permission 🎊
**Timing**: After permission granted
**Effect**: Colorful, from sides
- 100 particles each side
- Multi-color (#FF9900, #4CAF50, #2196F3)

### 3. Input Monitoring Permission 🎉
**Timing**: After permission granted
**Effect**: Strong burst from center
- 150 particles
- Wide spread
- Rainbow colors

### 4. "Get Started" Button 🎆
**Timing**: On button click
**Effect**: Grand finale - continuous bursts
- 3 seconds duration
- Continuous particles from both sides
- Multiple colors, high energy

---
**Created**: 2025-11-11
