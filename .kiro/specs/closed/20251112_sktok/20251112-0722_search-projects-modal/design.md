# Design: Search Projects Modal with Fuzzy Search

**Related SPECs**: search-projects-modal

## Architecture Overview

### Component Structure

```
CommandPalette (既存)
  ↓ "Search Projects" 選択
SearchProjectsModal (新規)
  ├── Header
  │   ├── BackButton
  │   └── SearchInput
  ├── ProjectGrid
  │   └── ProjectCard (既存コンポーネント再利用)
  └── Footer
      └── ResultCount
```

### Data Flow

```
1. User: Cmd+K → "Search Projects"
   ↓
2. CommandPalette: SearchProjectsModal を開く
   ↓
3. SearchProjectsModal: useProjects() でプロジェクト一覧取得
   ↓
4. User: 検索キーワード入力
   ↓
5. useProjects: fuse.js でファジー検索
   ↓
6. SearchProjectsModal: 検索結果を表示（ハイライト付き）
   ↓
7. User: カードクリック
   ↓
8. App: TimelineCanvas に遷移
```

## Component Design

### 1. SearchProjectsModal

**責務:**
- モーダルの表示/非表示制御
- 検索入力の管理
- キーボード操作の処理
- アニメーション制御

**Props:**
```typescript
interface SearchProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectSelect: (sessionId: string) => void;
}
```

**State:**
```typescript
const [searchQuery, setSearchQuery] = useState('');
const [selectedIndex, setSelectedIndex] = useState(0); // キーボード操作用
const [deletedProjects, setDeletedProjects] = useState<Set<string>>(new Set());
const [showUndo, setShowUndo] = useState(false);
const [undoProjectId, setUndoProjectId] = useState<string | null>(null);
```

**Hooks:**
```typescript
const { 
  projects, 
  totalProjects, 
  isLoading, 
  deleteProject, 
  renameProject 
} = useProjects(searchQuery); // ファジー検索付き
```

**Layout:**
```tsx
<Dialog open={isOpen} onOpenChange={onClose}>
  {/* Overlay */}
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
  
  {/* Modal */}
  <div className="fixed inset-0 flex items-center justify-center p-8">
    <div className="w-[90%] max-w-7xl h-[85vh] bg-background border border-white/10 rounded-2xl overflow-hidden">
      {/* Header */}
      <Header />
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <LoadingState />
        ) : projects.length === 0 ? (
          <EmptyState searchQuery={searchQuery} />
        ) : (
          <ProjectGrid projects={projects} selectedIndex={selectedIndex} />
        )}
      </div>
      
      {/* Footer */}
      <Footer totalProjects={totalProjects} filteredCount={projects.length} />
    </div>
  </div>
  
  {/* Undo Toast */}
  {showUndo && <UndoToast onUndo={handleUndo} />}
</Dialog>
```

### 2. Header

**責務:**
- 検索入力欄の表示
- Backボタンの表示

**Layout:**
```tsx
<div className="flex items-center gap-4 px-6 py-4 border-b border-white/10">
  {/* Back Button */}
  <button
    onClick={onBack}
    className="flex items-center gap-2 text-text-secondary hover:text-text-primary"
  >
    <ChevronLeft className="w-4 h-4" />
    <span className="text-sm">Back to Commands</span>
  </button>
  
  {/* Search Input */}
  <div className="flex-1 relative">
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary" />
    <input
      ref={searchInputRef}
      type="text"
      placeholder="Search projects..."
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg"
      autoFocus
    />
  </div>
</div>
```

### 3. ProjectGrid

**責務:**
- プロジェクトカードのグリッド表示
- スタッガーアニメーション
- キーボード選択のハイライト

**Layout:**
```tsx
<div className="grid grid-cols-4 gap-4">
  {projects.map((project, index) => (
    <motion.div
      key={project.sessionId}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        delay: Math.min(index * 0.03, 0.3), // 最大10枚まで
        duration: 0.3,
        ease: [0.16, 1, 0.3, 1] // ease-out-expo
      }}
    >
      <ProjectCard
        project={project}
        index={index}
        isSelected={index === selectedIndex}
        highlightText={searchQuery}
        onClick={() => onProjectSelect(project.sessionId)}
        onDelete={() => handleDelete(project.sessionId)}
        onRename={(newName) => renameProject(project.sessionId, newName)}
      />
    </motion.div>
  ))}
</div>
```

### 4. ProjectCard (既存コンポーネント拡張)

**追加Props:**
```typescript
interface ProjectCardProps {
  // 既存
  project: Project;
  index: number;
  onClick: () => void;
  onDelete: () => void;
  onRename: (newName: string) => void;
  
  // 新規追加
  isSelected?: boolean;        // キーボード選択時のハイライト
  highlightText?: string;      // 検索キーワードのハイライト
}
```

**ハイライト表示:**
```tsx
// 名前のハイライト
<h3 className="text-text-primary font-medium">
  {highlightText ? (
    <HighlightedText text={project.name} highlight={highlightText} />
  ) : (
    project.name
  )}
</h3>
```

**選択時のスタイル:**
```tsx
<Card
  className={cn(
    "group relative overflow-hidden cursor-pointer",
    isSelected && "ring-2 ring-accent ring-offset-2 ring-offset-background"
  )}
>
```

### 5. HighlightedText (新規ユーティリティ)

**責務:**
- 検索キーワードを文字列内でハイライト表示

**実装:**
```tsx
interface HighlightedTextProps {
  text: string;
  highlight: string;
}

export function HighlightedText({ text, highlight }: HighlightedTextProps) {
  if (!highlight.trim()) {
    return <>{text}</>;
  }

  const regex = new RegExp(`(${escapeRegExp(highlight)})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-accent/20 text-accent font-semibold">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}
```

### 6. EmptyState

**責務:**
- 検索結果0件時の表示
- 検索のヒント表示

**Layout:**
```tsx
<div className="flex flex-col items-center justify-center py-20 text-center">
  <Search className="w-16 h-16 text-text-tertiary mb-4 opacity-50" />
  <h3 className="text-xl font-semibold text-text-primary mb-2">
    No projects found
  </h3>
  {searchQuery && (
    <p className="text-text-secondary mb-6">
      No results for "{searchQuery}"
    </p>
  )}
  <div className="text-sm text-text-tertiary space-y-2">
    <p className="font-medium mb-3">Try:</p>
    <ul className="space-y-1 text-left">
      <li>• "handson" for tutorials</li>
      <li>• "2025-11" for recent ones</li>
      <li>• "aws" for cloud projects</li>
    </ul>
  </div>
</div>
```

### 7. Footer

**責務:**
- 検索結果数の表示

**Layout:**
```tsx
<div className="px-6 py-3 border-t border-white/10 bg-white/5">
  <p className="text-sm text-text-secondary">
    Showing {filteredCount} of {totalProjects} projects
  </p>
</div>
```

### 8. UndoToast

**責務:**
- 削除後のアンドゥ機能

**Layout:**
```tsx
<motion.div
  initial={{ opacity: 0, y: 50 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: 50 }}
  className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
>
  <div className="bg-background border border-white/10 rounded-lg shadow-xl px-6 py-4 flex items-center gap-4">
    <p className="text-text-primary">Project deleted</p>
    <button
      onClick={onUndo}
      className="text-accent hover:text-accent/80 font-medium"
    >
      Undo
    </button>
  </div>
</motion.div>
```

## Hook Design

### useProjects (拡張)

**既存機能:**
- プロジェクト一覧取得
- 削除、名前変更

**新規追加:**
- ファジー検索機能
- 日付フォーマット

**実装:**
```typescript
import Fuse from 'fuse.js';

export function useProjects(searchQuery?: string) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // プロジェクト一覧取得
  const loadProjects = async () => {
    try {
      setIsLoading(true);
      const result = await invoke<Project[]>('list_projects');
      
      // 日付フォーマットを追加
      const projectsWithFormattedDate = result.map(p => ({
        ...p,
        formattedDate: formatDate(p.createdAt),           // "2025-11-11"
        formattedDateTime: formatDateTime(p.createdAt),   // "2025-11-11 06:20"
      }));
      
      setProjects(projectsWithFormattedDate);
    } catch (err) {
      setError(err as string);
    } finally {
      setIsLoading(false);
    }
  };

  // ファジー検索
  const filteredProjects = useMemo(() => {
    if (!searchQuery || searchQuery.trim() === '') {
      return projects;
    }

    const fuse = new Fuse(projects, {
      keys: [
        { name: 'name', weight: 0.7 },
        { name: 'formattedDate', weight: 0.2 },
        { name: 'formattedDateTime', weight: 0.1 },
      ],
      threshold: 0.4,
      ignoreLocation: true,
      minMatchCharLength: 2,
    });

    return fuse.search(searchQuery).map(result => result.item);
  }, [projects, searchQuery]);

  // 削除
  const deleteProject = async (sessionId: string) => {
    await invoke('delete_project', { sessionId });
    await loadProjects();
  };

  // 名前変更
  const renameProject = async (sessionId: string, newName: string) => {
    await invoke('rename_project', { sessionId, newName });
    setProjects(prev =>
      prev.map(p =>
        p.sessionId === sessionId ? { ...p, name: newName } : p
      )
    );
  };

  useEffect(() => {
    loadProjects();
  }, []);

  return {
    projects: filteredProjects,
    totalProjects: projects.length,
    isLoading,
    error,
    refresh: loadProjects,
    deleteProject,
    renameProject,
  };
}
```

### useKeyboardNavigation (新規)

**責務:**
- キーボード操作の処理

**実装:**
```typescript
export function useKeyboardNavigation(
  projects: Project[],
  onSelect: (sessionId: string) => void,
  onClose: () => void
) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => Math.max(0, prev - 4)); // 1行上
          break;
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => Math.min(projects.length - 1, prev + 4)); // 1行下
          break;
        case 'ArrowLeft':
          e.preventDefault();
          setSelectedIndex(prev => Math.max(0, prev - 1));
          break;
        case 'ArrowRight':
          e.preventDefault();
          setSelectedIndex(prev => Math.min(projects.length - 1, prev + 1));
          break;
        case 'Enter':
          e.preventDefault();
          if (projects[selectedIndex]) {
            onSelect(projects[selectedIndex].sessionId);
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [projects, selectedIndex, onSelect, onClose]);

  return { selectedIndex, setSelectedIndex };
}
```

## Animation Design

### モーダル登場アニメーション

**Framer Motion:**
```tsx
<motion.div
  initial={{ opacity: 0, scale: 0.95 }}
  animate={{ opacity: 1, scale: 1 }}
  exit={{ opacity: 0, scale: 0.95 }}
  transition={{ 
    duration: 0.2, 
    ease: [0.16, 1, 0.3, 1] // ease-out-expo
  }}
>
```

**背景ブラー:**
```tsx
<motion.div
  initial={{ backdropFilter: 'blur(0px)' }}
  animate={{ backdropFilter: 'blur(20px)' }}
  transition={{ duration: 0.2 }}
  className="fixed inset-0 bg-black/50"
/>
```

### カードスタッガーアニメーション

```tsx
{projects.map((project, index) => (
  <motion.div
    key={project.sessionId}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ 
      delay: Math.min(index * 0.03, 0.3), // 最大10枚まで
      duration: 0.3,
      ease: [0.16, 1, 0.3, 1]
    }}
  >
```

### カードホバーアニメーション

```css
.project-card {
  transition: all 300ms cubic-bezier(0.16, 1, 0.3, 1);
}

.project-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 40px rgba(255, 107, 0, 0.3);
}

.project-card:hover .thumbnail {
  transform: scale(1.05);
}
```

## File Structure

```
poc-tauri/
├── package.json                          # fuse.js, framer-motion追加
└── src/
    ├── components/
    │   ├── CommandPalette/
    │   │   ├── CommandPalette.tsx        # 既存
    │   │   ├── SearchProjectsModal.tsx   # 新規（メインモーダル）
    │   │   └── commands.ts               # 既存（Search Projects実装）
    │   └── common/
    │       ├── ProjectCard.tsx           # 既存（isSelected, highlightText追加）
    │       └── HighlightedText.tsx       # 新規（ハイライト機能）
    ├── hooks/
    │   ├── useProjects.ts                # 既存（ファジー検索追加）
    │   └── useKeyboardNavigation.ts      # 新規（キーボード操作）
    └── utils/
        └── format.ts                     # 既存（formatDate, formatDateTime追加）
```

## Dependencies

**新規追加:**
```json
{
  "dependencies": {
    "fuse.js": "^7.0.0",
    "framer-motion": "^11.0.0"  // 既存の場合はスキップ
  }
}
```

## Performance Considerations

### 検索デバウンス

```typescript
const [searchQuery, setSearchQuery] = useState('');
const debouncedSearchQuery = useDebounce(searchQuery, 150);

// useDebounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

### スタッガーアニメーションの制限

```typescript
// 最大10枚までスタッガー、それ以降は即座に表示
delay: Math.min(index * 0.03, 0.3)
```

### メモ化

```typescript
// ファジー検索結果をメモ化
const filteredProjects = useMemo(() => {
  // 検索ロジック
}, [projects, searchQuery]);
```

## Accessibility

### ARIA属性

```tsx
<div
  role="dialog"
  aria-label="Search all projects"
  aria-modal="true"
>
  <input
    aria-label="Search projects by name or date"
    aria-describedby="search-hint"
  />
  <div
    role="grid"
    aria-label="Project list"
    aria-rowcount={projects.length}
  >
    <div
      role="gridcell"
      aria-label={`Project: ${project.name}, created on ${project.formattedDate}`}
      aria-selected={isSelected}
    >
```

### キーボードフォーカス

```css
.focus-visible\:ring-2:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
```

### スクリーンリーダー

```tsx
<div aria-live="polite" aria-atomic="true" className="sr-only">
  {`Showing ${filteredCount} of ${totalProjects} projects`}
</div>
```

---
**Created**: 2025-11-12
