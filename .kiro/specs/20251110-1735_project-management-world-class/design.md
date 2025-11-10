# Design: 世界トップクラスのプロジェクト管理UI

**Related SPECs**: 20251110-1735_project-management-world-class

## Design Philosophy

**"Delightful Efficiency"** - 効率性と喜びの両立

世界トップクラスのアプリ（Linear, Notion, Stripe, Figma, Arc, Netflix, Spotify）から学んだ設計原則:
- **Beautiful by default**: デフォルトで美しい
- **Fast by design**: 設計段階から高速
- **Intuitive interactions**: 直感的なインタラクション
- **Surprising details**: 驚きのディテール
- **Action-first**: 最優先アクションを前面に

### Empty State UX Principles

**Best Practices**:
1. **"What now?"に答える** - ユーザーの次のアクションを明確に
2. **Match the message to the moment** - 状況に応じた画面設計
3. **Action-oriented** - 最初のステップを前面に
4. **No unnecessary explanation** - 使えばわかる（Feature Cards不要）

**Key Insight**:
- Empty State（プロジェクト0件）と Normal State（プロジェクトあり）は**完全に異なる画面**として設計すべき
- 両方の状態で同じレイアウトを使うのは UX の基本原則違反

---

## Architecture: Two Distinct Screens

### Screen A: First Launch（プロジェクト0件）

**Purpose**: 
- 初回起動時の体験
- 最速で録画を開始させる
- 説明不要、アクション最優先

**Layout**:
```
[Full screen, centered vertically]

  FlowScriber (大きく)
  画面録画から PowerPoint を、一瞬で。
  
  [大きな録画ボタン]
  
  (Feature Cards なし、説明なし)
```

**Design Specs**:
- **Title**: text-6xl, font-bold, subtle gradient
- **Subtitle**: text-xl, text-text-secondary, mb-8
- **CTA Button**: 
  - Size: px-8 py-3
  - Color: White background
  - Icon: Small Circle (w-4 h-4)
  - Text: "録画を開始"
  - Shadow: subtle (shadow-md)
  - Hover: -translate-y-1, shadow-lg
- **Spacing**: Large vertical space, centered

---

### Screen B: Project Dashboard（プロジェクトあり）

**Purpose**:
- プロジェクト一覧の表示
- 新規録画への即座のアクセス
- Netflix/Spotify/Arc的なモダンな体験

**Layout**:
```
┌─────────────────────────────────────────┐
│ [Top Bar - Fixed height]                │
│ FlowScriber              [録画を開始]    │
├─────────────────────────────────────────┤
│ [Main Area - Full height]               │
│ Recent Projects                    →    │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐    │
│ │ P1 │ │ P2 │ │ P3 │ │ P4 │ │ P5 │... │
│ └────┘ └────┘ └────┘ └────┘ └────┘    │
│                                         │
│ (横スクロール可能)                       │
└─────────────────────────────────────────┘
```

**Component Structure**:
```
ProjectDashboard
├── TopBar
│   ├── Logo (FlowScriber - 小さく、左)
│   └── RecordButton (大きく、右)
│
└── ProjectCarousel
    ├── SectionHeader (Recent Projects + 検索・ソート)
    └── HorizontalScroll
        └── ProjectCard × N
```

---

## Component Specifications

### TopBar

**Layout**:
- Height: 固定（例: h-20）
- Padding: px-8
- Flex: justify-between, items-center
- Border: border-b border-white/5

**Logo**:
- Size: text-2xl, font-bold
- Color: text-text-primary
- Position: Left

**Record Button**:
- Same as Screen A
- Position: Right
- Always accessible

---

### ProjectCarousel (Horizontal Scroll)

**Design Pattern**: Netflix/Spotify/Arc Browser

**World-Class Carousel Best Practices**:

1. **Visual Hierarchy**:
   - Clear focus on each card
   - High-contrast elements
   - Concise messaging
   - No overloading

2. **Navigation & Controls**:
   - Prominent arrows/chevrons (on hover)
   - Progress indicators (dots)
   - Easy manual control
   - Visual cue for more content (gradient)

3. **Hover States** (Desktop):
   - Reveal extra details on hover
   - Subtle zoom effects
   - Quick actions (delete, rename)
   - Smooth transitions

4. **Microinteractions**:
   - Search input focus animation
   - Card hover lift + glow
   - Arrow button fade in/out
   - Smooth scroll with momentum
   - Progress dot highlight

**Revised Design**:

**Header**:
- Title: "Recent Projects" (left)
- Search: Small, subtle (right) - **Keep** (users name projects intentionally)
- Sort: **Remove** (date order is natural)

**Navigation**:
- Left/Right arrows: Appear on container hover, subtle
- Progress dots: Below carousel, small, subtle
- Right-edge gradient: Indicates more content

**Card Enhancements**:
- Hover: Lift (-translate-y-2) + Glow (shadow-xl) + Scale (1.02)
- Badges: Frame count, duration (bottom-right)
- Quick actions: Delete, rename (top-right, on hover)

**Microinteractions Spec**:

1. **Search Input**:
   - Focus: Border color accent, subtle glow
   - Type: Debounced filter (300ms)
   - Clear: X button appears on input

2. **Navigation Arrows**:
   - Container hover: Fade in (opacity 0 → 1, 200ms)
   - Button hover: Scale 1.1, background lighten
   - Click: Scale 0.95, smooth scroll

3. **Progress Dots**:
   - Active: Larger, accent color
   - Inactive: Small, gray
   - Hover: Scale 1.2
   - Transition: 200ms ease-out

4. **Card Hover**:
   - Enter: Lift + glow + scale (300ms ease-out)
   - Exit: Return to normal (200ms ease-out)
   - Stagger: Delay based on index

5. **Scroll Behavior**:
   - Smooth: scroll-behavior smooth
   - Momentum: Natural deceleration
   - Snap: Optional (scroll-snap-type)

**Layout**:
- Container: px-8, py-6
- Scroll: overflow-x-auto, smooth scroll
- Gap: gap-4 (16px between cards)
- Snap: scroll-snap-type-x mandatory (optional)

**Card Size**:
- Width: 固定 280px
- Height: auto (aspect-video + info)
- Flex: flex-shrink-0

**Scroll Behavior**:
- Mouse wheel: 横スクロール
- Drag: マウス/タッチドラッグ対応
- Indicator: 右端にグラデーション or 矢印

**Visual Cues**:
- Right gradient: 右端に薄いグラデーション（more content）
- Scrollbar: 非表示 or 薄く表示

---

### ProjectCard (Refined)

**Current Design** (Keep most):
- Thumbnail with Play overlay ✅
- Hover effects ✅
- Delete button on hover ✅
- Inline rename ✅

**Refinements for Carousel**:
- **Width**: 固定 280px
- **Shadow**: shadow-md (控えめ)
- **Hover Scale**: 1.01 (小さく)
- **Border**: border-white/5 (subtle)
- **Glow**: shadow-accent/20 (控えめ)

---

### SectionHeader

**Layout**:
- Flex: justify-between, items-center
- Margin: mb-4

**Left Side**:
- Title: "Recent Projects"
- Font: text-2xl, font-semibold

**Right Side**:
- Search: 小さく（optional）
- Sort: ドロップダウン（optional）

**Note**: 横スクロールの場合、検索・ソートは優先度低い（全プロジェクトが見える）

---

## Interaction Design

### Horizontal Scroll

**Mouse**:
- Wheel: 横スクロール（shift不要）
- Drag: クリック&ドラッグでスクロール

**Touch**:
- Swipe: 左右スワイプ

**Keyboard**:
- Arrow keys: 左右スクロール（optional）

**Smooth Scroll**:
```css
scroll-behavior: smooth;
```

**Drag Implementation**:
- `onMouseDown`: ドラッグ開始
- `onMouseMove`: スクロール位置更新
- `onMouseUp`: ドラッグ終了
- Cursor: `cursor-grab` → `cursor-grabbing`

---

## Visual Design

### Color Palette

**Primary**:
- Background: Dark (existing)
- Text: White, Grey
- Accent: AWS Orange (差し色として使用)

**Usage**:
- Accent: Hover states, active elements, subtle highlights
- No bright colors on buttons
- Minimal gradients

### Typography

**Screen A (First Launch)**:
- Title: text-6xl, font-bold
- Subtitle: text-xl
- Button: text-base, font-medium

**Screen B (Dashboard)**:
- Logo: text-2xl, font-bold
- Section Title: text-2xl, font-semibold
- Button: text-base, font-medium

### Spacing

**Screen A**:
- Large vertical space (centered)
- mb-3 (title → subtitle)
- mb-8 (subtitle → button)

**Screen B**:
- TopBar: h-20, px-8
- Main: px-8, py-6
- Card gap: gap-4

---

## Animations

**Principles**:
- **Smooth**: 200-400ms
- **Natural**: ease-out
- **Subtle**: 1-2px movements
- **Purposeful**: Every animation has a reason

**Fade In**:
- Duration: 400ms
- Opacity: 0 → 1
- Transform: translateY(10px) → translateY(0)

**Stagger Animation** (Carousel):
- Delay: 50ms × index
- Duration: 300ms
- Easing: ease-out

**Hover Effects**:
- Duration: 200ms
- Transform: -translate-y-1, scale-1.01
- Shadow: shadow-md → shadow-lg

**Scroll**:
- Behavior: smooth
- Duration: Auto (browser default)

**Page Transition**:
- Duration: 200ms
- Opacity: 1 → 0 → 1

---

## Responsive Design

**Desktop** (Primary):
- Card width: 280px
- Cards visible: 4-5 cards
- Scroll: Mouse wheel + drag

**Tablet** (Optional):
- Card width: 240px
- Cards visible: 3-4 cards
- Scroll: Touch swipe

**Mobile** (Optional):
- Card width: 200px
- Cards visible: 1-2 cards
- Scroll: Touch swipe

---

## Implementation Notes

### Screen Switching Logic

```typescript
if (projects.length === 0) {
  return <FirstLaunchScreen />;
} else {
  return <ProjectDashboard />;
}
```

### Horizontal Scroll Container

```tsx
<div className="overflow-x-auto scroll-smooth">
  <div className="flex gap-4">
    {projects.map((project, index) => (
      <ProjectCard key={project.sessionId} project={project} index={index} />
    ))}
  </div>
</div>
```

### Drag Scroll Hook

```typescript
const useDragScroll = (ref) => {
  // Mouse drag implementation
  // onMouseDown, onMouseMove, onMouseUp
  // Update scrollLeft
};
```

---

## References

**Horizontal Scroll Pattern**:
- Netflix: Content carousel
- Spotify: Playlist carousel
- Arc Browser: Tab carousel
- Apple TV+: Show carousel

**Empty State Pattern**:
- Linear: Minimal, action-first
- Notion: Clean, centered
- Figma: Simple, clear CTA

**Design System**:
- Tailwind CSS
- Lucide Icons
- Custom animations

---
**Created**: 2025-11-10
**Updated**: 2025-11-10 22:31 - 2画面分離 + 横スクロール設計に全面改訂

## Architecture

### Component Structure

```
EmptyState (完全リデザイン)
├── HeroSection
│   ├── Title (FlowScriber)
│   ├── Subtitle (キャッチコピー)
│   └── PrimaryCTA (新規録画ボタン)
│
└── ProjectsSection
    ├── SectionHeader (Recent Projects)
    ├── ProjectGrid (4列グリッド)
    │   └── ProjectCard × N
    │       ├── Thumbnail
    │       └── Info
    └── EmptyState (プロジェクトがない場合)
        ├── Icon
        ├── Message
        └── FeatureCards
```

### Data Flow

```
EmptyState
  ↓ useProjects()
  ↓ invoke('list_projects')
  ↓ Rust: list_projects()
  ↓ ファイルシステム走査
  ↓ Project[]
  ↓ React State
  ↓ ProjectGrid
  ↓ ProjectCard × N
  ↓ onClick
  ↓ App.tsx: setSessionId + setView('timeline')
  ↓ TimelineCanvas
```

---

## Visual Design

### Layout

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  [Hero Section - 30vh]                                  │
│                                                         │
│              FlowScriber                                │
│      画面録画から PowerPoint を、一瞬で。                  │
│                                                         │
│            [+ 新規録画]                                  │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  [Projects Section - 70vh]                              │
│                                                         │
│  Recent Projects                                        │
│                                                         │
│  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐              │
│  │ 📹   │  │ 📹   │  │ 📹   │  │ 📹   │              │
│  │ IMG  │  │ IMG  │  │ IMG  │  │ IMG  │              │
│  │      │  │      │  │      │  │      │              │
│  │ Title│  │ Title│  │ Title│  │ Title│              │
│  │ Meta │  │ Meta │  │ Meta │  │ Meta │              │
│  └──────┘  └──────┘  └──────┘  └──────┘              │
│                                                         │
│  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐              │
│  │ ...  │  │ ...  │  │ ...  │  │ ...  │              │
│  └──────┘  └──────┘  └──────┘  └──────┘              │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Color Palette

既存のデザインシステムを継承:

```css
/* Background - Mesh Gradient */
--color-bg-base: #0a0e14;
--color-bg-gradient-1: #1a1f2e;
--color-bg-gradient-2: #2a1f3e;

/* Glass Effects */
--color-glass-light: rgba(255, 255, 255, 0.08);
--color-glass-border: rgba(255, 255, 255, 0.12);

/* Accent - AWS Orange */
--color-accent: #ff9900;
--color-accent-hover: #ffac31;
--color-accent-glow: rgba(255, 153, 0, 0.4);

/* Text */
--color-text-primary: #ffffff;
--color-text-secondary: #b4bcc8;
--color-text-tertiary: #6b7280;
```

### Typography

```css
/* Hero Section */
h1 (FlowScriber): 72px / 1.2 / 700 / gradient
p (Subtitle): 24px / 1.5 / 400 / text-secondary

/* Projects Section */
h2 (Section Title): 24px / 1.4 / 600 / text-primary
h3 (Card Title): 16px / 1.5 / 600 / text-primary
p (Card Meta): 14px / 1.5 / 400 / text-tertiary
```

### Spacing

```
Hero Section:
- Vertical padding: 自動（flexで中央揃え）
- Bottom margin (title): 16px
- Bottom margin (subtitle): 32px

Projects Section:
- Horizontal padding: 32px
- Bottom padding: 32px
- Section header margin: 24px
- Grid gap: 24px

Project Card:
- Info padding: 16px
- Title margin: 4px
- Meta gap: 8px
```

---

## Component Design

### 1. HeroSection

```tsx
<div className="h-[30vh] flex flex-col items-center justify-center px-8">
  {/* Title with gradient */}
  <h1 className="
    text-7xl font-bold mb-4
    bg-gradient-to-r from-white via-white to-accent 
    bg-clip-text text-transparent
    animate-fade-in
  ">
    FlowScriber
  </h1>
  
  {/* Subtitle */}
  <p className="
    text-2xl text-text-secondary mb-8
    animate-fade-in
  " style={{ animationDelay: '100ms' }}>
    画面録画から PowerPoint を、一瞬で。
  </p>
  
  {/* Primary CTA */}
  <Button 
    size="lg"
    onClick={handleStartRecording}
    disabled={isStarting}
    className="
      px-8 py-4 text-lg
      animate-fade-in
    "
    style={{ animationDelay: '200ms' }}
  >
    <Plus className="w-6 h-6 mr-2" />
    {isStarting ? '開始中...' : '新規録画'}
  </Button>
</div>
```

**デザインポイント**:
- グラデーションテキスト（白 → Accent）
- Stagger animation（100ms遅延）
- 大きなボタン（目立つ）

### 2. ProjectsSection

```tsx
<div className="px-8 pb-8 overflow-y-auto">
  {/* Section Header */}
  <div className="flex items-center justify-between mb-6">
    <h2 className="text-2xl font-semibold text-text-primary">
      Recent Projects
    </h2>
    {/* 将来: View All ボタン */}
  </div>
  
  {/* Content */}
  {isLoading ? (
    <ProjectGridSkeleton />
  ) : projects.length === 0 ? (
    <EmptyProjectsState />
  ) : (
    <ProjectGrid projects={projects.slice(0, 8)} />
  )}
</div>
```

**デザインポイント**:
- スクロール可能（`overflow-y-auto`）
- 最大8件表示
- ローディング・Empty状態の考慮

### 3. ProjectGrid

```tsx
<div className="grid grid-cols-4 gap-6">
  {projects.map((project, index) => (
    <ProjectCard
      key={project.sessionId}
      project={project}
      index={index}
      onClick={() => onProjectSelect(project.sessionId)}
    />
  ))}
</div>
```

**デザインポイント**:
- 4列グリッド
- 24pxギャップ
- indexを渡してStagger animation

### 4. ProjectCard

```tsx
<Card
  className="
    group relative overflow-hidden cursor-pointer
    transition-all duration-300 ease-out
    hover:-translate-y-2
    hover:shadow-2xl hover:shadow-accent/30
    hover:scale-[1.02]
    hover:border-accent/50
    active:scale-98
    animate-fade-in
  "
  style={{ animationDelay: `${index * 50}ms` }}
  onClick={onClick}
>
  {/* Thumbnail */}
  <div className="relative aspect-video overflow-hidden rounded-t-lg bg-white/5">
    {thumbnailPath ? (
      <>
        <img
          src={convertFileSrc(thumbnailPath)}
          alt={name}
          className="
            w-full h-full object-cover
            transition-transform duration-300
            group-hover:scale-105
          "
        />
        {/* Overlay on hover */}
        <div className="
          absolute inset-0 
          bg-black/60 
          opacity-0 group-hover:opacity-100
          transition-opacity duration-300
          flex items-center justify-center
        ">
          <Play className="w-12 h-12 text-white" />
        </div>
      </>
    ) : (
      <div className="w-full h-full flex items-center justify-center">
        <Video className="w-12 h-12 text-text-tertiary" />
      </div>
    )}
  </div>

  {/* Info */}
  <div className="p-4">
    <h3 className="font-semibold text-text-primary mb-1 truncate">
      {name}
    </h3>
    <div className="flex items-center gap-2 text-sm text-text-tertiary">
      <span>{formatRelativeTime(createdAt)}</span>
      <span>•</span>
      <span>{frameCount} frames</span>
      <span>•</span>
      <span>{formatDuration(duration)}</span>
    </div>
  </div>
</Card>
```

**デザインポイント**:
- Glassmorphism（Card component）
- Hover: Lift(-8px) + Glow + Scale(1.02) + Border
- サムネイルズーム（scale(1.05)）
- オーバーレイ（Play icon）
- Stagger animation（50ms × index）
- Active: Scale(0.98)

### 5. EmptyProjectsState

```tsx
<div className="text-center py-20 animate-fade-in">
  {/* Icon */}
  <div className="text-9xl mb-8">🎬</div>
  
  {/* Message */}
  <h2 className="text-3xl font-bold text-text-primary mb-4">
    まだプロジェクトがありません
  </h2>
  <p className="text-lg text-text-secondary mb-12 max-w-md mx-auto">
    録画を開始して、最初のプロジェクトを作成しましょう
  </p>
  
  {/* Feature Cards */}
  <div className="grid grid-cols-3 gap-6 max-w-3xl mx-auto">
    <FeatureCard
      icon="🎬"
      title="画面録画"
      description="クリック位置を自動記録"
      delay={0.1}
    />
    <FeatureCard
      icon="✂️"
      title="フレーム選択"
      description="タイムラインから簡単選択"
      delay={0.2}
    />
    <FeatureCard
      icon="📊"
      title="PPT生成"
      description="ワンクリックでエクスポート"
      delay={0.3}
    />
  </div>
</div>
```

**デザインポイント**:
- 大きなアイコン（text-9xl）
- 励ましのメッセージ
- 既存のFeatureCardsを再利用
- Stagger animation

### 6. ProjectGridSkeleton

```tsx
<div className="grid grid-cols-4 gap-6">
  {[...Array(8)].map((_, i) => (
    <div
      key={i}
      className="
        bg-white/5 rounded-xl overflow-hidden
        animate-pulse
      "
    >
      {/* Thumbnail skeleton */}
      <div className="aspect-video bg-white/10" />
      
      {/* Info skeleton */}
      <div className="p-4 space-y-2">
        <div className="h-4 bg-white/10 rounded w-3/4" />
        <div className="h-3 bg-white/10 rounded w-1/2" />
      </div>
    </div>
  ))}
</div>
```

**デザインポイント**:
- 8枚のスケルトンカード
- Pulse animation
- カードと同じ構造

---

## Animations

### 1. Stagger Animation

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

**適用**:
- Hero Section要素（100ms遅延）
- ProjectCard（50ms × index）
- EmptyState要素

### 2. Hover Effects

```css
/* ProjectCard */
.project-card {
  transition: all 300ms ease-out;
}

.project-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 
    0 20px 40px rgba(0, 0, 0, 0.3),
    0 0 20px rgba(255, 153, 0, 0.3);
  border-color: rgba(255, 153, 0, 0.5);
}

/* Thumbnail */
.project-card img {
  transition: transform 300ms ease-out;
}

.project-card:hover img {
  transform: scale(1.05);
}

/* Overlay */
.project-card .overlay {
  transition: opacity 300ms ease-out;
}

.project-card:hover .overlay {
  opacity: 1;
}
```

### 3. Click Effects

```css
.project-card:active {
  transform: translateY(-8px) scale(0.98);
}
```

### 4. Page Transition

```tsx
// App.tsx
const [isTransitioning, setIsTransitioning] = useState(false);

const handleProjectSelect = (sessionId: string) => {
  setIsTransitioning(true);
  
  setTimeout(() => {
    setSessionId(sessionId);
    setCurrentView('timeline');
    setIsTransitioning(false);
  }, 200);
};

// EmptyState
<div className={`
  transition-all duration-200
  ${isTransitioning ? 'opacity-0 -translate-y-5' : 'opacity-100 translate-y-0'}
`}>
  {/* Content */}
</div>
```

---

## Backend Design

### Rust Implementation

```rust
// src-tauri/src/models/project.rs
use serde::{Deserialize, Serialize};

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

```rust
// src-tauri/src/commands/projects.rs
use tauri::command;
use std::fs;
use std::path::PathBuf;
use chrono::{DateTime, Utc};

#[command]
pub async fn list_projects() -> Result<Vec<Project>, String> {
    let base_path = get_base_path();
    let mut projects = Vec::new();
    
    // ディレクトリを走査
    let entries = fs::read_dir(&base_path)
        .map_err(|e| format!("Failed to read directory: {}", e))?;
    
    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        
        if path.is_dir() {
            if let Some(dir_name) = path.file_name().and_then(|n| n.to_str()) {
                if dir_name.starts_with("session_") {
                    match extract_project_info(&path) {
                        Ok(project) => projects.push(project),
                        Err(e) => eprintln!("Failed to extract project info: {}", e),
                    }
                }
            }
        }
    }
    
    // 作成日時の降順でソート
    projects.sort_by(|a, b| b.created_at.cmp(&a.created_at));
    
    Ok(projects)
}

fn extract_project_info(session_path: &PathBuf) -> Result<Project, String> {
    let session_id = session_path
        .file_name()
        .and_then(|n| n.to_str())
        .ok_or("Invalid session directory name")?
        .to_string();
    
    // 名前を生成（session_20251109_080417 → Recording 2025-11-09 08:04）
    let name = format_session_name(&session_id);
    
    // 作成日時を取得
    let metadata = fs::metadata(session_path)
        .map_err(|e| format!("Failed to get metadata: {}", e))?;
    let created_at = metadata.created()
        .map_err(|e| format!("Failed to get created time: {}", e))?;
    let created_at: DateTime<Utc> = created_at.into();
    let created_at = created_at.to_rfc3339();
    
    // サムネイルパスを取得
    let thumbnail_path = session_path
        .join("flowscriber")
        .join("thumbnails");
    
    let first_thumbnail = find_first_thumbnail(&thumbnail_path)?;
    
    // フレーム数と再生時間を取得
    let (frame_count, duration) = get_session_stats(session_path)?;
    
    Ok(Project {
        session_id,
        name,
        created_at,
        thumbnail_path: first_thumbnail,
        frame_count,
        duration,
    })
}

fn format_session_name(session_id: &str) -> String {
    // session_20251109_080417 → Recording 2025-11-09 08:04
    if let Some(date_time) = session_id.strip_prefix("session_") {
        if date_time.len() >= 15 {
            let date = &date_time[0..8];
            let time = &date_time[9..15];
            
            let year = &date[0..4];
            let month = &date[4..6];
            let day = &date[6..8];
            let hour = &time[0..2];
            let minute = &time[2..4];
            
            return format!("Recording {}-{}-{} {}:{}", year, month, day, hour, minute);
        }
    }
    
    format!("Recording {}", session_id)
}

fn find_first_thumbnail(thumbnail_dir: &PathBuf) -> Result<String, String> {
    if !thumbnail_dir.exists() {
        return Err("Thumbnail directory not found".to_string());
    }
    
    let mut thumbnails: Vec<_> = fs::read_dir(thumbnail_dir)
        .map_err(|e| e.to_string())?
        .filter_map(|e| e.ok())
        .filter(|e| {
            e.path()
                .extension()
                .and_then(|ext| ext.to_str())
                .map(|ext| ext == "png")
                .unwrap_or(false)
        })
        .collect();
    
    thumbnails.sort_by_key(|e| e.file_name());
    
    thumbnails
        .first()
        .and_then(|e| e.path().to_str().map(|s| s.to_string()))
        .ok_or("No thumbnails found".to_string())
}

fn get_session_stats(session_path: &PathBuf) -> Result<(usize, f64), String> {
    let edits_path = session_path.join("flowscriber").join("edits.json");
    
    if edits_path.exists() {
        let content = fs::read_to_string(&edits_path)
            .map_err(|e| format!("Failed to read edits.json: {}", e))?;
        let edits: SessionEdits = serde_json::from_str(&content)
            .map_err(|e| format!("Failed to parse edits.json: {}", e))?;
        
        let frame_count = edits.frames.iter().filter(|f| !f.deleted).count();
        let duration = edits.frames
            .iter()
            .filter(|f| !f.deleted)
            .map(|f| f.adjusted_timestamp)
            .max_by(|a, b| a.partial_cmp(b).unwrap())
            .unwrap_or(0.0);
        
        Ok((frame_count, duration))
    } else {
        // edits.jsonがない場合はclicks.jsonから推測
        let clicks_path = session_path.join("flowscriber").join("clicks.json");
        
        if clicks_path.exists() {
            let content = fs::read_to_string(&clicks_path)
                .map_err(|e| format!("Failed to read clicks.json: {}", e))?;
            let clicks: Vec<ClickEvent> = serde_json::from_str(&content)
                .map_err(|e| format!("Failed to parse clicks.json: {}", e))?;
            
            let frame_count = clicks.len();
            let duration = clicks
                .iter()
                .map(|c| c.relative_time)
                .max_by(|a, b| a.partial_cmp(b).unwrap())
                .unwrap_or(0.0);
            
            Ok((frame_count, duration))
        } else {
            Ok((0, 0.0))
        }
    }
}
```

---

## Frontend Design

### Hook Implementation

```typescript
// src/hooks/useProjects.ts
import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';

export interface Project {
  sessionId: string;
  name: string;
  createdAt: string;
  thumbnailPath: string;
  frameCount: number;
  duration: number;
}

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

### Utility Functions

```typescript
// src/utils/format.ts

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins === 1) return '1 minute ago';
  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours === 1) return '1 hour ago';
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays === 1) return '1 day ago';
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

---

## Performance Considerations

### GPU Acceleration

すべてのアニメーションでGPU加速を使用:
- `transform`: translateY, scale
- `opacity`
- `backdrop-filter`: blur

### Lazy Loading

将来的に実装（Phase 2）:
- サムネイルの遅延読み込み
- Intersection Observer
- Virtual scrolling（多数のプロジェクト）

### Debouncing

将来的に実装（Phase 2）:
- 検索入力のdebounce
- リサイズイベントのdebounce

---

## Accessibility

### Keyboard Navigation

将来的に実装（Phase 2）:
- Tab: カード間の移動
- Enter: プロジェクトを開く
- Escape: モーダルを閉じる

### Screen Reader

- `alt`属性: サムネイル画像
- `aria-label`: ボタン
- セマンティックHTML: `<button>`, `<h1>`, `<h2>`

### Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  .animate-fade-in {
    animation: none;
    opacity: 1;
  }
  
  .project-card {
    transition: none;
  }
}
```

---

## Testing Strategy

### Unit Tests

- `formatRelativeTime()`: 各時間範囲
- `formatDuration()`: 各デュレーション範囲
- `useProjects()`: ローディング、エラー、成功

### Integration Tests

- プロジェクト一覧の表示
- プロジェクトのクリック → TimelineCanvas遷移
- Empty State表示

### Visual Regression Tests

- スクリーンショット比較
- Stagger animation
- Hover effects

---

## Success Metrics

- [ ] 初見で「すごい」と思わせる
- [ ] 過去のプロジェクトが一目で分かる
- [ ] プロジェクトへのアクセスが1クリック
- [ ] すべてのアニメーションが60fps
- [ ] Linear/Notion級のクオリティ

---
**Created**: 2025-11-10
