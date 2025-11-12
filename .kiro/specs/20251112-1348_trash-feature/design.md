# Design: ゴミ箱機能の実装

**Related SPECs**: trash-feature

## Architecture Overview

ゴミ箱機能は3層のアーキテクチャで実装する：

```
Frontend (React/TypeScript)
  ├─ SearchProjectsModal (タブ追加)
  ├─ EmptyState (ゴミ箱アイコン追加)
  └─ ProjectCard (Trash対応)
       ↓
Backend Commands (Rust)
  ├─ move_to_trash
  ├─ restore_from_trash
  ├─ delete_permanently
  ├─ list_trash
  └─ empty_trash
       ↓
File System
  └─ .trash/ ディレクトリ
```

---

## Backend Design (Rust)

### 1. ファイルシステム操作

#### move_to_trash

```rust
#[command(rename_all = "camelCase")]
pub async fn move_to_trash(session_id: String, app: AppHandle) -> Result<(), String> {
    let base_path = get_base_path_from_store(&app);
    let source_path = base_path.join(&session_id);
    let trash_path = base_path.join(".trash");
    let dest_path = trash_path.join(&session_id);

    // .trash/ディレクトリが存在しない場合は作成
    if !trash_path.exists() {
        fs::create_dir(&trash_path)
            .map_err(|e| format!("Failed to create trash directory: {}", e))?;
    }

    // プロジェクトが存在するか確認
    if !source_path.exists() {
        return Err(format!("Project not found: {}", session_id));
    }

    // 既にゴミ箱に同名のプロジェクトがある場合はエラー
    if dest_path.exists() {
        return Err(format!("Project already exists in trash: {}", session_id));
    }

    // プロジェクトをゴミ箱へ移動
    fs::rename(&source_path, &dest_path)
        .map_err(|e| format!("Failed to move to trash: {}", e))?;

    // メタデータを作成
    let metadata = TrashMetadata {
        deleted_at: Utc::now().to_rfc3339(),
        deleted_from: "unknown".to_string(), // フロントエンドから渡す
        original_path: session_id.clone(),
    };

    let metadata_path = dest_path.join("flowscriber").join(".trash_metadata.json");
    let json = serde_json::to_string_pretty(&metadata)
        .map_err(|e| format!("Failed to serialize metadata: {}", e))?;
    
    fs::write(&metadata_path, json)
        .map_err(|e| format!("Failed to write metadata: {}", e))?;

    Ok(())
}
```

#### restore_from_trash

```rust
#[command(rename_all = "camelCase")]
pub async fn restore_from_trash(session_id: String, app: AppHandle) -> Result<(), String> {
    let base_path = get_base_path_from_store(&app);
    let trash_path = base_path.join(".trash");
    let source_path = trash_path.join(&session_id);
    let dest_path = base_path.join(&session_id);

    // ゴミ箱にプロジェクトが存在するか確認
    if !source_path.exists() {
        return Err(format!("Project not found in trash: {}", session_id));
    }

    // 復元先に同名のプロジェクトがある場合はエラー
    if dest_path.exists() {
        return Err(format!("Project already exists: {}", session_id));
    }

    // プロジェクトを復元
    fs::rename(&source_path, &dest_path)
        .map_err(|e| format!("Failed to restore from trash: {}", e))?;

    // メタデータを削除
    let metadata_path = dest_path.join("flowscriber").join(".trash_metadata.json");
    if metadata_path.exists() {
        fs::remove_file(&metadata_path).ok(); // エラーは無視
    }

    Ok(())
}
```

#### delete_permanently

```rust
#[command(rename_all = "camelCase")]
pub async fn delete_permanently(session_id: String, app: AppHandle) -> Result<(), String> {
    let base_path = get_base_path_from_store(&app);
    let trash_path = base_path.join(".trash");
    let project_path = trash_path.join(&session_id);

    // ゴミ箱にプロジェクトが存在するか確認
    if !project_path.exists() {
        return Err(format!("Project not found in trash: {}", session_id));
    }

    // プロジェクトを完全削除
    fs::remove_dir_all(&project_path)
        .map_err(|e| format!("Failed to delete permanently: {}", e))?;

    Ok(())
}
```

#### list_trash

```rust
#[command]
pub async fn list_trash(app: AppHandle) -> Result<Vec<TrashedProject>, String> {
    let base_path = get_base_path_from_store(&app);
    let trash_path = base_path.join(".trash");

    if !trash_path.exists() {
        return Ok(Vec::new());
    }

    let mut projects = Vec::new();
    let entries = fs::read_dir(&trash_path)
        .map_err(|e| format!("Failed to read trash directory: {}", e))?;

    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();

        if path.is_dir() {
            if let Some(dir_name) = path.file_name().and_then(|n| n.to_str()) {
                if dir_name.starts_with("session_") {
                    match extract_trashed_project_info(&path) {
                        Ok(project) => projects.push(project),
                        Err(e) => eprintln!("Failed to extract trashed project info: {}", e),
                    }
                }
            }
        }
    }

    // 削除日時の降順でソート
    projects.sort_by(|a, b| b.deleted_at.cmp(&a.deleted_at));

    Ok(projects)
}
```

#### empty_trash

```rust
#[command]
pub async fn empty_trash(app: AppHandle) -> Result<(), String> {
    let base_path = get_base_path_from_store(&app);
    let trash_path = base_path.join(".trash");

    if !trash_path.exists() {
        return Ok(());
    }

    let entries = fs::read_dir(&trash_path)
        .map_err(|e| format!("Failed to read trash directory: {}", e))?;

    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();

        if path.is_dir() {
            fs::remove_dir_all(&path)
                .map_err(|e| format!("Failed to delete project: {}", e))?;
        }
    }

    Ok(())
}
```

### 2. データモデル

#### TrashMetadata

```rust
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TrashMetadata {
    pub deleted_at: String,
    pub deleted_from: String,
    pub original_path: String,
}
```

#### TrashedProject

```rust
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TrashedProject {
    pub session_id: String,
    pub name: String,
    pub deleted_at: String,
    pub thumbnail_path: String,
    pub frame_count: usize,
    pub duration: f64,
}
```

#### extract_trashed_project_info

```rust
fn extract_trashed_project_info(session_path: &PathBuf) -> Result<TrashedProject, String> {
    let session_id = session_path
        .file_name()
        .and_then(|n| n.to_str())
        .ok_or("Invalid session directory name")?
        .to_string();

    // プロジェクト名を読み込み
    let name = load_project_name(session_path, &session_id);

    // メタデータを読み込み
    let metadata_path = session_path.join("flowscriber").join(".trash_metadata.json");
    let deleted_at = if metadata_path.exists() {
        let content = fs::read_to_string(&metadata_path)
            .map_err(|e| format!("Failed to read metadata: {}", e))?;
        let metadata: TrashMetadata = serde_json::from_str(&content)
            .map_err(|e| format!("Failed to parse metadata: {}", e))?;
        metadata.deleted_at
    } else {
        // メタデータがない場合はディレクトリの変更日時を使用
        let metadata = fs::metadata(session_path)
            .map_err(|e| format!("Failed to get metadata: {}", e))?;
        let modified: DateTime<Utc> = metadata.modified()
            .map_err(|e| format!("Failed to get modified time: {}", e))?
            .into();
        modified.to_rfc3339()
    };

    // サムネイル、フレーム数、期間を取得
    let thumbnail_path = find_first_thumbnail(session_path).unwrap_or_default();
    let (frame_count, duration) = get_session_stats(session_path).unwrap_or((0, 0.0));

    Ok(TrashedProject {
        session_id,
        name,
        deleted_at,
        thumbnail_path,
        frame_count,
        duration,
    })
}
```

### 3. 既存コマンドの変更

#### delete_project

```rust
#[command(rename_all = "camelCase")]
pub async fn delete_project(session_id: String, app: AppHandle) -> Result<(), String> {
    // 内部的にmove_to_trashを呼ぶ
    move_to_trash(session_id, app).await
}
```

#### list_projects

```rust
#[command]
pub async fn list_projects(app: AppHandle) -> Result<Vec<Project>, String> {
    let base_path = get_base_path_from_store(&app);

    if !base_path.exists() {
        return Ok(Vec::new());
    }

    let mut projects = Vec::new();
    let entries = fs::read_dir(&base_path)
        .map_err(|e| format!("Failed to read directory: {}", e))?;

    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();

        if path.is_dir() {
            if let Some(dir_name) = path.file_name().and_then(|n| n.to_str()) {
                // .trash/ディレクトリを除外
                if dir_name.starts_with("session_") && dir_name != ".trash" {
                    match extract_project_info(&path) {
                        Ok(project) => projects.push(project),
                        Err(e) => eprintln!("Failed to extract project info: {}", e),
                    }
                }
            }
        }
    }

    projects.sort_by(|a, b| b.created_at.cmp(&a.created_at));
    Ok(projects)
}
```

---

## Frontend Design (React/TypeScript)

### 1. SearchProjectsModal

#### State管理

```typescript
const [activeTab, setActiveTab] = useState<'all' | 'trash'>('all');
const [trashedProjects, setTrashedProjects] = useState<TrashedProject[]>([]);
const [trashCount, setTrashCount] = useState(0);
const [undoSessionId, setUndoSessionId] = useState<string | null>(null);
const [undoTimeoutId, setUndoTimeoutId] = useState<NodeJS.Timeout | null>(null);
```

#### タブUI

```tsx
<div className="flex gap-2 border-b border-white/10 px-6">
  <button
    onClick={() => setActiveTab('all')}
    className={`
      px-4 py-2 text-sm font-medium transition-colors
      ${activeTab === 'all' 
        ? 'text-accent border-b-2 border-accent' 
        : 'text-text-secondary hover:text-text-primary'}
    `}
  >
    All Projects
  </button>
  <button
    onClick={() => setActiveTab('trash')}
    className={`
      px-4 py-2 text-sm font-medium transition-colors
      ${activeTab === 'trash' 
        ? 'text-accent border-b-2 border-accent' 
        : 'text-text-secondary hover:text-text-primary'}
    `}
  >
    Trash {trashCount > 0 && `(${trashCount})`}
  </button>
</div>
```

#### 削除処理（Undo付き）

```typescript
const handleDelete = async (sessionId: string) => {
  // 既存のUndoタイムアウトをクリア
  if (undoTimeoutId) {
    clearTimeout(undoTimeoutId);
  }

  // UIから即座に削除（楽観的更新）
  setProjects(prev => prev.filter(p => p.sessionId !== sessionId));

  // Undo状態を設定
  setUndoSessionId(sessionId);

  // 5秒後に実際の削除を実行
  const timeoutId = setTimeout(async () => {
    try {
      await invoke('move_to_trash', { sessionId });
      await loadTrashCount();
      setUndoSessionId(null);
    } catch (err) {
      console.error('Failed to move to trash:', err);
      // エラー時は元に戻す
      await refresh();
    }
  }, 5000);

  setUndoTimeoutId(timeoutId);
};

const handleUndo = async () => {
  if (!undoSessionId || !undoTimeoutId) return;

  // タイムアウトをキャンセル
  clearTimeout(undoTimeoutId);
  setUndoTimeoutId(null);

  // プロジェクト一覧を再読み込み
  await refresh();
  setUndoSessionId(null);
};
```

#### Trashタブの読み込み

```typescript
const loadTrash = async () => {
  try {
    const result = await invoke<TrashedProject[]>('list_trash');
    setTrashedProjects(result);
    setTrashCount(result.length);
  } catch (err) {
    console.error('Failed to load trash:', err);
  }
};

useEffect(() => {
  if (activeTab === 'trash') {
    loadTrash();
  }
}, [activeTab]);
```

#### 復元処理

```typescript
const handleRestore = async (sessionId: string) => {
  try {
    await invoke('restore_from_trash', { sessionId });
    await loadTrash();
    await refresh(); // All Projectsを更新
  } catch (err) {
    console.error('Failed to restore:', err);
    // エラートースト表示
  }
};
```

#### 完全削除処理

```typescript
const handleDeletePermanently = async (sessionId: string) => {
  const confirmed = await showConfirmDialog({
    title: 'Delete permanently?',
    message: 'This cannot be undone.',
    confirmText: 'Delete Forever',
    confirmStyle: 'danger',
  });

  if (!confirmed) return;

  try {
    await invoke('delete_permanently', { sessionId });
    await loadTrash();
  } catch (err) {
    console.error('Failed to delete permanently:', err);
    // エラートースト表示
  }
};
```

#### Empty Trash処理

```typescript
const handleEmptyTrash = async () => {
  const confirmed = await showConfirmDialog({
    title: 'Empty trash?',
    message: `All ${trashCount} items will be permanently deleted.`,
    confirmText: 'Empty Trash',
    confirmStyle: 'danger',
  });

  if (!confirmed) return;

  try {
    await invoke('empty_trash');
    await loadTrash();
  } catch (err) {
    console.error('Failed to empty trash:', err);
    // エラートースト表示
  }
};
```

---

**Created**: 2025-11-12

### 2. EmptyState

#### ゴミ箱アイコンの追加

```tsx
<div className="flex items-center justify-between px-8 py-4">
  <h1 className="text-4xl font-bold">FlowScriber</h1>
  
  {/* ゴミ箱アイコン */}
  <button
    onClick={() => openSearchModal('trash')}
    className="relative text-text-secondary hover:text-text-primary transition-colors"
  >
    <Trash2 className="w-5 h-5" />
    {trashCount > 0 && (
      <span className="absolute -top-1 -right-1 bg-status-error text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
        {trashCount}
      </span>
    )}
  </button>
</div>
```

#### 削除処理（Undo付き）

```typescript
const handleDelete = async (sessionId: string) => {
  // 既存のUndoタイムアウトをクリア
  if (undoTimeoutId) {
    clearTimeout(undoTimeoutId);
  }

  // UIから即座に削除（楽観的更新）
  setProjects(prev => prev.filter(p => p.sessionId !== sessionId));

  // Undo状態を設定
  setUndoSessionId(sessionId);

  // 5秒後に実際の削除を実行
  const timeoutId = setTimeout(async () => {
    try {
      await invoke('move_to_trash', { sessionId });
      await loadTrashCount();
      setUndoSessionId(null);
    } catch (err) {
      console.error('Failed to move to trash:', err);
      // エラー時は元に戻す
      await refresh();
    }
  }, 5000);

  setUndoTimeoutId(timeoutId);
};

const handleUndo = async () => {
  if (!undoSessionId || !undoTimeoutId) return;

  // タイムアウトをキャンセル
  clearTimeout(undoTimeoutId);
  setUndoTimeoutId(null);

  // プロジェクト一覧を再読み込み
  await refresh();
  setUndoSessionId(null);
};
```

#### SearchModalを開く

```typescript
const openSearchModal = (tab: 'all' | 'trash' = 'all') => {
  setSearchModalOpen(true);
  setSearchModalInitialTab(tab);
};
```

### 3. ProjectCard

#### Props拡張

```typescript
interface ProjectCardProps {
  project: Project | TrashedProject;
  index: number;
  onClick: () => void;
  onDelete?: () => void;
  onRename?: (newName: string) => void;
  isSelected?: boolean;
  highlightText?: string;
  
  // Trash対応
  isTrash?: boolean;
  onRestore?: () => void;
  onDeletePermanently?: () => void;
}
```

#### Trash対応のUI

```tsx
export default function ProjectCard({
  project,
  index,
  onClick,
  onDelete,
  onRename,
  isSelected = false,
  highlightText = '',
  isTrash = false,
  onRestore,
  onDeletePermanently,
}: ProjectCardProps) {
  // ...

  return (
    <Card
      className={/* ... */}
      onClick={isTrash ? undefined : onClick} // Trashの場合はクリック無効
    >
      {/* 通常の削除ボタン（Trashでない場合のみ） */}
      {!isTrash && onDelete && (
        <button
          className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}

      {/* Trashの場合のボタン */}
      {isTrash && (
        <div className="absolute top-2 right-2 z-20 flex gap-2 opacity-0 group-hover:opacity-100">
          {onRestore && (
            <button
              className="bg-status-success/90 hover:bg-status-success text-white rounded-lg p-2"
              onClick={(e) => {
                e.stopPropagation();
                onRestore();
              }}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          {onDeletePermanently && (
            <button
              className="bg-status-error/90 hover:bg-status-error text-white rounded-lg p-2"
              onClick={(e) => {
                e.stopPropagation();
                onDeletePermanently();
              }}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* サムネイル */}
      <div className="relative aspect-video overflow-hidden rounded-t-lg bg-white/5">
        {/* Trashの場合はオーバーレイを表示しない */}
        {!isTrash && (
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100">
            <Play className="w-12 h-12 text-white" />
          </div>
        )}
        {/* ... */}
      </div>

      {/* ... */}
    </Card>
  );
}
```

---

## UI Components

### 1. ConfirmDialog

```tsx
interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  confirmStyle?: 'default' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText,
  confirmStyle = 'default',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      
      <div className="relative bg-background border border-white/10 rounded-lg p-6 max-w-md">
        <h3 className="text-xl font-semibold text-text-primary mb-2">
          {title}
        </h3>
        <p className="text-text-secondary mb-6">
          {message}
        </p>
        
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`
              px-4 py-2 rounded-lg font-medium
              ${confirmStyle === 'danger'
                ? 'bg-status-error hover:bg-status-error/90 text-white'
                : 'bg-accent hover:bg-accent/90 text-white'}
            `}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
```

### 2. Toast（Undo付き）

```tsx
interface UndoToastProps {
  message: string;
  onUndo: () => void;
  onClose: () => void;
}

export function UndoToast({ message, onUndo, onClose }: UndoToastProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60]"
    >
      <div className="bg-background border border-white/10 rounded-lg shadow-xl px-6 py-4 flex items-center gap-4">
        <p className="text-text-primary">{message}</p>
        <button
          onClick={onUndo}
          className="text-accent hover:text-accent/80 font-medium transition-colors"
        >
          Undo
        </button>
        <button
          onClick={onClose}
          className="text-text-tertiary hover:text-text-secondary"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
```

---

## Animation Design

### 1. 削除時のフェードアウト

```tsx
<motion.div
  initial={{ opacity: 1, scale: 1 }}
  exit={{ opacity: 0, scale: 0.9 }}
  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
>
  <ProjectCard {...props} />
</motion.div>
```

### 2. 復元時のフェードイン

```tsx
<motion.div
  initial={{ opacity: 0, scale: 0.9 }}
  animate={{ opacity: 1, scale: 1 }}
  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
>
  <ProjectCard {...props} />
</motion.div>
```

### 3. タブ切り替え

```tsx
<AnimatePresence mode="wait">
  {activeTab === 'all' ? (
    <motion.div
      key="all"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.2 }}
    >
      {/* All Projects content */}
    </motion.div>
  ) : (
    <motion.div
      key="trash"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
    >
      {/* Trash content */}
    </motion.div>
  )}
</AnimatePresence>
```

---

## Error Handling

### 1. ゴミ箱への移動失敗

```typescript
try {
  await invoke('move_to_trash', { sessionId });
} catch (err) {
  showErrorToast(`Failed to move to trash: ${err}`);
  // UIを元に戻す
  await refresh();
}
```

### 2. 復元失敗（同名プロジェクト存在）

```typescript
try {
  await invoke('restore_from_trash', { sessionId });
} catch (err) {
  if (err.includes('already exists')) {
    const action = await showConflictDialog({
      title: 'Project already exists',
      message: 'A project with this name already exists.',
      options: ['Replace', 'Keep Both', 'Cancel'],
    });
    
    if (action === 'Replace') {
      // 既存を削除して復元
      await invoke('delete_project', { sessionId });
      await invoke('restore_from_trash', { sessionId });
    } else if (action === 'Keep Both') {
      // リネームして復元
      const newName = generateUniqueName(project.name);
      await invoke('restore_from_trash', { sessionId });
      await invoke('rename_project', { sessionId, newName });
    }
  } else {
    showErrorToast(`Failed to restore: ${err}`);
  }
}
```

### 3. 完全削除失敗

```typescript
try {
  await invoke('delete_permanently', { sessionId });
} catch (err) {
  showErrorToast(`Cannot delete: ${err}`);
}
```

---

## Performance Optimization

### 1. 楽観的更新

削除時にUIを即座に更新し、バックエンド処理は非同期で実行：

```typescript
// UIを即座に更新
setProjects(prev => prev.filter(p => p.sessionId !== sessionId));

// バックエンド処理は非同期
setTimeout(async () => {
  await invoke('move_to_trash', { sessionId });
}, 5000);
```

### 2. 遅延読み込み

Trashタブを開いたときのみゴミ箱を読み込む：

```typescript
useEffect(() => {
  if (activeTab === 'trash') {
    loadTrash();
  }
}, [activeTab]);
```

### 3. サムネイルの遅延ロード

```tsx
<img
  src={convertFileSrc(project.thumbnailPath)}
  loading="lazy"
  alt={project.name}
/>
```

---

## Testing Strategy

### 1. ユニットテスト（Rust）

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_move_to_trash() {
        // テストケース
    }

    #[test]
    fn test_restore_from_trash() {
        // テストケース
    }

    #[test]
    fn test_delete_permanently() {
        // テストケース
    }
}
```

### 2. 統合テスト（E2E）

- プロジェクトを削除→ゴミ箱に移動
- Undoで復元
- ゴミ箱から復元
- 完全削除
- Empty Trash

---

**Created**: 2025-11-12
