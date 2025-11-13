# Design: プロジェクト名編集のUI即時反映修正

## Architecture

### フロントエンド設計

#### SearchProjectsModal
```typescript
// All Projectsタブ用
const handleRenameProject = async (sessionId: string, newName: string) => {
  try {
    await renameProject(sessionId, newName);
    setAllProjects(prev => 
      prev.map(p => p.sessionId === sessionId ? { ...p, name: newName } : p)
    );
  } catch (err) {
    console.error('Failed to rename project:', err);
  }
};

// Trashタブ用
const handleRenameTrashProject = async (sessionId: string, newName: string) => {
  try {
    await invoke('rename_project', { sessionId, newName });
    setTrashedProjects(prev =>
      prev.map(p => p.sessionId === sessionId ? { ...p, name: newName } : p)
    );
  } catch (err) {
    console.error('Failed to rename trash project:', err);
  }
};
```

### バックエンド設計

#### rename_projectコマンド
```rust
pub async fn rename_project(session_id: String, new_name: String, app: AppHandle) -> Result<(), String> {
    let base_path = get_base_path_from_store(&app);
    let session_path = base_path.join(&session_id);
    
    // Check trash directory if not found in base path
    let session_path = if session_path.exists() {
        session_path
    } else {
        let trash_path = base_path.join("trash").join(&session_id);
        if !trash_path.exists() {
            return Err(format!("Project not found: {}", session_id));
        }
        trash_path
    };
    
    // ... rest of the logic
}
```

## Data Flow

### All Projectsタブ
1. ユーザーが名前編集
2. handleRenameProject呼び出し
3. renameProject（useProjectsフック経由）実行
4. 成功後、allProjects状態を即座に更新
5. UIに即座に反映

### Trashタブ
1. ユーザーが名前編集
2. handleRenameTrashProject呼び出し
3. rename_projectコマンドを直接invoke
4. バックエンドがtrashディレクトリをチェック
5. 成功後、trashedProjects状態を即座に更新
6. UIに即座に反映

## Error Handling
- try-catchでエラーをキャッチ
- コンソールにエラーログ出力
- UI状態は変更しない（エラー時）

---
**Created**: 2025-11-13
