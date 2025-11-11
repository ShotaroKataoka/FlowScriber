# Design: 権限管理とOnboarding

**SPEC**: 20251111-1147_permissions-onboarding

---

## Architecture Overview

```
App.tsx
  ↓
Onboarding Check
  ├─ First Launch → Onboarding Component
  └─ Subsequent → Main App
       ↓
Permission Check (Background)
  ├─ All Granted → Continue
  └─ Missing → Warning Toast
```

---

## Component Design

### 1. Onboarding Component

**構造**:
```typescript
<Onboarding>
  <WelcomeStep />
  <PermissionsStep />
  <CompletionStep />
</Onboarding>
```

**状態管理**:
```typescript
const [currentStep, setCurrentStep] = useState(0);
const [permissionsStatus, setPermissionsStatus] = useState({
  screen_recording: false,
  accessibility: false,
  input_monitoring: false,
});
```

#### WelcomeStep

```tsx
<div className="onboarding-step">
  <div className="icon">🎬</div>
  <h1>Welcome to FlowScriber</h1>
  <p>Create beautiful tutorials in minutes</p>
  <Button onClick={nextStep}>Get Started</Button>
</div>
```

#### PermissionsStep

```tsx
<div className="onboarding-step">
  <h2>Grant Permissions</h2>
  <p>FlowScriber needs these permissions to work:</p>
  
  <PermissionItem
    icon="🎬"
    title="Screen Recording"
    description="Record your screen to create tutorials"
    granted={permissionsStatus.screen_recording}
  />
  
  <PermissionItem
    icon="🖱️"
    title="Accessibility"
    description="Detect clicks to capture key moments"
    granted={permissionsStatus.accessibility}
  />
  
  <PermissionItem
    icon="⌨️"
    title="Input Monitoring"
    description="Use keyboard shortcuts (Cmd+K)"
    granted={permissionsStatus.input_monitoring}
  />
  
  <Button onClick={requestPermissions}>
    Grant Permissions
  </Button>
</div>
```

#### CompletionStep

```tsx
<div className="onboarding-step">
  <div className="icon">✅</div>
  <h1>All Set!</h1>
  <p>You're ready to start recording</p>
  <Button onClick={completeOnboarding}>
    Start Recording
  </Button>
</div>
```

---

## Rust Implementation

### Permission Check (macOS)

```rust
// src/core/permissions.rs

use std::process::Command;

#[derive(serde::Serialize)]
pub struct PermissionsStatus {
    pub screen_recording: bool,
    pub accessibility: bool,
    pub input_monitoring: bool,
}

impl PermissionsStatus {
    pub fn all_granted(&self) -> bool {
        self.screen_recording && self.accessibility && self.input_monitoring
    }
}

pub fn check_screen_recording() -> bool {
    // Use tccutil or check via ScreenCaptureKit
    // For now, assume granted if we can create SCStream
    true
}

pub fn check_accessibility() -> bool {
    // Check AXIsProcessTrusted
    let output = Command::new("osascript")
        .arg("-e")
        .arg("tell application \"System Events\" to get name of first process")
        .output();
    
    output.is_ok() && output.unwrap().status.success()
}

pub fn check_input_monitoring() -> bool {
    // Check IOHIDCheckAccess
    // For now, assume granted
    true
}

pub fn open_system_preferences(pane: &str) -> Result<(), String> {
    Command::new("open")
        .arg(format!("x-apple.systempreferences:com.apple.preference.security?{}", pane))
        .spawn()
        .map_err(|e| e.to_string())?;
    
    Ok(())
}
```

### Tauri Commands

```rust
// src/commands/permissions.rs

use crate::core::permissions::*;

#[tauri::command]
pub fn check_permissions() -> PermissionsStatus {
    PermissionsStatus {
        screen_recording: check_screen_recording(),
        accessibility: check_accessibility(),
        input_monitoring: check_input_monitoring(),
    }
}

#[tauri::command]
pub fn request_screen_recording() -> Result<(), String> {
    // Trigger system dialog by attempting to capture
    // ScreenCaptureKit will automatically request permission
    Ok(())
}

#[tauri::command]
pub fn open_accessibility_settings() -> Result<(), String> {
    open_system_preferences("Privacy_Accessibility")
}

#[tauri::command]
pub fn open_input_monitoring_settings() -> Result<(), String> {
    open_system_preferences("Privacy_ListenEvent")
}
```

---

## Frontend Implementation

### Onboarding Component

```typescript
// src/components/Onboarding.tsx

import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';

interface PermissionsStatus {
  screen_recording: boolean;
  accessibility: boolean;
  input_monitoring: boolean;
}

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [permissions, setPermissions] = useState<PermissionsStatus>({
    screen_recording: false,
    accessibility: false,
    input_monitoring: false,
  });

  const checkPermissions = async () => {
    const status = await invoke<PermissionsStatus>('check_permissions');
    setPermissions(status);
    return status;
  };

  const requestPermissions = async () => {
    // Request screen recording
    await invoke('request_screen_recording');
    
    // Open system preferences for others
    await invoke('open_accessibility_settings');
    await invoke('open_input_monitoring_settings');
    
    // Poll for permission changes
    const interval = setInterval(async () => {
      const status = await checkPermissions();
      if (status.screen_recording && status.accessibility && status.input_monitoring) {
        clearInterval(interval);
        setStep(2); // Move to completion step
      }
    }, 1000);
  };

  const steps = [
    <WelcomeStep onNext={() => setStep(1)} />,
    <PermissionsStep 
      permissions={permissions}
      onRequest={requestPermissions}
    />,
    <CompletionStep onComplete={onComplete} />,
  ];

  return (
    <div className="onboarding">
      {steps[step]}
    </div>
  );
}
```

### App.tsx Integration

```typescript
// src/App.tsx

import { useState, useEffect } from 'react';
import Onboarding from './components/Onboarding';
import AppLayout from './components/AppLayout';

export default function App() {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const onboardingCompleted = localStorage.getItem('onboarding_completed');
    setShowOnboarding(!onboardingCompleted);
    setIsLoading(false);
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem('onboarding_completed', 'true');
    localStorage.setItem('permissions_granted_at', new Date().toISOString());
    setShowOnboarding(false);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (showOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return <AppLayout />;
}
```

---

## Styling

### Onboarding Styles

```css
.onboarding {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.onboarding-step {
  background: white;
  border-radius: 16px;
  padding: 48px;
  max-width: 500px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.onboarding-step .icon {
  font-size: 64px;
  margin-bottom: 24px;
}

.onboarding-step h1 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 16px;
}

.onboarding-step p {
  font-size: 18px;
  color: #666;
  margin-bottom: 32px;
}

.permission-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  margin-bottom: 12px;
  transition: all 0.2s;
}

.permission-item.granted {
  border-color: #10b981;
  background: #f0fdf4;
}

.permission-item .icon {
  font-size: 32px;
}

.permission-item .content {
  flex: 1;
  text-align: left;
}

.permission-item .title {
  font-weight: 600;
  margin-bottom: 4px;
}

.permission-item .description {
  font-size: 14px;
  color: #666;
}

.permission-item .status {
  font-size: 20px;
}
```

---

## Error Handling

### Permission Denied

```typescript
// If user denies permission
if (!status.screen_recording) {
  showToast({
    type: 'warning',
    message: 'Screen Recording permission is required',
    action: {
      label: 'Open Settings',
      onClick: () => invoke('open_system_preferences', { pane: 'Privacy_ScreenCapture' })
    }
  });
}
```

### Permission Revoked

```typescript
// Background check (every 5 minutes)
useEffect(() => {
  const interval = setInterval(async () => {
    const status = await invoke<PermissionsStatus>('check_permissions');
    if (!status.screen_recording || !status.accessibility) {
      showPermissionWarning();
    }
  }, 5 * 60 * 1000);
  
  return () => clearInterval(interval);
}, []);
```

---

## Testing Strategy

### Manual Testing

1. **First Launch**
   - Clear localStorage
   - Launch app
   - Verify Onboarding appears
   - Grant permissions
   - Verify completion

2. **Subsequent Launches**
   - Launch app
   - Verify Onboarding skipped
   - Verify main app appears

3. **Permission Revoked**
   - Revoke permission in System Preferences
   - Launch app
   - Verify warning appears

---

**Created**: 2025-11-11
