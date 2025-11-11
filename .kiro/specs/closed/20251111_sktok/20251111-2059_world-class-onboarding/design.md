# Design: World-Class Onboarding

## Architecture

### Component Structure
```
Onboarding.tsx
├─ ProgressDots (new)
├─ WelcomeStep (redesign)
│  ├─ GradientTitle
│  ├─ FeatureCards (sequential animation)
│  └─ 3DButton
├─ PermissionStep (redesign)
│  ├─ ProgressDots
│  ├─ VisualIllustration
│  ├─ GradientTitle
│  ├─ FriendlyExplanation
│  ├─ HoverButton
│  └─ SkipLink
└─ CompletionStep (redesign)
   ├─ ProgressDots
   ├─ AnimatedCheckmark
   ├─ BoldTitle
   └─ 3DButton
```

## Implementation Details

### 1. Progress Dots Component

```tsx
interface ProgressDotsProps {
  total: number;
  current: number;
}

function ProgressDots({ total, current }: ProgressDotsProps) {
  return (
    <div className="progress-dots">
      {Array.from({ length: total }).map((_, i) => (
        <div 
          key={i}
          className={`dot ${i === current ? 'active' : ''} ${i < current ? 'completed' : ''}`}
        />
      ))}
    </div>
  );
}
```

**CSS**:
```css
.progress-dots {
  display: flex;
  gap: 12px;
  margin-bottom: 3rem;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.dot.active {
  background: linear-gradient(135deg, #667eea, #764ba2);
  transform: scale(1.2);
}

.dot.completed {
  background: #10b981;
}
```

### 2. Gradient Title

```tsx
function GradientTitle({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="gradient-title">
      {children}
    </h1>
  );
}
```

**CSS**:
```css
.gradient-title {
  font-size: 48px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 1rem;
}
```

### 3. Feature Cards with Sequential Animation

```tsx
function FeatureCards() {
  return (
    <div className="feature-cards">
      {features.map((feature, i) => (
        <div 
          key={i}
          className="feature-card"
          style={{ animationDelay: `${i * 0.1}s` }}
        >
          <div className="feature-icon-gradient">
            {feature.icon}
          </div>
          <div className="feature-title">{feature.title}</div>
          <div className="feature-subtitle">{feature.subtitle}</div>
        </div>
      ))}
    </div>
  );
}
```

**CSS**:
```css
.feature-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2rem;
  margin: 3rem 0;
}

.feature-card {
  padding: 2rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease-out;
  animation: fadeInUp 0.5s ease-out forwards;
  opacity: 0;
}

.feature-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.feature-icon-gradient {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: linear-gradient(135deg, #FF9900, #FFD700);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
}
```

### 4. 3D Button

```tsx
function Button3D({ children, onClick }: ButtonProps) {
  return (
    <button className="button-3d" onClick={onClick}>
      {children}
    </button>
  );
}
```

**CSS**:
```css
.button-3d {
  padding: 1.25rem 3rem;
  font-size: 18px;
  font-weight: 600;
  color: white;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s ease-out;
  box-shadow: 
    0 4px 12px rgba(102, 126, 234, 0.3),
    0 2px 4px rgba(0, 0, 0, 0.1);
}

.button-3d:hover {
  transform: translateY(-2px);
  box-shadow: 
    0 8px 20px rgba(102, 126, 234, 0.4),
    0 4px 8px rgba(0, 0, 0, 0.15);
}

.button-3d:active {
  transform: translateY(0);
  box-shadow: 
    0 2px 8px rgba(102, 126, 234, 0.3),
    0 1px 2px rgba(0, 0, 0, 0.1);
}
```

### 5. Skip Link

```tsx
function SkipLink({ onClick }: { onClick: () => void }) {
  return (
    <button className="skip-link" onClick={onClick}>
      I'll do this later
    </button>
  );
}
```

**CSS**:
```css
.skip-link {
  margin-top: 1.5rem;
  padding: 0.5rem 1rem;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.5);
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s ease;
}

.skip-link:hover {
  color: rgba(0, 0, 0, 0.7);
  text-decoration: underline;
}
```

### 6. Permission Visual Illustration

```tsx
function PermissionVisual({ type }: { type: PermissionType }) {
  return (
    <div className="permission-visual">
      <img 
        src={`/illustrations/${type}.svg`} 
        alt={type}
        className="permission-illustration"
      />
    </div>
  );
}
```

**CSS**:
```css
.permission-visual {
  width: 100%;
  max-width: 400px;
  margin: 2rem 0;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.permission-illustration {
  width: 100%;
  height: auto;
  display: block;
}
```

### 7. Animated Checkmark (Completion)

```tsx
function AnimatedCheckmark() {
  return (
    <div className="animated-checkmark">
      <svg viewBox="0 0 100 100" className="checkmark-svg">
        <circle 
          cx="50" 
          cy="50" 
          r="45" 
          fill="url(#successGradient)"
          className="checkmark-circle"
        />
        <path 
          d="M30 50 L45 65 L70 35" 
          stroke="white"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="checkmark-path"
        />
        <defs>
          <linearGradient id="successGradient">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
```

**CSS**:
```css
.animated-checkmark {
  width: 120px;
  height: 120px;
  margin: 2rem 0;
}

.checkmark-circle {
  animation: scaleIn 0.5s ease-out;
}

.checkmark-path {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: drawCheck 0.5s ease-out 0.3s forwards;
}

@keyframes scaleIn {
  from {
    transform: scale(0);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes drawCheck {
  to {
    stroke-dashoffset: 0;
  }
}
```

## Responsive Design

### Mobile (< 768px)
- Title: 36px
- Feature cards: 1 column
- Padding: 2rem
- Button: Full width

### Tablet (768px - 1024px)
- Title: 42px
- Feature cards: 2 columns
- Padding: 3rem

### Desktop (> 1024px)
- Title: 48px
- Feature cards: 3 columns
- Padding: 4rem

---
**Created**: 2025-11-11
