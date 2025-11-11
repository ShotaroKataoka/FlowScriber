# Design: Celebration UI

## Architecture

### Library
**canvas-confetti**: Lightweight, performant, customizable

### Integration Points
```
Onboarding.tsx
├─ Import confetti
├─ Permission buttons → Check status → Celebrate
└─ "Get Started" → Grand finale
```

## Implementation

### 1. Install Library
```bash
npm install canvas-confetti
npm install --save-dev @types/canvas-confetti
```

### 2. Celebration Functions

```typescript
import confetti from 'canvas-confetti';

// Light celebration - Screen Recording
const celebrateLight = () => {
  confetti({
    particleCount: 50,
    angle: 90,
    spread: 45,
    origin: { y: 0.3 },
    colors: ['#FF9900', '#FFB84D']
  });
};

// Colorful celebration - Accessibility
const celebrateColorful = () => {
  confetti({
    particleCount: 100,
    angle: 60,
    spread: 55,
    origin: { x: 0 },
    colors: ['#FF9900', '#4CAF50', '#2196F3']
  });
  confetti({
    particleCount: 100,
    angle: 120,
    spread: 55,
    origin: { x: 1 },
    colors: ['#FF9900', '#4CAF50', '#2196F3']
  });
};

// Strong celebration - Input Monitoring
const celebrateStrong = () => {
  confetti({
    particleCount: 150,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#FF9900', '#FFD700', '#FF69B4', '#00CED1']
  });
};

// Grand finale - Get Started
const celebrateGrandFinale = () => {
  const duration = 3000;
  const end = Date.now() + duration;
  
  const colors = ['#FF9900', '#FFD700', '#FF1493', '#00CED1', '#4CAF50'];
  
  (function frame() {
    confetti({
      particleCount: 7,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors
    });
    confetti({
      particleCount: 7,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors
    });
    
    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());
};
```

### 3. Trigger Logic

```typescript
// In permission button handlers
const handleScreenRecordingClick = async () => {
  await invoke('open_screen_recording_settings');
  
  // Check if permission granted
  const granted = await checkScreenRecordingPermission();
  if (granted) {
    celebrateLight();
  }
};

// Similar for other permissions

// In Get Started button
const handleGetStarted = () => {
  celebrateGrandFinale();
  onComplete();
};
```

## Performance

- Confetti auto-cleans after animation
- No memory leaks
- Lightweight (< 10KB gzipped)

---
**Created**: 2025-11-11
