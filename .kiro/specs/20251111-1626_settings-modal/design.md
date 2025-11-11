# Design: Settings Modal

**Related SPECs**: settings-modal

## Design Concept

**"Instant Settings with Elegant Simplicity"**

緻密に計算された魔法 = シンプル + 即座のフィードバック + 美しいデザイン

## Component Structure

```tsx
<SettingsModal>
  <Header />
  <ScrollableContent>
    <RecordingSection />
    <StorageSection />
    <GeneralSection />
    <AboutSection />
  </ScrollableContent>
</SettingsModal>
```

## Detailed Design

### 1. Modal Container

```tsx
<div className="
  fixed inset-0 z-50
  flex items-center justify-center
  bg-black/60 backdrop-blur-sm
  animate-in fade-in duration-200
  p-4
">
  <div className="
    w-full max-w-2xl max-h-[80vh]
    bg-white/5 backdrop-blur-xl
    border border-white/10
    rounded-2xl
    shadow-[0_20px_60px_-20px_rgba(0,0,0,0.5)]
    overflow-hidden
    animate-in slide-in-from-top-4 zoom-in-95 fade-in
    duration-300
    flex flex-col
  ">
```

### 2. Header

```tsx
<div className="
  px-8 py-6
  border-b border-white/10
  flex items-center justify-between
">
  <h2 className="text-2xl font-bold text-text-primary">
    Settings
  </h2>
  <button className="
    w-8 h-8
    rounded-lg
    hover:bg-white/10
    transition-colors
  ">
    <X className="w-5 h-5" />
  </button>
</div>
```

### 3. Section Header

```tsx
<div className="
  flex items-center gap-2
  mb-4
">
  <div className="h-px flex-1 bg-white/10" />
  <h3 className="
    text-sm font-semibold
    text-text-tertiary
    uppercase tracking-wider
  ">
    Recording
  </h3>
  <div className="h-px flex-1 bg-white/10" />
</div>
```

### 4. Radio Button Group

```tsx
<div className="space-y-3">
  <label className="text-sm font-medium text-text-primary">
    Frame Rate
  </label>
  
  <div className="flex gap-3">
    {[30, 60, 120].map(fps => (
      <button
        key={fps}
        onClick={() => setFrameRate(fps)}
        className={`
          flex-1 px-4 py-3
          rounded-xl
          border-2
          transition-all duration-200
          ${frameRate === fps
            ? 'border-accent bg-accent/10 text-accent'
            : 'border-white/10 bg-white/5 text-text-secondary hover:border-white/20'
          }
        `}
      >
        <div className="flex items-center justify-center gap-2">
          <div className={`
            w-4 h-4 rounded-full border-2
            ${frameRate === fps
              ? 'border-accent bg-accent'
              : 'border-white/30'
            }
          `}>
            {frameRate === fps && (
              <div className="w-2 h-2 bg-white rounded-full m-auto" />
            )}
          </div>
          <span className="font-medium">{fps} fps</span>
        </div>
      </button>
    ))}
  </div>
  
  <p className="text-xs text-text-tertiary">
    Higher frame rate = smoother video
  </p>
</div>
```

### 5. Toggle Switch

```tsx
<div className="
  flex items-center justify-between
  py-3
">
  <div>
    <label className="text-sm font-medium text-text-primary">
      Launch at startup
    </label>
    <p className="text-xs text-text-tertiary mt-1">
      Open FlowScriber when you log in
    </p>
  </div>
  
  <button
    onClick={() => setLaunchAtStartup(!launchAtStartup)}
    className={`
      relative w-12 h-6
      rounded-full
      transition-colors duration-200
      ${launchAtStartup
        ? 'bg-accent'
        : 'bg-white/10'
      }
    `}
  >
    <div className={`
      absolute top-1 left-1
      w-4 h-4
      bg-white rounded-full
      transition-transform duration-200
      ${launchAtStartup ? 'translate-x-6' : 'translate-x-0'}
    `} />
  </button>
</div>
```

### 6. Folder Picker

```tsx
<div className="space-y-3">
  <label className="text-sm font-medium text-text-primary">
    Save Location
  </label>
  
  <div className="
    flex items-center gap-3
    px-4 py-3
    bg-white/5
    border border-white/10
    rounded-xl
  ">
    <span className="flex-1 text-sm text-text-secondary font-mono truncate">
      {saveLocation}
    </span>
    <button
      onClick={handleChangeSaveLocation}
      className="
        px-4 py-2
        bg-accent hover:bg-accent-hover
        text-gray-900 font-semibold
        rounded-lg
        transition-all duration-200
        hover:-translate-y-0.5
      "
    >
      Change
    </button>
  </div>
</div>
```

### 7. Save Feedback

```tsx
{showSaved && (
  <div className="
    fixed top-20 right-8
    px-4 py-2
    bg-status-success/20
    border border-status-success/40
    rounded-lg
    flex items-center gap-2
    animate-in slide-in-from-right-5 fade-in
    duration-300
  ">
    <Check className="w-4 h-4 text-status-success" />
    <span className="text-sm text-status-success font-medium">
      Saved
    </span>
  </div>
)}
```

## State Management

```tsx
interface Settings {
  frameRate: 30 | 60 | 120;
  quality: 'high' | 'medium' | 'low';
  saveLocation: string;
  launchAtStartup: boolean;
}

// Load from localStorage
const loadSettings = (): Settings => {
  const stored = localStorage.getItem('flowscriber_settings');
  return stored ? JSON.parse(stored) : defaultSettings;
};

// Save to localStorage
const saveSettings = (settings: Settings) => {
  localStorage.setItem('flowscriber_settings', JSON.stringify(settings));
  showSavedFeedback();
};
```

## Animations

### Modal Entry
- slide-in-from-top-4
- zoom-in-95
- fade-in
- duration-300

### Save Feedback
- slide-in-from-right-5
- fade-in
- duration-300
- auto-dismiss after 2s

### Toggle Switch
- transform: translateX
- duration-200

---
**Created**: 2025-11-11
