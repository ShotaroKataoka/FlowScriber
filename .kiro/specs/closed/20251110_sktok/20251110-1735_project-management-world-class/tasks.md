# Tasks: 世界トップクラスのプロジェクト管理UI

**Related SPECs**: 20251110-1735_project-management-world-class

## Phase 1: Backend Implementation

### Task 1.1: Project Model
- [x] `src-tauri/src/models/project.rs`作成
- [x] `Project` struct定義
  - [x] session_id: String
  - [x] name: String
  - [x] created_at: String (ISO 8601)
  - [x] thumbnail_path: String
  - [x] frame_count: usize
  - [x] duration: f64
- [x] Serialize/Deserialize derive

### Task 1.2: list_projects Command
- [x] `src-tauri/src/commands/projects.rs`作成
- [x] `list_projects()`実装
  - [x] `~/Movies/FlowScriber/`走査
  - [x] `session_*`ディレクトリ検出
  - [x] 各セッションの情報収集
  - [x] `project.json`から名前取得（なければデフォルト名）
  - [x] 作成日時の降順ソート
- [x] エラーハンドリング

### Task 1.3: delete_project Command
- [x] `delete_project(session_id: String)`実装
  - [x] セッションディレクトリを削除
  - [x] エラーハンドリング

### Task 1.4: rename_project Command
- [x] `rename_project(session_id: String, new_name: String)`実装
  - [x] `flowscriber/project.json`に保存
  - [x] エラーハンドリング

### Task 1.5: Helper Functions
- [x] `format_session_name()`実装
  - [x] session_20251109_080417 → Recording 2025-11-09 08:04
- [x] `find_first_thumbnail()`実装
  - [x] `flowscriber/thumbnails/`から最初のPNG取得
- [x] `get_session_stats()`実装
  - [x] edits.jsonから frame_count, duration取得
  - [x] edits.jsonがない場合はclicks.jsonから推測
- [x] `load_project_name()`実装
  - [x] `flowscriber/project.json`から名前取得
  - [x] なければデフォルト名を生成
- [x] `extract_project_info()`実装
  - [x] セッション情報の統合

### Task 1.6: Command Registration
- [x] `src-tauri/src/lib.rs`更新
- [x] `list_projects`コマンド登録
- [x] `delete_project`コマンド登録
- [x] `rename_project`コマンド登録
- [x] ビルド確認

---

## Phase 2: Frontend Hooks & Utils

### Task 2.1: Project Types
- [x] `src/types/project.ts`作成
- [x] `Project` interface定義

### Task 2.2: useProjects Hook
- [x] `src/hooks/useProjects.ts`作成
- [x] `useProjects()`実装
  - [x] useState: projects, isLoading, error
  - [x] useState: searchQuery, sortBy
  - [x] useEffect: 初回マウント時にlist_projects呼び出し
  - [x] loadProjects()関数
  - [x] refresh()関数
  - [x] deleteProject()関数
  - [x] renameProject()関数
  - [x] 検索ロジック（filteredBySearch）
  - [x] ソートロジック（filteredProjects）
- [x] エラーハンドリング

### Task 2.3: Utility Functions
- [x] `src/utils/format.ts`作成
- [x] `formatRelativeTime()`実装
  - [x] < 1分: "just now"
  - [x] < 60分: "X minutes ago"
  - [x] < 24時間: "X hours ago"
  - [x] < 7日: "X days ago"
  - [x] >= 7日: "MMM DD, YYYY"
- [x] `formatDuration()`実装
  - [x] < 60秒: "0:SS"
  - [x] < 3600秒: "M:SS"
  - [x] >= 3600秒: "H:MM:SS"

---

## Phase 3: Component Implementation

### Task 3.1: HeroSection Component
- [x] `src/components/pages/EmptyState.tsx`更新
- [x] HeroSection実装
  - [x] タイトル（FlowScriber、グラデーション）
  - [x] サブタイトル（キャッチコピー）
  - [x] Primary CTA（新規録画ボタン）
  - [x] Stagger animation（100ms遅延）
- [x] レイアウト調整（h-[30vh]）

### Task 3.2: ProjectCard Component
- [x] `src/components/common/ProjectCard.tsx`作成
- [x] ProjectCard実装
  - [x] サムネイル（aspect-video）
  - [x] オーバーレイ（Play icon）
  - [x] 情報エリア（タイトル、メタ）
  - [x] 削除ボタン（Hover時に表示）
  - [x] 名前編集（インライン編集）
  - [x] Hover effects（Lift, Glow, Scale, Border）
  - [x] Click effects（Scale 0.98）
  - [x] Stagger animation（50ms × index）
- [x] Props: project, index, onClick, onDelete, onRename

### Task 3.3: ProjectGrid Component
- [x] `src/components/pages/EmptyState.tsx`更新
- [x] SearchBar実装
  - [x] 検索入力フィールド
  - [x] リアルタイムフィルタリング
- [x] SortSelector実装
  - [x] ソート選択（日付、名前、フレーム数）
- [x] ProjectGrid実装
  - [x] grid-cols-4
  - [x] gap-6
  - [x] 最大8件表示（slice(0, 8)）
  - [x] ProjectCard × N
  - [x] onDelete, onRename渡す

### Task 3.4: EmptyProjectsState Component
- [x] `src/components/pages/EmptyState.tsx`更新
- [x] EmptyProjectsState実装
  - [x] 大きなアイコン（🎬）
  - [x] メッセージ
  - [x] 3つの機能カード（既存のものを再利用）
  - [x] Fade in animation

### Task 3.5: ProjectGridSkeleton Component
- [x] `src/components/pages/EmptyState.tsx`に実装
- [x] Skeleton実装
  - [x] 8枚のスケルトンカード
  - [x] Pulse animation
  - [x] カードと同じ構造

---

## Phase 4: Integration & Animations

### Task 4.1: EmptyState Integration
- [x] `src/components/pages/EmptyState.tsx`完全リデザイン
- [x] useProjects()統合
- [x] 条件分岐
  - [x] isLoading → ProjectGridSkeleton
  - [x] projects.length === 0 → EmptyProjectsState
  - [x] projects.length > 0 → ProjectGrid
- [x] onProjectSelect prop追加
- [x] 検索・ソート機能統合
- [x] 削除確認Toast実装

### Task 4.2: App.tsx Integration
- [x] `src/App.tsx`更新
- [x] handleProjectSelect実装
  - [x] setSessionId
  - [x] setCurrentView('timeline')
- [x] EmptyStateにonProjectSelect渡す

### Task 4.3: CSS Animations
- [x] `src/index.css`更新
- [x] @keyframes fade-in追加
- [x] .animate-fade-in追加
- [x] prefers-reduced-motion対応

### Task 4.4: Page Transition
- [x] App.tsx: isTransitioning state追加
- [x] handleProjectSelect: トランジション実装
  - [x] setIsTransitioning(true)
  - [x] 200ms後にview切り替え
  - [x] setIsTransitioning(false)
- [x] EmptyState: トランジションクラス追加（App.tsxで実装）

---

## Phase 5: Polish & Testing

### Task 5.1: Visual Polish
- [ ] タイポグラフィ調整
- [ ] スペーシング調整
- [ ] カラー調整
- [ ] シャドウ調整

### Task 5.2: Microinteractions Polish
- [ ] Hover effectsの滑らかさ確認
- [ ] Stagger animationのタイミング調整
- [ ] Click effectsの反応速度確認
- [ ] Page transitionの滑らかさ確認

### Task 5.3: Error Handling
- [ ] list_projects失敗時の表示
- [ ] サムネイル読み込み失敗時の表示
- [ ] Toast通知（エラー時）

### Task 5.4: Performance Check
- [ ] 60fps維持確認
- [ ] メモリ使用量確認
- [ ] 大量プロジェクト（50件以上）での動作確認

### Task 5.5: Manual Testing
- [x] プロジェクトがない場合の表示
- [x] プロジェクトが1-7件の場合の表示
- [x] プロジェクトが8件以上の場合の表示
- [x] プロジェクトクリック → TimelineCanvas遷移
- [x] 新規録画 → RecordingScreen遷移
- [x] すべてのアニメーション確認
- [x] 検索機能の動作確認
- [x] ソート機能の動作確認（削除済み）
- [x] 削除機能の動作確認
- [ ] リネーム機能の動作確認

---

## Phase 6: Documentation & Cleanup

### Task 6.1: Code Comments
- [ ] Rust: 関数コメント追加
- [ ] TypeScript: 関数コメント追加
- [ ] 複雑なロジックの説明

### Task 6.2: notes.md更新
- [ ] 実装の記録
- [ ] 技術的判断の記録
- [ ] 発見した問題の記録
- [ ] 解決策の記録

### Task 6.3: Glossary更新
- [ ] Project定義追加
- [ ] ProjectCard定義追加
- [ ] EmptyState更新

---

## Checklist Summary

### Backend
- [ ] Project model
- [ ] list_projects command
- [ ] Helper functions
- [ ] Command registration

### Frontend Hooks & Utils
- [ ] Project types
- [ ] useProjects hook
- [ ] formatRelativeTime
- [ ] formatDuration

### Components
- [ ] HeroSection
- [ ] ProjectCard
- [ ] ProjectGrid
- [ ] EmptyProjectsState
- [ ] ProjectGridSkeleton

### Integration
- [ ] EmptyState redesign
- [ ] App.tsx integration
- [ ] CSS animations
- [ ] Page transition

### Polish
- [ ] Visual polish
- [ ] Microinteractions polish
- [ ] Error handling
- [ ] Performance check
- [ ] Manual testing

### Documentation
- [ ] Code comments
- [ ] notes.md
- [ ] Glossary

---

## Estimated Time

- Phase 1 (Backend): 1.5-2時間
- Phase 2 (Hooks & Utils): 40分
- Phase 3 (Components): 2.5-3時間
- Phase 4 (Integration): 1.5時間
- Phase 5 (Polish): 1.5時間
- Phase 6 (Documentation): 30分

**Total**: 8-9時間

---
**Created**: 2025-11-10
**Updated**: 2025-11-10 17:42 - 検索・削除・ソート・リネーム機能を追加
