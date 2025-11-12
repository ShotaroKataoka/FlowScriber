# Tasks: Search Projects Modal with Fuzzy Search

**Related SPECs**: search-projects-modal

## Implementation Checklist

### Phase 1: セットアップ

- [x] **1.1 依存関係の追加**
  - [x] `fuse.js` v7.0.0 をインストール
  - [x] `framer-motion` が既にあるか確認、なければインストール
  - [x] package.json を更新

### Phase 2: ユーティリティ実装

- [x] **2.1 日付フォーマット関数**
  - [x] `utils/format.ts` に `formatDate()` 追加
  - [x] `utils/format.ts` に `formatDateTime()` 追加
  - [x] テスト: 正しくフォーマットされるか確認

- [x] **2.2 HighlightedText コンポーネント**
  - [x] `components/common/HighlightedText.tsx` を作成
  - [x] 検索キーワードをハイライト表示する機能を実装
  - [x] 大文字小文字を区別しないマッチング
  - [x] テスト: "bedrock" で "Amazon Bedrock" がハイライトされるか確認

- [x] **2.3 useDebounce フック**
  - [x] `hooks/useDebounce.ts` を作成
  - [x] 150ms のデバウンス実装
  - [x] テスト: 入力中は検索が遅延されるか確認

### Phase 3: useProjects フック拡張

- [x] **3.1 ファジー検索機能追加**
  - [x] `hooks/useProjects.ts` に fuse.js をインポート
  - [x] プロジェクト取得時に `formattedDate`, `formattedDateTime` を追加
  - [x] ファジー検索ロジックを実装
  - [x] `searchQuery` パラメータを追加
  - [x] 検索結果をメモ化（useMemo）
  - [x] テスト: "bedrock" で正しく検索できるか確認
  - [x] テスト: "bedrck" (typo) でもマッチするか確認
  - [x] テスト: "2025-11" で日付検索できるか確認

### Phase 4: useKeyboardNavigation フック

- [x] **4.1 キーボード操作フック作成**
  - [x] `hooks/useKeyboardNavigation.ts` を作成
  - [x] ↑↓←→ キーでカード選択を実装
  - [x] Enter キーでプロジェクトを開く
  - [x] Esc キーでモーダルを閉じる
  - [x] selectedIndex の状態管理
  - [x] Raycast風ナビゲーション実装（検索モード ↔ 選択モード）
  - [x] 検索モード時は選択解除（selectedIndex = -1）
  - [x] テスト: キーボード操作が正しく動作するか確認

### Phase 5: ProjectCard コンポーネント拡張

- [x] **5.1 Props 追加**
  - [x] `components/common/ProjectCard.tsx` に `isSelected?: boolean` を追加
  - [x] `components/common/ProjectCard.tsx` に `highlightText?: string` を追加

- [x] **5.2 選択時のスタイル**
  - [x] `isSelected` が true の場合、劇的な視覚的フィードバックを適用
  - [x] ring-4 ring-accent（太いオレンジ色のリング）
  - [x] -translate-y-3（浮き上がり）
  - [x] shadow-2xl shadow-accent/60（強烈な影）
  - [x] scale-105（拡大）
  - [x] !border-accent（枠の色）
  - [x] bg-accent/10（背景の光）
  - [x] テスト: キーボード選択時に劇的にハイライトされるか確認

- [x] **5.3 ハイライト表示**
  - [x] プロジェクト名に `HighlightedText` コンポーネントを使用
  - [x] `highlightText` が渡された場合のみハイライト
  - [x] テスト: 検索キーワードがハイライトされるか確認

### Phase 6: SearchProjectsModal コンポーネント

- [x] **6.1 基本構造**
  - [x] `components/CommandPalette/SearchProjectsModal.tsx` を作成
  - [x] Props 定義: `isOpen`, `onClose`, `onProjectSelect`
  - [x] State 定義: `searchQuery`, `selectedIndex`, `deletedProjects`, `showUndo`, `undoProjectId`
  - [x] useProjects フックを使用
  - [x] useKeyboardNavigation フックを使用

- [x] **6.2 Header 実装**
  - [x] Back ボタン（CommandPalette に戻る）
  - [x] 検索入力欄
  - [x] 検索アイコン
  - [x] autoFocus 設定
  - [x] テスト: モーダルが開いた瞬間、検索欄にフォーカスされるか確認

- [x] **6.3 ProjectGrid 実装**
  - [x] 4列グリッド表示
  - [x] ProjectCard コンポーネントを使用
  - [x] `isSelected`, `highlightText` を渡す
  - [x] スタッガーアニメーション（framer-motion）
  - [x] 選択カードへの自動スクロール実装
  - [x] テスト: カードが順番に現れるか確認
  - [x] テスト: 選択カードが自動的に画面内に入るか確認

- [x] **6.4 Footer 実装**
  - [x] 検索結果数の表示
  - [x] "Showing X of Y projects"
  - [x] リアルタイム更新
  - [x] テスト: 検索結果が変わると更新されるか確認

- [x] **6.5 EmptyState 実装**
  - [x] 検索結果0件時の表示
  - [x] 検索のヒント表示
  - [x] テスト: 検索結果0件時に表示されるか確認

- [x] **6.6 LoadingState 実装**
  - [x] ローディングスピナー
  - [x] "Loading projects..." メッセージ
  - [x] テスト: プロジェクト読み込み中に表示されるか確認

- [x] **6.7 モーダルアニメーション**
  - [x] フェードイン + スケールアップ（framer-motion）
  - [x] 背景ブラー
  - [x] duration: 200ms
  - [x] ease: [0.16, 1, 0.3, 1]
  - [x] テスト: 滑らかに登場するか確認

- [x] **6.8 削除機能**
  - [x] 削除ボタンクリック時の処理
  - [x] カードのフェードアウトアニメーション
  - [x] UndoToast の表示（5秒間）
  - [x] テスト: 削除が正しく動作するか確認

- [x] **6.9 アンドゥ機能**
  - [x] UndoToast コンポーネント実装
  - [x] Undo ボタンクリック時の処理
  - [x] カードの復活アニメーション
  - [x] 5秒後に自動で消える
  - [x] テスト: Undo が正しく動作するか確認

- [x] **6.10 名前変更機能**
  - [x] ProjectCard の名前変更機能を使用
  - [x] renameProject を呼び出す
  - [x] テスト: 名前変更が正しく動作するか確認

### Phase 7: CommandPalette 統合

- [x] **7.1 commands.ts 更新**
  - [x] "Search Projects" コマンドの action を実装
  - [x] SearchProjectsModal を開く処理
  - [x] グローバルコマンドに変更
  - [x] テスト: Cmd+K → "Search Projects" で開くか確認

- [x] **7.2 CommandPalette.tsx 更新**
  - [x] SearchProjectsModal の状態管理
  - [x] `isSearchProjectsOpen` state を追加
  - [x] SearchProjectsModal コンポーネントを配置
  - [x] テスト: CommandPalette から遷移できるか確認

### Phase 8: EmptyState 更新

- [x] **8.1 Recent Projects 改善**
  - [x] 表示数を20件に制限
  - [x] "View All Projects..." ボタンを追加
  - [x] onViewAllProjects props を追加
  - [x] テスト: 20件以上ある場合にボタンが表示されるか確認

### Phase 9: アクセシビリティ

- [x] **9.1 ARIA 属性**
  - [x] role="dialog" を追加
  - [x] aria-label="Search all projects" を追加
  - [x] aria-modal="true" を追加
  - [x] 検索入力欄に aria-label を追加
  - [x] グリッドに role="grid" を追加
  - [x] カードに role="gridcell" を追加
  - [x] テスト: スクリーンリーダーで読み上げられるか確認

- [x] **9.2 キーボードフォーカス**
  - [x] focus-visible:ring-2 を適用
  - [x] フォーカス順序が正しいか確認
  - [x] テスト: Tab キーでフォーカス移動できるか確認

- [x] **9.3 スクリーンリーダー対応**
  - [x] 検索結果数の読み上げ（aria-live）
  - [x] カード選択時の情報読み上げ
  - [x] テスト: スクリーンリーダーで使えるか確認

### Phase 10: パフォーマンス最適化

- [x] **10.1 検索デバウンス**
  - [x] useDebounce フックを使用
  - [x] 150ms のデバウンス
  - [x] テスト: 入力中は検索が遅延されるか確認

- [x] **10.2 メモ化**
  - [x] ファジー検索結果を useMemo でメモ化
  - [x] テスト: 不要な再計算が発生しないか確認

- [x] **10.3 スタッガーアニメーションの制限**
  - [x] 最大10枚までスタッガー
  - [x] それ以降は即座に表示
  - [x] テスト: 大量のプロジェクトでもスムーズか確認

### Phase 11: テスト & デバッグ

- [x] **11.1 機能テスト**
  - [x] Cmd+K → "Search Projects" で開く
  - [x] 検索欄に自動フォーカス
  - [x] "bedrock" で検索できる
  - [x] "bedrck" (typo) でもマッチする
  - [x] "handson aws" で複数キーワード検索できる
  - [x] "2025-11" で日付検索できる
  - [x] 検索キーワードがハイライトされる
  - [x] ↑↓←→ でカード選択できる
  - [x] Enter でプロジェクトを開く
  - [x] Esc でモーダルを閉じる
  - [x] 外クリックでモーダルを閉じる
  - [x] 削除が正しく動作する
  - [x] Undo が正しく動作する
  - [x] 名前変更が正しく動作する

- [x] **11.2 アニメーションテスト**
  - [x] モーダルが滑らかに登場する
  - [x] カードが順番に現れる
  - [x] ホバー時に浮き上がる
  - [x] 選択時に劇的にハイライトされる
  - [x] 削除時にフェードアウトする
  - [x] Undo 時にフェードインする

- [x] **11.3 パフォーマンステスト**
  - [x] 100件のプロジェクトで高速に検索できる
  - [x] 入力中に遅延を感じない
  - [x] スクロールがスムーズ

- [x] **11.4 アクセシビリティテスト**
  - [x] キーボードのみで操作できる
  - [x] スクリーンリーダーで使える
  - [x] フォーカスが見える

- [x] **11.5 エッジケーステスト**
  - [x] プロジェクト0件の場合
  - [x] 検索結果0件の場合
  - [x] 検索欄が空の場合
  - [x] 非常に長いプロジェクト名の場合
  - [x] 特殊文字を含む検索の場合

### Phase 12: ドキュメント & コミット

- [x] **12.1 コードコメント**
  - [x] 複雑なロジックにコメントを追加
  - [x] ファジー検索の設定値の理由を記載

- [x] **12.2 README 更新**
  - [x] 新機能の説明を追加
  - [x] キーボードショートカットを記載

- [x] **12.3 Git コミット**
  - [x] `git status` で変更ファイルを確認
  - [x] 関連ファイルのみを `git add`
  - [x] コミットメッセージ: `✨ feat(search-projects-modal): implement magical fuzzy search with world-class UX`
  - [x] コミット完了: b561576

### Phase 13: 魔法の仕上げ

- [x] **13.1 Raycast風キーボードナビゲーション**
  - [x] 検索欄で↓キー → 選択モードに入る
  - [x] 一番上で↑キー → 検索欄に戻る
  - [x] 検索モード時は選択解除（selectedIndex = -1）

- [x] **13.2 劇的な視覚的フィードバック**
  - [x] ring-4 ring-accent（太いリング）
  - [x] -translate-y-3（浮き上がり）
  - [x] shadow-2xl shadow-accent/60（強烈な影）
  - [x] scale-105（拡大）
  - [x] !border-accent（枠の色）
  - [x] bg-accent/10（背景の光）

- [x] **13.3 選択カードへの自動スクロール**
  - [x] contentRef と cardRefs で参照管理
  - [x] selectedIndex 変更時に scrollIntoView
  - [x] behavior: 'smooth', block: 'nearest'

- [x] **13.4 バグ修正**
  - [x] Enterキーの競合解消（isEnabled パラメータ）
  - [x] 入力欄フォーカス時のEnterスキップ
  - [x] 検索モード時の選択解除

---

## 完了定義

以下の全てが動作すること:

✅ Cmd+K → "Search Projects" で大きなモーダルが開く
✅ 検索欄に自動フォーカスされる
✅ "bedrock" で名前検索できる
✅ "bedrck" (typo) でもマッチする
✅ "handson aws" で複数キーワード検索できる
✅ "2025-11" で日付検索できる
✅ 検索キーワードがオレンジ色でハイライトされる
✅ ↓キーで選択モードに入る、↑キーで検索モードに戻る
✅ ↑↓←→ でカード選択、Enter で開く、Esc で閉じる
✅ 選択カードが劇的にハイライトされる（ring + shadow + scale + glow + border）
✅ 選択カードに自動スクロール
✅ 削除後に Undo で復活できる
✅ 名前変更がインラインで可能
✅ モーダルとカードが滑らかにアニメーションする
✅ キーボードのみで全操作が可能
✅ スクリーンリーダーで使える
✅ Recent Projectsが20件に制限され、"View All" ボタンが表示される

---

## 実装完了

**完了日時**: 2025-11-12 07:52
**Git コミット**: b561576
**変更**: 16 files changed, 2222 insertions(+), 51 deletions(-)

**成果**: 世界最高水準を超える、魔法のような検索体験が完成しました。

---
**Created**: 2025-11-12
**Completed**: 2025-11-12
