# Requirements: 世界トップクラスのプロジェクト管理UI

**Related SPECs**: 
- 20251108-1404_migration-master-plan (Phase 3, 小SPEC-17)
- 20251108-1902_ui-redesign-world-class
- 20251108-2257_microinteractions-enhancement

## Background & Context

### User Problems

**致命的な欠陥**:
1. **過去のプロジェクトが見えない** → ユーザーは作業を再開できない
2. **単なる「開始画面」** → 価値を感じられない
3. **静的すぎる** → ワクワク感がない
4. **プロフェッショナル感が弱い** → 仕事で使う気にならない

### Current State

**EmptyState（現在）**:
- 新規録画ボタン（中央）
- 3つの機能紹介カード
- 過去のプロジェクトは表示されない

**実際のユースケース**:
- ユーザーは複数のプロジェクトを作成する
- 過去のプロジェクトを編集したい
- プロジェクトを管理したい

**既存のセッションデータ**:
```
~/Movies/FlowScriber/
├── session_20251109_080417/
│   ├── recording.mp4
│   └── flowscriber/
│       ├── clicks.json
│       ├── edits.json
│       └── thumbnails/
│           └── frame_*.png
├── session_20251109_143312/
└── ...（50件以上）
```

### Design Philosophy

**"Delightful Efficiency"** - 効率性と喜びの両立

- **Beautiful by default**: デフォルトで美しい
- **Fast by design**: 設計段階から高速
- **Intuitive interactions**: 直感的なインタラクション
- **Surprising details**: 驚きのディテール

### Reference Apps

- **Linear**: 高速、美しいダークモード、キーボードファースト
- **Notion**: グリッドレイアウト、スムーズなインタラクション
- **Stripe**: 洗練されたタイポグラフィ、メッシュグラデーション
- **Figma**: プロジェクト管理、サムネイルプレビュー

## Objectives

### Primary Goals

1. **過去のプロジェクトを表示** - ユーザーが作業を再開できる
2. **世界トップクラスのUI** - 初見で「すごい」と思わせる
3. **効率的なアクセス** - 最速でプロジェクトにアクセス
4. **プロフェッショナル感** - 仕事で使える信頼性

### Success Criteria

- [ ] 初見で「すごい」と思わせる
- [ ] 過去のプロジェクトが一目で分かる
- [ ] プロジェクトへのアクセスが1クリック
- [ ] すべてのインタラクションがスムーズ（60fps）
- [ ] Linear/Notion級のクオリティ

## Scope

### In Scope（Phase 1: 今回実装）

#### 1. Hero Section（上部30%）
- 大胆なタイポグラフィ（"FlowScriber"）
- キャッチコピー（"画面録画から PowerPoint を、一瞬で。"）
- Primary CTA（"+ 新規録画"ボタン、大きく目立つ）
- 動的グラデーション背景（既存のBackground利用）

#### 2. Recent Projects Grid（下部70%）
- プロジェクト一覧表示（グリッド、4列）
- 最大8件表示（パフォーマンス考慮）
- プロジェクトカード:
  - サムネイル（16:9、最初のフレーム）
  - タイトル（"Recording YYYY-MM-DD HH:MM"、編集可能）
  - 相対時刻（"2 hours ago"）
  - フレーム数（"5 frames"）
  - 再生時間（"0:45"）

#### 3. 検索・フィルター・ソート（世界レベルの必須機能）
- **検索バー**: プロジェクト名で検索
- **ソート**: 日付、名前、フレーム数
- **リアルタイムフィルタリング**

#### 4. プロジェクト管理機能
- **削除**: Hover時に削除ボタン表示、確認モーダル
- **名前編集**: インライン編集（ダブルクリック or 鉛筆アイコン）
- **削除アニメーション**: カードがフェードアウト、他のカードが詰まる

#### 5. Microinteractions（世界トップクラスの必須要素）
- **Stagger animation**: 50ms遅延、順番に表示
- **Hover effects**:
  - Lift: `translateY(-8px)`
  - Glow: `shadow-2xl + shadow-accent/30`
  - Scale: `scale(1.02)`
  - Border: `border-accent/50`
  - サムネイルズーム: `scale(1.05)`
  - オーバーレイ表示（Play icon）
  - 削除ボタン表示（opacity 0 → 1）
- **Click effects**:
  - Press: `scale(0.98)`
  - スムーズ遷移: fade + slide → TimelineCanvas

#### 6. Empty State（プロジェクトがない場合）
- 美しいイラストレーション（大きな🎬アイコン）
- 励ましのメッセージ
- 3つの機能カード（既存のものを再利用）

#### 7. プロジェクト選択
- クリックでTimelineCanvasへ遷移
- sessionIdを渡す
- スムーズなページ遷移アニメーション

### Out of Scope（Phase 2: 将来実装）

- コンテキストメニュー（右クリック）
- キーボードショートカット（Cmd+K）
- ページネーション（"View All"ボタン）
- プロジェクトのアーカイブ
- プロジェクトのタグ付け
- プロジェクトの複製

## Detailed Requirements

### R1: Hero Section

**背景**: ユーザーが最初に見る部分、印象を決定づける

**要件**:

1. **タイポグラフィ**
   - "FlowScriber": 7xl（72px）、Bold、グラデーション
   - キャッチコピー: 2xl（24px）、text-secondary
   - 中央揃え

2. **Primary CTA**
   - "+ 新規録画"ボタン
   - 大きく目立つ（px-8 py-4）
   - Accent color（AWS Orange）
   - Hover: Lift + Glow
   - Click: Scale(0.98)

3. **レイアウト**
   - 画面上部30%
   - 垂直方向中央揃え
   - 十分な余白

**実装例**:
```tsx
<div className="h-[30vh] flex flex-col items-center justify-center">
  <h1 className="text-7xl font-bold mb-4 bg-gradient-to-r from-white via-white to-accent bg-clip-text text-transparent">
    FlowScriber
  </h1>
  <p className="text-2xl text-text-secondary mb-8">
    画面録画から PowerPoint を、一瞬で。
  </p>
  <Button size="lg" onClick={handleStartRecording}>
    <Plus className="w-6 h-6 mr-2" />
    新規録画
  </Button>
</div>
```

### R2: Recent Projects Grid

**背景**: ユーザーが過去のプロジェクトにアクセスする主要な手段

**要件**:

1. **レイアウト**
   - グリッド: 4列（`grid-cols-4`）
   - Gap: 6（24px）
   - 最大8件表示
   - レスポンシブ（将来: 3列、2列）

2. **ヘッダー**
   - "Recent Projects"（左）
   - "View All →"（右、将来実装）

3. **ソート**
   - 作成日時の降順（新しい順）

4. **ローディング状態**
   - スケルトンローダー
   - 8枚のカード形状

**実装例**:
```tsx
<div className="px-8 pb-8">
  <div className="flex items-center justify-between mb-6">
    <h2 className="text-2xl font-semibold text-text-primary">
      Recent Projects
    </h2>
  </div>
  
  {isLoading ? (
    <div className="grid grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  ) : projects.length === 0 ? (
    <EmptyState />
  ) : (
    <div className="grid grid-cols-4 gap-6">
      {projects.slice(0, 8).map((project, index) => (
        <ProjectCard 
          key={project.sessionId} 
          project={project} 
          index={index}
          onClick={() => handleProjectSelect(project.sessionId)}
        />
      ))}
    </div>
  )}
</div>
```

### R3: Project Card

**背景**: プロジェクトの視覚的表現、クリック可能

**要件**:

1. **構造**
   - サムネイル（上部、16:9）
   - 情報エリア（下部）
     - タイトル（1行、truncate）
     - メタ情報（相対時刻、フレーム数、再生時間）

2. **サムネイル**
   - アスペクト比: 16:9（`aspect-video`）
   - 最初のフレーム画像
   - object-fit: cover
   - 角丸: 上部のみ（`rounded-t-lg`）

3. **情報エリア**
   - Padding: 4（16px）
   - タイトル: font-semibold、text-primary
   - メタ情報: text-sm、text-tertiary、"•"で区切り

4. **スタイル**
   - Glassmorphism: `bg-white/8`、`backdrop-blur-xl`
   - Border: `border-white/12`
   - 角丸: `rounded-xl`
   - Shadow: `shadow-lg`

**実装例**:
```tsx
<Card 
  className="
    group relative overflow-hidden cursor-pointer
    transition-all duration-300 ease-out
    hover:-translate-y-2
    hover:shadow-2xl hover:shadow-accent/30
    hover:scale-[1.02]
    hover:border-accent/50
    animate-fade-in
  "
  style={{ animationDelay: `${index * 50}ms` }}
  onClick={onClick}
>
  {/* Thumbnail */}
  <div className="relative aspect-video overflow-hidden rounded-t-lg bg-white/5">
    <img 
      src={convertFileSrc(project.thumbnailPath)}
      alt={project.name}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
    />
    {/* Overlay on hover */}
    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
      <Play className="w-12 h-12 text-white" />
    </div>
  </div>
  
  {/* Info */}
  <div className="p-4">
    <h3 className="font-semibold text-text-primary mb-1 truncate">
      {project.name}
    </h3>
    <div className="flex items-center gap-2 text-sm text-text-tertiary">
      <span>{formatRelativeTime(project.createdAt)}</span>
      <span>•</span>
      <span>{project.frameCount} frames</span>
      <span>•</span>
      <span>{formatDuration(project.duration)}</span>
    </div>
  </div>
</Card>
```

### R4: Microinteractions

**背景**: 世界トップクラスのUIには必須

**要件**:

1. **Stagger Animation**
   - 各カード: 50msずつ遅延
   - opacity: 0 → 1
   - translateY: 20px → 0
   - duration: 300ms
   - easing: ease-out

2. **Hover Effects**
   - Lift: `translateY(-8px)`
   - Glow: `shadow-2xl shadow-accent/30`
   - Scale: `scale(1.02)`
   - Border: `border-accent/50`
   - サムネイルズーム: `scale(1.05)`
   - オーバーレイ: Play icon、`bg-black/60`
   - duration: 300ms
   - easing: ease-out

3. **Click Effects**
   - Press: `scale(0.98)`
   - duration: 100ms
   - easing: ease-out

4. **Page Transition**
   - Fade out: opacity 1 → 0
   - Slide up: translateY 0 → -20px
   - duration: 200ms
   - → TimelineCanvas fade in

**CSS実装**:
```css
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 300ms ease-out forwards;
  opacity: 0;
}
```

### R5: Empty State

**背景**: プロジェクトがない場合の表示

**要件**:

1. **構造**
   - 大きなアイコン（🎬、text-9xl）
   - 見出し（"まだプロジェクトがありません"）
   - 説明文（"録画を開始して..."）
   - 3つの機能カード（既存のものを再利用）

2. **レイアウト**
   - 中央揃え
   - 垂直方向の余白: py-20
   - 最大幅: max-w-4xl

3. **アニメーション**
   - Fade in: 300ms

**実装例**:
```tsx
<div className="text-center py-20 animate-fade-in">
  <div className="text-9xl mb-8">🎬</div>
  <h2 className="text-3xl font-bold text-text-primary mb-4">
    まだプロジェクトがありません
  </h2>
  <p className="text-lg text-text-secondary mb-12 max-w-md mx-auto">
    録画を開始して、最初のプロジェクトを作成しましょう
  </p>
  
  {/* 3つの機能カード */}
  <div className="grid grid-cols-3 gap-6 max-w-3xl mx-auto">
    {/* 既存のカードを再利用 */}
  </div>
</div>
```

### R6: Backend API

**背景**: プロジェクト一覧を取得、削除、名前変更

**要件**:

1. **list_projects()**
   - 戻り値: `Vec<Project>`
   - ソート: 作成日時の降順
   - エラーハンドリング

2. **delete_project(session_id: String)**
   - セッションディレクトリを削除
   - 確認なし（フロントエンドで確認）
   - エラーハンドリング

3. **rename_project(session_id: String, new_name: String)**
   - プロジェクト名を更新
   - `flowscriber/project.json`に保存
   - エラーハンドリング

4. **Project構造**
   ```rust
   #[derive(Debug, Clone, Serialize, Deserialize)]
   pub struct Project {
       pub session_id: String,
       pub name: String,
       pub created_at: String,  // ISO 8601
       pub thumbnail_path: String,
       pub frame_count: usize,
       pub duration: f64,  // 秒
   }
   ```

5. **project.json構造**（新規）
   ```json
   {
     "name": "My Project Name"
   }
   ```

6. **実装ロジック**
   - `~/Movies/FlowScriber/`を走査
   - `session_*`ディレクトリを検出
   - 各セッションの情報を収集:
     - session_id: ディレクトリ名
     - name: `project.json`から取得、なければ"Recording YYYY-MM-DD HH:MM"
     - created_at: ディレクトリの作成日時
     - thumbnail_path: `flowscriber/thumbnails/frame_0.000.png`（最初のフレーム）
     - frame_count: `edits.json`から取得、なければ`clicks.json`の長さ
     - duration: 最後のフレームのtimestamp

7. **エラーケース**
   - ディレクトリが存在しない → 空配列を返す
   - サムネイルが存在しない → デフォルト画像パス
   - edits.jsonが存在しない → clicks.jsonから推測
   - project.jsonが存在しない → デフォルト名を生成

**実装例**:
```rust
#[tauri::command]
pub async fn list_projects() -> Result<Vec<Project>, String> {
    let base_path = get_base_path();
    let mut projects = Vec::new();
    
    // ディレクトリを走査
    for entry in fs::read_dir(&base_path).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        
        if path.is_dir() {
            if let Some(dir_name) = path.file_name().and_then(|n| n.to_str()) {
                if dir_name.starts_with("session_") {
                    if let Ok(project) = extract_project_info(&path) {
                        projects.push(project);
                    }
                }
            }
        }
    }
    
    // 作成日時の降順でソート
    projects.sort_by(|a, b| b.created_at.cmp(&a.created_at));
    
    Ok(projects)
}
```

### R7: Frontend Hook

**背景**: プロジェクト管理のロジックをカプセル化

**要件**:

1. **useProjects()**
   ```typescript
   interface UseProjectsReturn {
     projects: Project[];
     isLoading: boolean;
     error: string | null;
     refresh: () => Promise<void>;
     deleteProject: (sessionId: string) => Promise<void>;
     renameProject: (sessionId: string, newName: string) => Promise<void>;
     
     // Search & Sort
     searchQuery: string;
     setSearchQuery: (query: string) => void;
     sortBy: 'date' | 'name' | 'frames';
     setSortBy: (sort: 'date' | 'name' | 'frames') => void;
     filteredProjects: Project[];
   }
   
   export function useProjects(): UseProjectsReturn
   ```

2. **実装**
   - 初回マウント時に`list_projects()`を呼び出す
   - ローディング状態を管理
   - エラーハンドリング
   - refresh関数を提供
   - deleteProject関数を提供
   - renameProject関数を提供
   - 検索・ソート機能を内包

3. **検索ロジック**
   ```typescript
   const filteredBySearch = projects.filter(p => 
     p.name.toLowerCase().includes(searchQuery.toLowerCase())
   );
   ```

4. **ソートロジック**
   ```typescript
   const sorted = [...filteredBySearch].sort((a, b) => {
     if (sortBy === 'date') return b.createdAt.localeCompare(a.createdAt);
     if (sortBy === 'name') return a.name.localeCompare(b.name);
     return b.frameCount - a.frameCount;
   });
   ```

**実装例**:
```typescript
export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await invoke<Project[]>('list_projects');
      setProjects(result);
    } catch (err) {
      setError(err as string);
      console.error('Failed to load projects:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  return {
    projects,
    isLoading,
    error,
    refresh: loadProjects,
  };
}
```

### R8: Utility Functions

**背景**: 日時とデュレーションのフォーマット

**要件**:

1. **formatRelativeTime()**
   - ISO 8601 → "2 hours ago"
   - ロジック:
     - < 1分: "just now"
     - < 60分: "X minutes ago"
     - < 24時間: "X hours ago"
     - < 7日: "X days ago"
     - >= 7日: "MMM DD, YYYY"

2. **formatDuration()**
   - 秒数 → "0:45" or "1:23:45"
   - ロジック:
     - < 60秒: "0:SS"
     - < 3600秒: "M:SS"
     - >= 3600秒: "H:MM:SS"

**実装例**:
```typescript
export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays < 7) return `${diffDays} days ago`;
  
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
```

## Technical Constraints

### Performance
- 60fps維持（すべてのアニメーション）
- GPU加速（transform、opacity）
- 最大8件表示（パフォーマンス考慮）

### Accessibility
- WCAG 2.1 AA準拠
- キーボードナビゲーション（将来）
- `prefers-reduced-motion`対応

### Browser Compatibility
- Tauri 2.0（Chromium）
- CSS Grid、Flexbox
- CSS Animations

## Success Criteria

- [ ] 初見で「すごい」と思わせる
- [ ] 過去のプロジェクトが一目で分かる
- [ ] プロジェクトへのアクセスが1クリック
- [ ] すべてのインタラクションがスムーズ（60fps）
- [ ] Linear/Notion級のクオリティ
- [ ] Stagger animationが美しい
- [ ] Hover effectsが滑らか
- [ ] Empty Stateが励ましになる
- [ ] 検索機能が高速（リアルタイム）
- [ ] ソート機能が直感的
- [ ] 削除機能が安全（確認モーダル）
- [ ] 名前編集が簡単（インライン編集）
- [ ] 世界で通用するレベル（90点/100点）

---
**Created**: 2025-11-10
**Updated**: 2025-11-10 17:42 - 検索・削除・ソート・リネーム機能を追加
