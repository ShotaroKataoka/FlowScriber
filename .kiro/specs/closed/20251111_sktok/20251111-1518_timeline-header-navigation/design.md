# Design: TimelineCanvas Header Navigation & Project Name Editing

**Related SPECs**: timeline-header-navigation

## Architecture

### Component Structure

```
TimelineCanvas
├─ Header (新規追加)
│  ├─ BackButton
│  └─ ProjectNameEditor
│
├─ Video Preview Area (既存)
├─ Seekbar (既存)
├─ Playback Controls (既存)
└─ Frame List (既存)
```

### Data Flow

```
TimelineCanvas
  ↓ sessionId
useProjects hook
  ↓ renameProject()
Backend (Tauri)
  ↓ 保存
Session metadata
```

## Component Design

### 1. Header Component

**新規コンポーネント**: `TimelineHeader.tsx`（または既存TimelineCanvas内に実装）

**Props**:
```typescript
interface TimelineHeaderProps {
  sessionId: string;
  projectName: string;
  onBack: () => void;
  onRename: (newName: string) => Promise<void>;
}
```

**レイアウト**:
```tsx
<div className="flex items-center justify-between px-6 py-4 border-b border-border">
  <BackButton onClick={onBack} />
  <ProjectNameEditor 
    name={projectName} 
    onRename={onRename} 
  />
  <div className="w-32" /> {/* Spacer for centering */}
</div>
```

### 2. BackButton Component

**実装**: インラインまたは小さなコンポーネント

```tsx
<button
  onClick={onBack}
  className="
    flex items-center gap-2 px-3 py-2
    text-text-secondary hover:text-text-primary
    hover:bg-surface-hover
    rounded-lg
    transition-colors
  "
>
  <ChevronLeft size={20} />
  <span className="text-sm font-medium">Back to Projects</span>
</button>
```

### 3. ProjectNameEditor Component

**状態管理**:
```typescript
const [isEditing, setIsEditing] = useState(false);
const [editValue, setEditValue] = useState(name);
const inputRef = useRef<HTMLInputElement>(null);
```

**表示モード**:
```tsx
<button
  onClick={() => setIsEditing(true)}
  className="
    px-3 py-2
    text-xl font-semibold text-text-primary
    hover:bg-surface-hover
    rounded-lg
    transition-colors
    cursor-text
  "
>
  {name}
</button>
```

**編集モード**:
```tsx
<input
  ref={inputRef}
  value={editValue}
  onChange={(e) => setEditValue(e.target.value)}
  onBlur={handleSave}
  onKeyDown={(e) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') handleCancel();
  }}
  className="
    px-3 py-2
    text-xl font-semibold text-text-primary
    bg-surface-hover
    border-2 border-accent
    rounded-lg
    outline-none
  "
  autoFocus
/>
```

**保存ロジック**:
```typescript
const handleSave = async () => {
  const trimmed = editValue.trim();
  if (trimmed && trimmed !== name) {
    await onRename(trimmed);
  }
  setIsEditing(false);
  setEditValue(name);
};

const handleCancel = () => {
  setIsEditing(false);
  setEditValue(name);
};
```

## Integration with Existing Code

### TimelineCanvas Props 拡張

```typescript
interface TimelineCanvasProps {
  sessionId: string | null;
  onRecordingComplete: () => void;
  onBack: () => void; // 新規追加
  setCommandCallbacks?: (...) => void;
}
```

### App.tsx での統合

```typescript
// EmptyStateから渡されたsessionIdを保持
const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

// TimelineCanvasに渡すコールバック
const handleBackToProjects = () => {
  setCurrentSessionId(null);
  // EmptyStateに戻る
};

<TimelineCanvas
  sessionId={currentSessionId}
  onBack={handleBackToProjects}
  // ...
/>
```

### useProjects Hook の利用

既存の`useProjects`フックから`renameProject`関数を取得：

```typescript
const { renameProject } = useProjects();

const handleRename = async (newName: string) => {
  if (sessionId) {
    await renameProject(sessionId, newName);
  }
};
```

## UI/UX Details

### ホバー状態

- **BackButton**: 背景色が薄く変化、テキスト色が濃くなる
- **ProjectName**: 背景色が薄く変化、カーソルがテキスト入力カーソルに変化

### フォーカス状態

- **編集モード**: 入力フィールドに青い枠線（border-accent）
- **自動フォーカス**: 編集モードに入ったら即座に入力可能

### エラーハンドリング

- **名前変更失敗**: Toastで通知、元の名前に戻す
- **空文字列**: 保存せず元の名前に戻す

### アクセシビリティ

- **キーボード操作**: Tab、Enter、Escapeで操作可能
- **ARIA属性**: 適切なrole、aria-labelを設定

## Styling

### Tailwind Classes

既存のデザインシステムに従う：

- **色**: `text-text-primary`, `text-text-secondary`, `bg-surface-hover`
- **間隔**: `px-6 py-4`, `gap-2`
- **角丸**: `rounded-lg`
- **トランジション**: `transition-colors`

### レスポンシブ

```tsx
<div className="hidden sm:flex items-center gap-2">
  <ChevronLeft size={20} />
  <span>Back to Projects</span>
</div>
<div className="sm:hidden">
  <ChevronLeft size={20} />
</div>
```

## Testing Considerations

### 手動テスト項目

1. **戻るボタン**
   - クリックでEmptyStateに遷移
   - 編集内容が保存されている

2. **プロジェクト名表示**
   - 正しい名前が表示される
   - 長い名前の場合の表示

3. **プロジェクト名編集**
   - クリックで編集モード
   - Enter で保存
   - Escape でキャンセル
   - Blur で保存
   - 空文字列の処理

4. **エラーケース**
   - 名前変更失敗時の挙動

---
**Created**: 2025-11-11
