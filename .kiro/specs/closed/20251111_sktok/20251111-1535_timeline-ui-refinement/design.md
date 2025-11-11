# Design: TimelineCanvas UI Refinement

**Related SPECs**: timeline-ui-refinement

## Design Concept

**"Unified Glass Aesthetic with Magnetic Interactions"**

TimelineHeaderで確立したデザイン言語を、TimelineCanvas全体に展開。

## Component Designs

### 1. Play/Pause Button

**デザインコンセプト**: "Floating Glass Orb"

```tsx
<button
  onClick={togglePlayPause}
  className="
    group
    relative
    w-12 h-12
    bg-white/10 hover:bg-white/15
    backdrop-blur-md
    border border-white/20 hover:border-accent/50
    rounded-full
    flex items-center justify-center
    transition-all duration-[var(--duration-normal)]
    hover:scale-110 active:scale-95
    hover:shadow-[0_0_24px_rgba(255,153,0,0.4)]
    will-change-transform
  "
>
  {isPlaying ? (
    <Pause className="w-5 h-5 text-white transition-transform group-hover:scale-110" />
  ) : (
    <Play className="w-5 h-5 ml-0.5 text-white transition-transform group-hover:scale-110" />
  )}
  
  {/* Glow ring on hover */}
  <div className="
    absolute inset-0 rounded-full
    bg-gradient-to-r from-accent/20 to-accent/0
    opacity-0 group-hover:opacity-100
    transition-opacity duration-[var(--duration-normal)]
    animate-spin-slow
  " />
</button>
```

### 2. Add Frame Button

**デザインコンセプト**: "Magnetic Call-to-Action"

```tsx
<button
  onClick={handleAddFrame}
  className="
    group
    relative
    flex items-center gap-2.5
    px-5 py-2.5
    bg-gradient-to-r from-accent via-accent-hover to-accent
    hover:from-accent-hover hover:via-accent hover:to-accent-hover
    text-white font-medium
    rounded-xl
    border border-accent/20
    shadow-[0_4px_16px_rgba(255,153,0,0.3)]
    hover:shadow-[0_8px_24px_rgba(255,153,0,0.5)]
    transition-all duration-[var(--duration-normal)]
    hover:-translate-y-1
    active:translate-y-0
    will-change-transform
  "
>
  <Plus className="
    w-4 h-4
    transition-transform duration-[var(--duration-normal)]
    group-hover:rotate-90
  " />
  <span className="text-sm">Add Frame</span>
  
  {/* Pulse effect */}
  <div className="
    absolute inset-0 rounded-xl
    bg-accent/30
    animate-pulse
    opacity-0 group-hover:opacity-100
  " />
</button>
```

### 3. Export Button

**デザインコンセプト**: "Hero Action with State Celebration"

```tsx
<button
  onClick={handleExport}
  disabled={exportState === 'exporting' || frames.length === 0}
  className={`
    group
    relative
    w-full
    px-6 py-4
    rounded-xl
    font-semibold text-base
    transition-all duration-[var(--duration-normal)]
    will-change-transform
    overflow-hidden
    ${exportState === 'idle' 
      ? 'bg-gradient-to-r from-accent via-accent-hover to-accent hover:from-accent-hover hover:via-accent hover:to-accent-hover text-white shadow-[0_8px_32px_rgba(255,153,0,0.4)] hover:shadow-[0_12px_40px_rgba(255,153,0,0.6)] hover:-translate-y-1 active:translate-y-0'
      : exportState === 'exporting'
      ? 'bg-accent/50 text-white cursor-wait'
      : exportState === 'success'
      ? 'bg-gradient-to-r from-status-success to-status-success/80 text-white shadow-[0_8px_32px_rgba(0,217,163,0.5)]'
      : 'bg-status-error/80 text-white'
    }
    disabled:opacity-50 disabled:cursor-not-allowed
  `}
>
  {/* Background shimmer effect */}
  <div className={`
    absolute inset-0
    bg-gradient-to-r from-transparent via-white/20 to-transparent
    translate-x-[-100%]
    ${exportState === 'idle' ? 'group-hover:translate-x-[100%]' : ''}
    transition-transform duration-1000
  `} />
  
  {/* Content */}
  <div className="relative flex items-center justify-center gap-3">
    {exportState === 'exporting' ? (
      <>
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Exporting...</span>
      </>
    ) : exportState === 'success' ? (
      <>
        <Check className="w-5 h-5 animate-bounce" />
        <span>Exported!</span>
      </>
    ) : exportState === 'error' ? (
      <>
        <X className="w-5 h-5" />
        <span>Failed</span>
      </>
    ) : (
      <>
        <Download className="
          w-5 h-5
          transition-transform duration-[var(--duration-normal)]
          group-hover:translate-y-1
        " />
        <span>Export to PowerPoint</span>
      </>
    )}
  </div>
  
  {/* Success confetti effect */}
  {exportState === 'success' && (
    <div className="absolute inset-0 pointer-events-none">
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-white rounded-full animate-confetti"
          style={{
            left: `${50 + Math.cos(i * 30 * Math.PI / 180) * 40}%`,
            top: '50%',
            animationDelay: `${i * 50}ms`,
          }}
        />
      ))}
    </div>
  )}
</button>
```

### 4. Frame List Header

**デザインコンセプト**: "Information-Rich Header"

```tsx
<div className="
  flex items-center justify-between
  mb-4 pb-3
  border-b border-white/10
">
  <div className="flex items-center gap-3">
    <h2 className="text-xl font-semibold text-text-primary">
      Frames
    </h2>
    
    {/* Frame count badge */}
    <div className="
      px-3 py-1
      bg-accent/20
      border border-accent/30
      rounded-full
      text-sm font-medium text-accent
      shadow-[0_0_12px_rgba(255,153,0,0.2)]
    ">
      {selectedFrames.length}
    </div>
  </div>
  
  {/* Total duration */}
  <div className="
    text-sm font-mono text-text-secondary
    flex items-center gap-2
  ">
    <span className="text-text-tertiary">Total:</span>
    <span className="font-semibold text-accent">
      {formatTime(totalDuration)}
    </span>
  </div>
</div>
```

## CSS Animations

### Confetti Animation

```css
@keyframes confetti {
  0% {
    transform: translate(0, 0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(
      calc(var(--x) * 100px),
      calc(var(--y) * 100px)
    ) scale(0);
    opacity: 0;
  }
}

.animate-confetti {
  animation: confetti 1s ease-out forwards;
}
```

### Spin Slow Animation

```css
@keyframes spin-slow {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-spin-slow {
  animation: spin-slow 3s linear infinite;
}
```

## Implementation Notes

### GPU Acceleration
すべてのアニメーション要素に`will-change-transform`を適用

### Accessibility
- キーボード操作対応
- 適切なaria-label
- disabled状態の明確な表示

### Performance
- CSS変数の活用
- トランジションの最適化
- 不要な再レンダリングの防止

---
**Created**: 2025-11-11
