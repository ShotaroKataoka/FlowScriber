# Design: Microinteractions Enhancement

## Animation Library

### Timing Functions
```css
/* Fast & Snappy */
--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);

/* Smooth & Natural */
--ease-in-out-cubic: cubic-bezier(0.4, 0, 0.2, 1);

/* Bouncy */
--ease-out-back: cubic-bezier(0.34, 1.56, 0.64, 1);
```

### Duration Scale
```css
--duration-instant: 50ms;   /* Press feedback */
--duration-fast: 150ms;     /* Hover states */
--duration-normal: 250ms;   /* Transitions */
--duration-slow: 400ms;     /* Complex animations */
```

## Component Designs

### 1. Button Microinteractions

#### Press Animation
```tsx
<button className="
  active:scale-95 
  transition-transform 
  duration-[50ms]
">
  Click me
</button>
```

#### Success Ripple
```tsx
const [isSuccess, setIsSuccess] = useState(false);

<button 
  className="relative overflow-hidden"
  onClick={async () => {
    await action();
    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 500);
  }}
>
  {isSuccess && (
    <span className="
      absolute inset-0 
      bg-status-success/30 
      animate-[ripple_500ms_ease-out]
    " />
  )}
  Save
</button>

/* CSS */
@keyframes ripple {
  from {
    transform: scale(0);
    opacity: 1;
  }
  to {
    transform: scale(2);
    opacity: 0;
  }
}
```

#### Loading State
```tsx
<button 
  disabled={isLoading}
  className="relative"
>
  <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
    Save
  </span>
  {isLoading && (
    <span className="absolute inset-0 flex items-center justify-center">
      <Loader className="animate-spin" />
    </span>
  )}
</button>
```

### 2. Card Microinteractions

#### Lift on Hover
```tsx
<div className="
  hover:-translate-y-1 
  hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)]
  transition-all 
  duration-200
">
  Card content
</div>
```

#### Tilt Effect
```tsx
const [tilt, setTilt] = useState({ x: 0, y: 0 });

<div
  onMouseMove={(e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      x: (y - 0.5) * 6,  // -3 to 3 degrees
      y: (x - 0.5) * -6
    });
  }}
  onMouseLeave={() => setTilt({ x: 0, y: 0 })}
  style={{
    transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
    transition: 'transform 0.1s ease-out'
  }}
>
  Card content
</div>
```

#### Border Glow
```tsx
<div className="
  relative 
  border-2 
  border-white/10
  hover:border-accent/50
  transition-colors
  duration-300
  before:absolute 
  before:inset-0 
  before:rounded-lg 
  before:opacity-0 
  hover:before:opacity-100
  before:bg-gradient-to-r 
  before:from-accent/20 
  before:to-transparent
  before:animate-pulse
">
  Card content
</div>
```

### 3. Input Microinteractions

#### Focus Ring Animation
```tsx
<input className="
  border-2 
  border-white/10
  focus:border-accent
  focus:ring-4 
  focus:ring-accent/20
  transition-all 
  duration-200
  outline-none
" />
```

#### Label Float
```tsx
const [isFocused, setIsFocused] = useState(false);
const [hasValue, setHasValue] = useState(false);

<div className="relative">
  <label className={`
    absolute 
    left-3 
    transition-all 
    duration-200
    pointer-events-none
    ${isFocused || hasValue 
      ? 'top-0 text-xs text-accent -translate-y-1/2 bg-bg-primary px-1' 
      : 'top-1/2 -translate-y-1/2 text-text-tertiary'
    }
  `}>
    Email
  </label>
  <input
    onFocus={() => setIsFocused(true)}
    onBlur={(e) => {
      setIsFocused(false);
      setHasValue(e.target.value !== '');
    }}
    className="w-full px-3 py-2 border-2 border-white/10"
  />
</div>
```

#### Validation Feedback
```tsx
<div className="relative">
  <input 
    className={`
      ${error ? 'border-status-error animate-shake' : ''}
      ${success ? 'border-status-success' : ''}
    `}
  />
  {success && (
    <Check className="
      absolute 
      right-3 
      top-1/2 
      -translate-y-1/2 
      text-status-success
      animate-[scale-in_200ms_ease-out]
    " />
  )}
</div>

/* CSS */
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

@keyframes scale-in {
  from { transform: translateY(-50%) scale(0); }
  to { transform: translateY(-50%) scale(1); }
}
```

### 4. List Microinteractions

#### Stagger Animation
```tsx
{items.map((item, index) => (
  <div
    key={item.id}
    className="animate-fade-in"
    style={{ animationDelay: `${index * 50}ms` }}
  >
    {item.content}
  </div>
))}

/* CSS */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### 5. Modal Microinteractions

#### Scale In/Out
```tsx
<div className={`
  transition-all 
  duration-200
  ${isOpen 
    ? 'scale-100 opacity-100' 
    : 'scale-90 opacity-0 pointer-events-none'
  }
`}>
  Modal content
</div>
```

#### Backdrop Blur Animation
```tsx
<div className={`
  fixed 
  inset-0 
  transition-all 
  duration-300
  ${isOpen 
    ? 'backdrop-blur-md bg-black/50' 
    : 'backdrop-blur-none bg-black/0 pointer-events-none'
  }
`} />
```

## Accessibility

### Reduced Motion
```tsx
// Respect user preferences
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

<div className={`
  ${prefersReducedMotion 
    ? 'transition-none' 
    : 'transition-all duration-200'
  }
`}>
  Content
</div>
```

### CSS Approach
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Performance

### GPU Acceleration
```css
/* Use transform and opacity for 60fps */
.animated {
  will-change: transform, opacity;
  transform: translateZ(0); /* Force GPU */
}
```

### Avoid Layout Thrashing
```tsx
// ❌ Bad: Causes reflow
element.style.width = '100px';
element.style.height = '100px';

// ✅ Good: Use transform
element.style.transform = 'scale(1.1)';
```

---
**Created**: 2025-11-08
