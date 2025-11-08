# Design: UI実装

**Related SPECs**: 20251108-1814_ui-implementation

## Overview

FlowScriberのプロダクションレベルUI実装。Glassmorphism + AWS Orange + ダークグレーで、Apple品質のモダンなデザインを実現。

## Design System

### Color Palette

```typescript
// tailwind.config.js
export default {
  theme: {
    extend: {
      colors: {
        // Base
        'bg-primary': '#0f1419',
        'bg-secondary': '#16191f',
        'bg-tertiary': '#1e2228',
        
        // AWS Orange Accent
        'accent': {
          DEFAULT: '#ff9900',
          hover: '#ffac31',
          pressed: '#ec7211',
        },
        
        // Text
        'text': {
          primary: '#ffffff',
          secondary: '#aab7c4',
          tertiary: '#687078',
        },
        
        // Status
        'status': {
          success: '#00a86b',
          error: '#ff5252',
          recording: '#ff3b30',
        },
      },
      backdropBlur: {
        'glass': '20px',
      },
    },
  },
}
```

### Typography

```typescript
// System fonts (Apple-like)
fontFamily: {
  sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
}

// Font sizes
text-xs: 12px
text-sm: 14px
text-base: 16px
text-lg: 18px
text-xl: 20px
text-2xl: 24px
text-3xl: 30px
```

### Spacing & Layout

```typescript
// Consistent spacing
spacing: 4, 8, 12, 16, 24, 32, 48, 64

// Border radius
rounded-sm: 4px
rounded: 8px
rounded-lg: 12px
rounded-xl: 16px
```

### Components

#### Glassmorphic Card
```tsx
<div className="
  bg-white/5 
  backdrop-blur-glass 
  border border-white/10 
  rounded-lg 
  shadow-lg
  transition-all duration-300
  hover:bg-white/10
">
  {children}
</div>
```

#### Button
```tsx
// Primary (AWS Orange)
<button className="
  bg-accent 
  hover:bg-accent-hover 
  active:bg-accent-pressed
  text-white
  px-6 py-3
  rounded-lg
  transition-all duration-300
  font-medium
">

// Secondary (Glass)
<button className="
  bg-white/5
  hover:bg-white/10
  border border-white/10
  text-text-primary
  px-6 py-3
  rounded-lg
  transition-all duration-300
">
```

## Architecture

### Component Structure

```
src/
├── components/
│   ├── common/
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   └── Checkbox.tsx
│   ├── layout/
│   │   ├── AppLayout.tsx
│   │   └── TabNavigation.tsx
│   └── pages/
│       ├── ProjectsPage.tsx
│       ├── RecordPage.tsx
│       ├── SelectPage.tsx
│       └── ExportPage.tsx
├── hooks/
│   ├── useProject.ts
│   └── useRecording.ts
└── styles/
    └── globals.css
```

### State Management

```typescript
// Global state
interface AppState {
  selectedProject: Project | null;
  currentPage: 'projects' | 'record' | 'select' | 'export';
  isRecording: boolean;
}

// Project state
interface Project {
  id: string;
  name: string;
  createdAt: string;
  videoPath: string;
  clicks: ClickEvent[];
  frames: Frame[];
}
```

## Page Designs

### 1. Projects Page

**Layout**:
- ヘッダー: 「+ 新規プロジェクト」ボタン
- グリッド: プロジェクトカード（3-4列）
- カード: サムネイル + 名前 + 日付

**Interactions**:
- カードクリック → プロジェクト選択 → Select遷移
- 「+ 新規プロジェクト」→ 名前入力モーダル → Record遷移

**Component**:
```tsx
<ProjectsPage>
  <Header>
    <Button>+ 新規プロジェクト</Button>
  </Header>
  <Grid>
    {projects.map(project => (
      <ProjectCard 
        key={project.id}
        project={project}
        onClick={() => selectProject(project)}
      />
    ))}
  </Grid>
</ProjectsPage>
```

### 2. Record Page

**Layout**:
- 中央配置
- 録画状態インジケーター
- 経過時間
- クリック回数
- 停止ボタン

**Interactions**:
- 停止ボタン → 録画停止 → Select遷移

**Component**:
```tsx
<RecordPage>
  <Center>
    <RecordingIndicator />
    <Timer>{elapsedTime}</Timer>
    <ClickCount>{clickCount}</ClickCount>
    <Button onClick={stopRecording}>■ 停止</Button>
  </Center>
</RecordPage>
```

### 3. Select Page

**Layout**:
- 左右分割（50% / 50%）
- 左: 動画プレイヤー + 「+ 現在位置を追加」ボタン
- 右: スクショリスト（縦スクロール）

**Interactions**:
- スクショクリック → 動画シーク
- チェックボックス → Export対象選択
- 「+ 現在位置を追加」→ 新規フレーム追加

**Component**:
```tsx
<SelectPage>
  <SplitLayout>
    <Left>
      <VideoPlayer 
        src={project.videoPath}
        currentTime={currentTime}
        onTimeUpdate={setCurrentTime}
      />
      <Button onClick={addCurrentFrame}>
        + 現在位置を追加
      </Button>
    </Left>
    <Right>
      <FrameList>
        {frames.map(frame => (
          <FrameItem
            key={frame.id}
            frame={frame}
            checked={frame.selected}
            onCheck={toggleFrame}
            onClick={() => seekTo(frame.timestamp)}
          />
        ))}
      </FrameList>
    </Right>
  </SplitLayout>
</SelectPage>
```

### 4. Export Page

**Layout**:
- 選択されたスクショのグリッド表示
- 楕円挿入チェックボックス
- 保存先選択
- エクスポートボタン
- 進行状況表示

**Interactions**:
- スクショクリック → 拡大モーダル
- モーダル内で [<] [>] で前後切り替え
- エクスポートボタン → PowerPoint生成

**Component**:
```tsx
<ExportPage>
  <Header>
    選択されたスクショ ({selectedFrames.length}枚)
  </Header>
  <Grid>
    {selectedFrames.map(frame => (
      <Thumbnail 
        key={frame.id}
        frame={frame}
        onClick={() => openModal(frame)}
      />
    ))}
  </Grid>
  <Options>
    <Checkbox checked={insertEllipse}>
      クリック位置に楕円を挿入
    </Checkbox>
    <FileSelector 
      value={savePath}
      onChange={setSavePath}
    />
  </Options>
  <Button onClick={exportPowerPoint}>
    PowerPointをエクスポート
  </Button>
  {isExporting && <ProgressBar progress={progress} />}
</ExportPage>
```

**拡大モーダル**:
```tsx
<Modal isOpen={isModalOpen} onClose={closeModal}>
  <ImageViewer>
    <Button onClick={previousFrame}>&lt;</Button>
    <Image src={currentFrame.path} />
    <Button onClick={nextFrame}>&gt;</Button>
  </ImageViewer>
  <Caption>{currentIndex + 1} / {totalFrames}</Caption>
</Modal>
```

### 5. Tab Navigation

**Layout**:
- 固定下部
- 4つのタブ
- アクティブ状態の視覚化

**State-based Styling**:
```tsx
<TabNavigation>
  <Tab 
    active={currentPage === 'projects'}
    onClick={() => setPage('projects')}
  >
    Projects
  </Tab>
  <Tab 
    active={currentPage === 'record'}
    disabled={false}
    onClick={() => setPage('record')}
  >
    Record
  </Tab>
  <Tab 
    active={currentPage === 'select'}
    disabled={!selectedProject}
    onClick={() => setPage('select')}
  >
    Select
  </Tab>
  <Tab 
    active={currentPage === 'export'}
    disabled={!selectedProject}
    onClick={() => setPage('export')}
  >
    Export
  </Tab>
</TabNavigation>
```

## Implementation Strategy

### Phase 1: デザインシステム構築
1. TailwindCSS導入
2. カラーパレット設定
3. 共通コンポーネント作成（Button, Card, Modal, Checkbox）

### Phase 2: レイアウト実装
1. AppLayout作成
2. TabNavigation実装
3. 状態管理（selectedProject, currentPage）

### Phase 3: ページ実装
1. Projectsページ
2. Recordページ
3. Selectページ
4. Exportページ

### Phase 4: 統合・調整
1. ページ間遷移
2. アニメーション調整
3. レスポンシブ対応（必要に応じて）

## Technical Details

### TailwindCSS Configuration

```javascript
// tailwind.config.js
export default {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: { /* カラーパレット */ },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      backdropBlur: {
        'glass': '20px',
      },
    },
  },
  plugins: [],
}
```

### Glassmorphism Utilities

```css
/* globals.css */
.glass-card {
  @apply bg-white/5 backdrop-blur-glass border border-white/10;
}

.glass-hover {
  @apply hover:bg-white/10 transition-all duration-300;
}
```

## Design Principles

1. **Clarity**: 機能が一目で分かる
2. **Consistency**: 一貫したデザイン言語
3. **Feedback**: インタラクションに対する明確なフィードバック
4. **Simplicity**: 必要最小限の要素
5. **Depth**: Glassmorphismで奥行きを表現

## Success Metrics

- [ ] 全ページが実装されている
- [ ] デザインシステムが一貫している
- [ ] アニメーションがスムーズ
- [ ] プロフェッショナルな見た目
- [ ] 使いやすいUX

---
**Created**: 2025-11-08
