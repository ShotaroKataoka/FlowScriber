# Design: Open Exported PowerPoint
**Related SPECs**: open-exported-pptx

## Implementation

### Tauri Command

**File**: `src-tauri/src/commands/export.rs`

```rust
#[tauri::command]
pub fn open_file(path: String) -> Result<(), String> {
    open::that(path).map_err(|e| e.to_string())
}
```

**Dependency**: Add `open` crate to `Cargo.toml`

```toml
[dependencies]
open = "5.0"
```

### React Toast

**File**: `src/features/export/hooks/useExport.ts`

```tsx
toast.success(
  <div className="flex flex-col gap-2">
    <p>PowerPoint exported successfully!</p>
    <button
      onClick={() => invoke('open_file', { path: outputPath })}
      className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
    >
      Open PowerPoint
    </button>
  </div>,
  { duration: 5000 }
);
```

---
**Created**: 2025-11-12
