# Design: Permission Request Implementation

## Architecture

### Layer Structure
```
UI Layer (React/TypeScript)
  ↓
Bridge Layer (Tauri Commands)
  ↓
Core Layer (Rust)
  ↓
System APIs (macOS)
```

## Component Design

### 1. Rust Commands (Bridge Layer)

新しいコマンドを追加：

```rust
// src-tauri/src/commands/permissions.rs

#[tauri::command]
pub fn request_screen_recording_permission() -> Result<(), String> {
    // 画面キャプチャを試行して権限ダイアログを表示
    // ScreenCaptureKit APIを使用
}

#[tauri::command]
pub fn request_accessibility_permission() -> Result<(), String> {
    // クリックイベント監視を試行して権限ダイアログを表示
    // CGEventTapを使用
}

#[tauri::command]
pub fn request_input_monitoring_permission() -> Result<(), String> {
    // キーボードイベント監視を試行して権限ダイアログを表示
    // CGEventTapを使用
}
```

既存のコマンドは維持：
- `open_screen_recording_settings()`
- `open_accessibility_settings()`
- `open_input_monitoring_settings()`

### 2. UI Component (PermissionStep.tsx)

ボタンの動作を変更：

```typescript
const handleRequestPermission = async () => {
  setIsRequesting(true);
  try {
    // 1. 権限をリクエスト
    await invoke(config.requestCommand);
    
    // 2. 0.5秒待機
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 3. 設定画面を開く
    await invoke(config.settingsCommand);
  } catch (error) {
    console.error('Failed to request permission:', error);
  } finally {
    setIsRequesting(false);
  }
};
```

ボタンテキスト：
- 「Open Settings」→「Request Permission」

### 3. Permission Config

```typescript
const permissionConfig = {
  screen_recording: {
    icon: Monitor,
    title: 'Screen Recording',
    description: 'We need this to capture your screen...',
    requestCommand: 'request_screen_recording_permission',
    settingsCommand: 'open_screen_recording_settings',
    step: 1,
  },
  accessibility: {
    icon: MousePointer,
    title: 'Accessibility',
    description: 'This lets us capture clicks automatically...',
    requestCommand: 'request_accessibility_permission',
    settingsCommand: 'open_accessibility_settings',
    step: 2,
  },
  input_monitoring: {
    icon: Keyboard,
    title: 'Input Monitoring',
    description: 'Use Cmd+K shortcuts to control recording...',
    requestCommand: 'request_input_monitoring_permission',
    settingsCommand: 'open_input_monitoring_settings',
    step: 3,
  },
};
```

## Implementation Details

### Screen Recording Permission Request

macOSのScreenCaptureKit APIを使用：

```rust
use screencapturekit::sc_shareable_content::SCShareableContent;

pub fn request_screen_recording_permission() -> Result<(), String> {
    // 画面キャプチャ可能なコンテンツを取得しようとする
    // これにより権限ダイアログが表示される
    SCShareableContent::get()
        .map_err(|e| e.to_string())?;
    Ok(())
}
```

### Accessibility Permission Request

CGEventTapを使用してクリックイベント監視を試行：

```rust
use core_graphics::event::{CGEventTap, CGEventTapLocation, CGEventType};

pub fn request_accessibility_permission() -> Result<(), String> {
    // イベントタップを作成しようとする
    // これにより権限ダイアログが表示される
    unsafe {
        let event_tap = CGEventTap::new(
            CGEventTapLocation::HID,
            kCGHeadInsertEventTap,
            kCGEventTapOptionDefault,
            CGEventType::LeftMouseDown.into(),
            callback,
            std::ptr::null_mut(),
        );
        
        if event_tap.is_null() {
            return Err("Failed to create event tap".to_string());
        }
    }
    Ok(())
}
```

### Input Monitoring Permission Request

同様にCGEventTapを使用してキーボードイベント監視を試行：

```rust
pub fn request_input_monitoring_permission() -> Result<(), String> {
    // キーボードイベントタップを作成しようとする
    unsafe {
        let event_tap = CGEventTap::new(
            CGEventTapLocation::HID,
            kCGHeadInsertEventTap,
            kCGEventTapOptionDefault,
            CGEventType::KeyDown.into(),
            callback,
            std::ptr::null_mut(),
        );
        
        if event_tap.is_null() {
            return Err("Failed to create event tap".to_string());
        }
    }
    Ok(())
}
```

## Flow Diagram

```
User clicks "Request Permission"
  ↓
invoke(request_*_permission)
  ↓
Rust: 実際に権限を使用
  ↓
macOS: システムダイアログ表示
  ↓
User: "OK" or "Don't Allow"
  ↓
Wait 500ms
  ↓
invoke(open_*_settings)
  ↓
macOS: システム設定を開く
  ↓
User: 設定を確認
  ↓
User clicks "I've enabled the permission"
  ↓
Next step
```

## Error Handling

- 権限リクエスト失敗時: エラーをログに記録、設定画面は開く
- 設定画面オープン失敗時: エラーをログに記録、ユーザーに通知しない（致命的ではない）

## Testing Strategy

### Manual Testing
1. 新規macOSユーザーでアプリを起動
2. Onboarding画面で各権限の「Request Permission」ボタンを押す
3. システムダイアログが表示されることを確認
4. 「OK」を選択
5. システム設定が開き、FlowScriberが表示されることを確認

### Edge Cases
- 権限が既に許可されている場合: ダイアログは表示されないが、設定画面は開く
- 権限を拒否した場合: 設定画面が開き、ユーザーが手動で変更できる

---
**Created**: 2025-11-14
