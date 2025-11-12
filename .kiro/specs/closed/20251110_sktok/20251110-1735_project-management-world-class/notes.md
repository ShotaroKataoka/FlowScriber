# Notes: 世界トップクラスのプロジェクト管理UI

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-10 17:35] SPEC作成完了

Q-SPECフレームワークに従って推論ベースインタビューを実施し、小SPEC-17「世界トップクラスのプロジェクト管理UI」を作成した。

**背景**:
- 現在のEmptyStateは新規録画ボタンのみで、過去のプロジェクトが見えない
- ユーザーは作業を再開できない
- 世界を獲るためには、最初の画面で「すごい」と思わせる必要がある

**設計方針**:
- Linear/Notion/Stripe/Figma級のUI
- "Delightful Efficiency" - 効率性と喜びの両立
- Microinteractions（Stagger animation, Hover effects, Click effects）
- Glassmorphism + 多層シャドウ

**実装内容**:
1. **Hero Section**: 大胆なタイポグラフィ + Primary CTA
2. **Recent Projects Grid**: 4列グリッド、最大8件
3. **ProjectCard**: サムネイル + 情報 + Microinteractions
4. **Empty State**: プロジェクトがない場合の表示
5. **Backend**: list_projects command

**技術的判断**:
- EmptyState拡張アプローチ（既存の2画面構成を維持）
- Stagger animation（50ms遅延）
- Hover effects（Lift -8px, Glow, Scale 1.02, Border）
- サムネイル: 最初のフレーム（frame_0.000.png）
- プロジェクト名: session_idから生成（"Recording YYYY-MM-DD HH:MM"）

**想定期間**: 6-7時間

次のステップ: Phase 1（Backend Implementation）から実装開始。

### [2025-11-10 17:42] 機能追加: 検索・削除・ソート・リネーム

ユーザーからのフィードバック: 「B. リネームも欲しい。」

**評価結果**:
- 現在の設計: 70点/100点（ビジュアルは世界レベルだが、機能が不足）
- 検索・削除・ソート・リネームを追加: 90点/100点（世界で通用するレベル）

**追加機能**:
1. **検索機能**（Critical） - プロジェクト名でリアルタイム検索
2. **削除機能**（Important） - Hover時に削除ボタン表示、確認モーダル
3. **ソート機能**（Important） - 日付、名前、フレーム数でソート
4. **リネーム機能**（Important） - インライン編集（ダブルクリック or 鉛筆アイコン）

**技術的判断**:
- `project.json`を新規作成してプロジェクト名を保存
- useProjects()に検索・ソート機能を内包
- 削除時は確認モーダルを表示（安全性）
- リネームはインライン編集（UX重視）

**想定期間**: 6-7時間 → 8-9時間（+2時間）

これで世界で通用するレベルに到達する。

---
**Created**: 2025-11-10


### [2025-11-10 21:59] Phase 1-4 実装完了

Phase 1（Backend）からPhase 4（Integration & Animations）までの実装が完了した。

**実装済み機能**:

**Phase 1: Backend Implementation**
- `src-tauri/src/models/project.rs`: Project構造体定義
- `src-tauri/src/commands/projects.rs`: 
  - `list_projects()`: プロジェクト一覧取得
  - `delete_project()`: プロジェクト削除
  - `rename_project()`: プロジェクト名変更
  - Helper functions: `format_session_name()`, `find_first_thumbnail()`, `get_session_stats()`, `load_project_name()`, `extract_project_info()`
- `src-tauri/src/lib.rs`: コマンド登録完了

**Phase 2: Frontend Hooks & Utils**
- `src/types/project.ts`: Project型定義
- `src/hooks/useProjects.ts`: プロジェクト管理フック（検索・ソート・削除・リネーム機能含む）
- `src/utils/format.ts`: `formatRelativeTime()`, `formatDuration()`実装

**Phase 3: Component Implementation**
- `src/components/pages/EmptyState.tsx`: 完全リデザイン
  - HeroSection: グラデーションタイトル + キャッチコピー + CTA
  - ProjectGrid: 4列グリッド、最大8件表示
  - SearchBar: リアルタイム検索
  - SortSelector: 日付・名前・フレーム数でソート
  - EmptyProjectsState: プロジェクトがない場合の表示
  - ProjectGridSkeleton: ローディング表示
- `src/components/common/ProjectCard.tsx`: 
  - サムネイル + Play overlay
  - Hover effects（Lift -8px, Glow, Scale 1.02, Border）
  - 削除ボタン（Hover時表示）
  - インライン編集（Edit2アイコンクリック）
  - Stagger animation（50ms × index）

**Phase 4: Integration & Animations**
- `src/App.tsx`: handleProjectSelect実装、EmptyStateにonProjectSelect渡す
- `src/index.css`: @keyframes fade-in追加、prefers-reduced-motion対応
- 削除確認: Toast表示（3秒間、再度クリックで確認）

**技術的判断**:
- 削除確認はモーダルではなくToastで実装（UX重視）
- リネームはインライン編集（ダブルクリックではなくEdit2アイコン）
- サムネイルパスは絶対パス（`convertFileSrc()`で変換）
- プロジェクト名は`project.json`に保存、なければsession_idから生成

**残タスク**:
- Phase 4.4: Page Transition（isTransitioning state）
- Phase 5: Polish & Testing
- Phase 6: Documentation & Cleanup

**次のステップ**: Phase 5（Polish & Testing）に進み、実際の動作確認とビジュアル調整を行う。


### [2025-11-10 22:13] サムネイル表示問題の解決

Recent Projectsでサムネイルが表示されない問題を発見し、解決した。

**問題**:
- ProjectCardで`project.thumbnailPath`が`undefined`
- Rust側は`thumbnail_path`（snake_case）で返していた
- TypeScript側は`thumbnailPath`（camelCase）を期待

**原因**:
- Rustの`Project`構造体に`#[serde(rename_all = "camelCase")]`が欠けていた
- serdeがデフォルトでsnake_caseのまま返していた

**解決策**:
1. `src-tauri/src/models/project.rs`に`#[serde(rename_all = "camelCase")]`を追加
2. `window.__TAURI__.core.convertFileSrc`を使用（TimelineCanvasと同じ実装）

**技術的判断**:
- Tauri v2では`convertFileSrc`のインポートパスが変更されている
- `@tauri-apps/api/core`や`@tauri-apps/api/tauri`ではなく、`window.__TAURI__.core`を使用するのが正しい
- 既存のTimelineCanvasの実装を参考にした

**結果**:
- サムネイルが正常に表示されるようになった
- プロジェクトカードのビジュアルが完成

**Related commits**: 
- `e07b29c`: convertFileSrcのインポート修正（失敗）
- `ebaf216`: window.__TAURI__.core使用に変更
- `f571808`: 重複import削除
- `d79a872`: camelCase serialization追加（解決）


### [2025-11-10 22:52] 世界レベルのUI実装完了

根本的な設計見直しから、世界トップクラスのUIを実装した。

**設計の根本的見直し**:
- Empty State（プロジェクト0件）と Normal State（プロジェクトあり）を完全に分離
- 2つの異なる画面として設計（UXの基本原則）
- 横スクロールカルーセル採用（Netflix/Spotify/Arc Browser パターン）

**Screen A（First Launch - プロジェクト0件）**:
- フルスクリーン、中央配置
- 大きなタイトル + サブタイトル
- シンプルな白ボタン（録画を開始）
- Feature Cards削除（説明不要、使えばわかる）

**Screen B（Project Dashboard - プロジェクトあり）**:
- Hero Section（60%）: Logo + 大きな録画ボタン（中央）
- Project Carousel（40%）: 横スクロール、1行のみ
- 録画ボタンが常に最優先アクション

**世界レベルのカルーセル実装**:
1. **Navigation**: 左右矢印（Hover時にフェードイン）
2. **Visual Cues**: 右端グラデーション（もっとコンテンツがある）
3. **Search**: 維持（ユーザーが意図的に名前付け）
4. **Sort**: 削除（日時順が自然）

**Microinteractions**:
- 検索フォーカス: アクセントボーダー + 微細なグロー
- 矢印Hover: Scale 1.1 + 背景明るく
- 矢印クリック: Scale 0.95 + スムーズスクロール
- カードHover: Lift (-translate-y-2) + Glow + Scale (1.02)
- スムーズトランジション（200-300ms ease-out）

**細部の調整**:
- メタ情報: text-tertiary → text-secondary（読みやすさ向上）
- タイトル: truncate → line-clamp-2（2行表示）
- カードサイズ: 240px（コンパクト）
- 比率: 60/40（Hero/Carousel）

**技術的判断**:
- Linear/Notion/Figmaの設計原則を参考
- Minimalism: 黒・白・グレー、最小限の要素
- Smooth, Natural Transitions: 過剰ではなく、心地よい
- Action-driven CTA: 録画が最優先
- Purposeful Motion: 全てのアニメーションが計算され、滑らか

**結果**:
- 世界トップクラスのUI/UX
- Delightful Efficiency（効率性と喜びの両立）
- Intuitive interactions（直感的なインタラクション）
- Surprising details（驚きのディテール）

**Related commits**:
- `7d26a52`: 2画面分離 + 横スクロール設計
- `056d13e`: 2画面実装
- `015ffbd`: 中央ボタン + 1行カルーセル
- `a1140a4`: 6:4比率 + カルーセルベストプラクティス
- `632295f`: 世界レベルのカルーセル + microinteractions
- `fbf1a36`: メタ情報の可読性向上
- `fa3d0c2`: 2行タイトル表示
