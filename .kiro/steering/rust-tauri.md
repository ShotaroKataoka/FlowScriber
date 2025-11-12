# Rust & Tauri Development Standards

## Language & Framework

### Rust
- **Version**: 1.88+ (latest stable)
- **Edition**: 2021
- **Philosophy**: Safety, performance, and zero-cost abstractions

### Tauri
- **Version**: 2.0+
- **Architecture**: Rust backend + Web frontend (React + TypeScript)
- **Webview**: OS-native webview (WRY)

---

## Code Organization

### Project Structure

```
src-tauri/
├── src/
│   ├── lib.rs           # Core library code (business logic)
│   ├── main.rs          # Thin entry point
│   ├── commands/        # Tauri commands (frontend-backend bridge)
│   │   ├── mod.rs
│   │   ├── recording.rs
│   │   └── processing.rs
│   ├── core/            # Core domain logic
│   │   ├── mod.rs
│   │   ├── recorder.rs
│   │   └── processor.rs
│   ├── models/          # Data structures
│   │   ├── mod.rs
│   │   ├── session.rs
│   │   └── event.rs
│   └── utils/           # Utilities
│       ├── mod.rs
│       └── file.rs
├── Cargo.toml
└── tauri.conf.json
```

### Module Organization

**Principles**:
- Keep `main.rs` minimal (entry point only)
- Put business logic in `lib.rs` and modules
- One file per module when possible
- Use directories with `mod.rs` for grouped modules
- Use `pub(crate)` for internal visibility

**Example**:
```rust
// src/lib.rs
pub mod commands;
pub mod core;
pub mod models;
mod utils; // Private to crate

// src/main.rs
use flowscriber::commands;

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            commands::recording::start_recording,
            commands::recording::stop_recording,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

---

## Coding Standards

### Type Safety

**Leverage Rust's type system**:
```rust
// ✅ Use newtypes for domain concepts
struct SessionId(String);
struct Timestamp(u64);

// ✅ Make illegal states unrepresentable
enum RecordingState {
    Idle,
    Recording { start_time: Timestamp },
    Paused { elapsed: Duration },
}

// ❌ Avoid primitive obsession
// fn get_session(id: String) -> Session  // Bad
fn get_session(id: SessionId) -> Session  // Good
```

**Prefer `Option` and `Result` over nulls**:
```rust
// ✅ Explicit error handling
fn load_config(path: &Path) -> Result<Config, ConfigError> {
    let content = fs::read_to_string(path)?;
    parse_config(&content)
}

// ✅ Optional values
fn find_session(id: SessionId) -> Option<Session> {
    // ...
}
```

### Error Handling

**Use `thiserror` for library code, `anyhow` for application code**:

```rust
// Cargo.toml
[dependencies]
thiserror = "2.0"
anyhow = "2.0"
```

**Define custom error types**:
```rust
use thiserror::Error;

#[derive(Error, Debug)]
pub enum RecordingError {
    #[error("IO error: {0}")]
    Io(#[from] std::io::Error),
    
    #[error("Recording already in progress")]
    AlreadyRecording,
    
    #[error("Permission denied: {reason}")]
    PermissionDenied { reason: String },
}
```

**Add context to errors**:
```rust
use anyhow::{Context, Result};

fn save_session(session: &Session) -> Result<()> {
    let path = session.output_path();
    fs::write(&path, &session.data)
        .context(format!("Failed to save session to {:?}", path))?;
    Ok(())
}
```

**Use `?` operator for propagation**:
```rust
fn process_recording() -> Result<Output, RecordingError> {
    let data = load_data()?;
    let processed = process_data(&data)?;
    save_output(processed)?;
    Ok(Output::new())
}
```

### Safety

**Minimize `unsafe` code**:
```rust
// ❌ Avoid unless absolutely necessary
unsafe {
    // Only when interfacing with C libraries or performance-critical code
}

// ✅ Prefer safe abstractions
use std::sync::{Arc, Mutex};

let counter = Arc::new(Mutex::new(0));
```

**Validate all external input**:
```rust
fn sanitize_filename(name: &str) -> Result<String, ValidationError> {
    if name.is_empty() {
        return Err(ValidationError::EmptyFilename);
    }
    
    // Remove dangerous characters
    let safe_name = name
        .chars()
        .filter(|c| c.is_alphanumeric() || *c == '_' || *c == '-')
        .collect();
    
    Ok(safe_name)
}
```

### Concurrency

**Use safe concurrency primitives**:
```rust
use std::sync::{Arc, Mutex};
use std::thread;

// ✅ Thread-safe shared state
let state = Arc::new(Mutex::new(AppState::new()));

let state_clone = Arc::clone(&state);
thread::spawn(move || {
    let mut data = state_clone.lock().unwrap();
    data.update();
});
```

**Prefer channels for communication**:
```rust
use std::sync::mpsc;

let (tx, rx) = mpsc::channel();

thread::spawn(move || {
    tx.send(Event::Click { timestamp: 123 }).unwrap();
});

for event in rx {
    handle_event(event);
}
```

---

## Tauri-Specific Patterns

### Commands (Frontend-Backend Bridge)

**Define commands with proper error handling**:
```rust
use tauri::command;

#[command]
async fn start_recording(state: tauri::State<'_, AppState>) -> Result<(), String> {
    state.recorder
        .start()
        .map_err(|e| e.to_string())
}

#[command]
fn get_sessions() -> Result<Vec<Session>, String> {
    load_sessions()
        .map_err(|e| format!("Failed to load sessions: {}", e))
}
```

**Register commands in main.rs**:
```rust
fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            start_recording,
            stop_recording,
            get_sessions,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

### State Management

**Use Tauri's managed state**:
```rust
use tauri::State;
use std::sync::Mutex;

struct AppState {
    recorder: Mutex<Recorder>,
}

#[command]
fn start_recording(state: State<AppState>) -> Result<(), String> {
    let mut recorder = state.recorder.lock().unwrap();
    recorder.start().map_err(|e| e.to_string())
}

fn main() {
    let state = AppState {
        recorder: Mutex::new(Recorder::new()),
    };
    
    tauri::Builder::default()
        .manage(state)
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

### Events (Backend to Frontend)

**Emit events to frontend**:
```rust
use tauri::Manager;

#[command]
async fn process_video(app: tauri::AppHandle) -> Result<(), String> {
    // Emit progress events
    app.emit("progress", ProgressPayload { percent: 50 })?;
    
    // Process...
    
    app.emit("complete", CompletePayload { success: true })?;
    Ok(())
}
```

---

## Dependencies Management

### Cargo.toml Best Practices

```toml
[package]
name = "flowscriber"
version = "0.1.0"
edition = "2021"

[dependencies]
# Core
tauri = { version = "2.0", features = ["macos-private-api"] }
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"

# Error handling
thiserror = "2.0"
anyhow = "2.0"

# Async
tokio = { version = "1", features = ["full"] }

# Logging
tracing = "0.1"
tracing-subscriber = "0.3"

[profile.release]
# Enable overflow checks in release builds
overflow-checks = true
# Optimize for size
opt-level = "z"
lto = true
codegen-units = 1
```

### Dependency Auditing

**Regularly audit dependencies**:
```bash
# Install cargo-audit
cargo install cargo-audit

# Run audit
cargo audit

# Update dependencies
cargo update
```

---

## Performance

### Optimization Guidelines

**Profile before optimizing**:
```bash
# Build with profiling
cargo build --release --profile=profiling

# Use flamegraph
cargo install flamegraph
cargo flamegraph
```

**Enable release optimizations**:
```toml
[profile.release]
opt-level = 3        # Maximum optimization
lto = true           # Link-time optimization
codegen-units = 1    # Better optimization, slower compile
```

**Use checked arithmetic**:
```rust
// ✅ Explicit overflow handling
let result = a.checked_add(b).ok_or(ArithmeticError::Overflow)?;

// ✅ Saturating arithmetic
let clamped = value.saturating_add(increment);
```

---

## Testing

### Unit Tests

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_session_creation() {
        let session = Session::new("test");
        assert_eq!(session.name(), "test");
    }

    #[test]
    fn test_invalid_filename() {
        let result = sanitize_filename("../../../etc/passwd");
        assert!(result.is_err());
    }
}
```

### Integration Tests

```rust
// tests/integration_test.rs
use flowscriber::core::Recorder;

#[test]
fn test_recording_workflow() {
    let mut recorder = Recorder::new();
    recorder.start().unwrap();
    std::thread::sleep(std::time::Duration::from_secs(1));
    recorder.stop().unwrap();
    assert!(recorder.has_data());
}
```

---

## Logging

### Use `tracing` for structured logging

```rust
use tracing::{info, warn, error, debug};

fn process_session(session: &Session) -> Result<()> {
    info!(session_id = %session.id(), "Processing session");
    
    match process_data(&session.data) {
        Ok(result) => {
            info!(duration_ms = result.duration, "Processing complete");
            Ok(())
        }
        Err(e) => {
            error!(error = %e, "Processing failed");
            Err(e)
        }
    }
}
```

**Initialize in main.rs**:
```rust
use tracing_subscriber;

fn main() {
    tracing_subscriber::fmt::init();
    
    // Rest of app...
}
```

---

## Documentation

### Code Documentation

```rust
/// Starts a new recording session.
///
/// # Arguments
///
/// * `config` - Recording configuration
///
/// # Returns
///
/// Returns `Ok(SessionId)` on success, or `RecordingError` if:
/// - Recording is already in progress
/// - Permissions are not granted
///
/// # Examples
///
/// ```
/// let config = RecordingConfig::default();
/// let session_id = recorder.start(config)?;
/// ```
pub fn start(&mut self, config: RecordingConfig) -> Result<SessionId, RecordingError> {
    // Implementation
}
```

---

## Build & Distribution

### Development

```bash
# Run in development mode (hot reload)
npm run tauri dev

# Build for development
cargo build
```

### Release

```bash
# Build optimized release
npm run tauri build

# Output: src-tauri/target/release/bundle/
# - macOS: .dmg, .app
# - Windows: .msi, .exe
```

### Code Signing (macOS)

```bash
# Sign the app
codesign --force --deep --sign "Developer ID Application: Your Name" \
  src-tauri/target/release/bundle/macos/FlowScriber.app
```

---

## Anti-Patterns to Avoid

❌ **Overusing `unwrap()` and `expect()`**
```rust
// Bad
let data = load_data().unwrap();

// Good
let data = load_data().context("Failed to load data")?;
```

❌ **Ignoring errors**
```rust
// Bad
let _ = save_file(&data);

// Good
save_file(&data).context("Failed to save file")?;
```

❌ **Primitive obsession**
```rust
// Bad
fn process(id: String, timestamp: u64) { }

// Good
fn process(id: SessionId, timestamp: Timestamp) { }
```

❌ **Mixing concerns in main.rs**
```rust
// Bad: Business logic in main.rs
fn main() {
    // 100 lines of logic...
}

// Good: Thin main.rs
fn main() {
    app::run();
}
```

---

**Last Updated**: 2025-11-08
