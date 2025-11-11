# Requirements: World-Class Onboarding Redesign

## Background & Context

### Current State
- Basic onboarding with celebration UI
- Functional but not world-class
- Missing visual hierarchy, animations, personality

### Goal
**"Magical First 3 Minutes"**

Users should:
1. **Be Surprised** - Never seen an app like this
2. **Understand** - Know what it does instantly
3. **Get Excited** - Want to use it immediately
4. **Be Moved** - Celebration UI touches their heart

### Reference Standards
- **Stripe**: Personalization, progress visualization, large illustrations
- **Linear**: Sequential animations, bold typography, generous whitespace
- **Notion**: Story-driven, GIF visuals, personalization, skippable

## Objectives

Complete redesign of all onboarding steps with:
1. **Typography Hierarchy**: Bold gradients, transparency, size contrast
2. **Animations**: Sequential display, hover effects, smooth transitions
3. **Visuals**: Gradient icons, 3D buttons, generous whitespace
4. **Microcopy**: Friendly, specific, positive language
5. **Interactions**: Skip option, progress visualization, instant feedback

## Scope

### In Scope

#### Step 0: Welcome
- Bold gradient title
- Transparent subtitle
- 3 visual cards with sequential animation
- Progress dots
- 3D button

#### Steps 1-3: Permissions
- Progress bar with dots
- Large visual (screenshot/illustration)
- Gradient title
- Friendly explanation
- Hover-floating button
- "I'll do this later" skip link

#### Step 4: Completion
- Progress completion
- Large animated checkmark
- Bold title with excitement
- Encouraging subtitle
- 3D button with grand finale

#### Global
- Progress indicator (dots)
- Typography hierarchy
- Gradient system
- Animation system
- Hover effects

### Out of Scope
- User account/personalization (future)
- Analytics tracking (future)
- A/B testing (future)

## Detailed Requirements

### Typography Hierarchy
- **Title**: 48px, gradient, font-weight: 700
- **Subtitle**: 20px, opacity: 0.7, font-weight: 400
- **Body**: 16px, opacity: 0.6, font-weight: 300
- **Button**: 18px, font-weight: 600

### Color System
- **Primary Gradient**: #667eea → #764ba2
- **Accent Gradient**: #FF9900 → #FFD700
- **Success**: #10b981
- **Text**: #1a1a1a (with opacity variations)

### Animation Timing
- **Sequential Display**: 0.1s interval between cards
- **Hover Effect**: 0.2s ease-out
- **Progress Transition**: 0.3s ease-in-out
- **Celebration Delay**: 300ms (permissions), 500ms (completion)

### Interactions
- **Skip Link**: "I'll do this later" on permission steps
- **Progress Dots**: Visual feedback of current step
- **Hover Effects**: All buttons and cards float on hover
- **3D Buttons**: Shadow and transform on hover/active

---
**Created**: 2025-11-11
