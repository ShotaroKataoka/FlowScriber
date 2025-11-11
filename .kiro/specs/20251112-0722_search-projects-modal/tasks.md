# Tasks: Search Projects Modal with Fuzzy Search

**Related SPECs**: search-projects-modal

## Implementation Checklist

### Phase 1: セットアップ

- [ ] **1.1 依存関係の追加**
  - [ ] `fuse.js` v7.0.0 をインストール
  - [ ] `framer-motion` が既にあるか確認、なければインストール
  - [ ] package.json を更新

### Phase 2: ユーティリティ実装

- [ ] **2.1 日付フォーマット関数**
  - [ ] `utils/format.ts` に `formatDate()` 追加
    - 入力: ISO 8601 ("2025-11-11T06:20:45Z")
    - 出力: "2025-11-11"
  - [ ] `utils/format.ts` に `formatDateTime()` 追加
    - 入力: ISO 8601 ("2025-11-11T06:20:45Z")
    - 出力: "2025-11-11 06:20"
  - [ ] テスト: 正しくフォーマットされるか確認

- [ ] **2.2 HighlightedText コンポーネント**
  - [ ] `components/common/HighlightedText.tsx` を作成
  - [ ] 検索キーワードをハイライト表示する機能を実装
  - [ ] 大文字小文字を区別しないマッチング
  - [ ] テスト: "bedrock" で "Amazon Bedrock" がハイライトされるか確認

- [ ] **2.3 useDebounce フック**
  - [ ] `hooks/useDebounce.ts` を作成
  - [ ] 150ms のデバウンス実装
  - [ ] テスト: 入力中は検索が遅延されるか確認

### Phase 3: useProjects フック拡張

- [ ] **3.1 ファジー検索機能追加**
  - [ ] `hooks/useProjects.ts` に fuse.js をインポート
  - [ ] プロジェクト取得時に `formattedDate`, `formattedDateTime` を追加
  - [ ] ファジー検索ロジックを実装
    - keys: name (0.7), formattedDate (0.2), formattedDateTime (0.1)
    - threshold: 0.4
    - ignoreLocation: true
    - minMatchCharLength: 2
  - [ ] `searchQuery` パラメータを追加
  - [ ] 検索結果をメモ化（useMemo）
  - [ ] テスト: "bedrock" で正しく検索できるか確認
  - [ ] テスト: "bedrck" (typo) でもマッチするか確認
  - [ ] テスト: "2025-11" で日付検索できるか確認

### Phase 4: useKeyboardNavigation フック

- [ ] **4.1 キーボード操作フック作成**
  - [ ] `hooks/useKeyboardNavigation.ts` を作成
  - [ ] ↑↓←→ キーでカード選択を実装
  - [ ] Enter キーでプロジェクトを開く
  - [ ] Esc キーでモーダルを閉じる
  - [ ] selectedIndex の状態管理
  - [ ] テスト: キーボード操作が正しく動作するか確認

### Phase 5: ProjectCard コンポーネント拡張

- [ ] **5.1 Props 追加**
  - [ ] `components/common/ProjectCard.tsx` に `isSelected?: boolean` を追加
  - [ ] `components/common/ProjectCard.tsx` に `highlightText?: string` を追加

- [ ] **5.2 選択時のスタイル**
  - [ ] `isSelected` が true の場合、ring-2 ring-accent を適用
  - [ ] テスト: キーボード選択時にハイライトされるか確認

- [ ] **5.3 ハイライト表示**
  - [ ] プロジェクト名に `HighlightedText` コンポーネントを使用
  - [ ] `highlightText` が渡された場合のみハイライト
  - [ ] テスト: 検索キーワードがハイライトされるか確認

### Phase 6: SearchProjectsModal コンポーネント

- [ ] **6.1 基本構造**
  - [ ] `components/CommandPalette/SearchProjectsModal.tsx` を作成
  - [ ] Props 定義: `isOpen`, `onClose`, `onProjectSelect`
  - [ ] State 定義: `searchQuery`, `selectedIndex`, `deletedProjects`, `showUndo`, `undoProjectId`
  - [ ] useProjects フックを使用
  - [ ] useKeyboardNavigation フックを使用

- [ ] **6.2 Header 実装**
  - [ ] Back ボタン（CommandPalette に戻る）
  - [ ] 検索入力欄
  - [ ] 検索アイコン
  - [ ] autoFocus 設定
  - [ ] テスト: モーダルが開いた瞬間、検索欄にフォーカスされるか確認

- [ ] **6.3 ProjectGrid 実装**
  - [ ] 4列グリッド表示
  - [ ] ProjectCard コンポーネントを使用
  - [ ] `isSelected`, `highlightText` を渡す
  - [ ] スタッガーアニメーション（framer-motion）
    - delay: Math.min(index * 0.03, 0.3)
  - [ ] テスト: カードが順番に現れるか確認

- [ ] **6.4 Footer 実装**
  - [ ] 検索結果数の表示
  - [ ] "Showing X of Y projects"
  - [ ] リアルタイム更新
  - [ ] テスト: 検索結果が変わると更新されるか確認

- [ ] **6.5 EmptyState 実装**
  - [ ] 検索結果0件時の表示
  - [ ] 検索のヒント表示
    - "handson" for tutorials
    - "2025-11" for recent ones
    - "aws" for cloud projects
  - [ ] テスト: 検索結果0件時に表示されるか確認

- [ ] **6.6 LoadingState 実装**
  - [ ] ローディングスピナー
  - [ ] "Loading projects..." メッセージ
  - [ ] テスト: プロジェクト読み込み中に表示されるか確認

- [ ] **6.7 モーダルアニメーション**
  - [ ] フェードイン + スケールアップ（framer-motion）
  - [ ] 背景ブラー
  - [ ] duration: 200ms
  - [ ] ease: [0.16, 1, 0.3, 1]
  - [ ] テスト: 滑らかに登場するか確認

- [ ] **6.8 削除機能**
  - [ ] 削除ボタンクリック時の処理
  - [ ] カードのフェードアウトアニメーション
  - [ ] UndoToast の表示（5秒間）
  - [ ] テスト: 削除が正しく動作するか確認

- [ ] **6.9 アンドゥ機能**
  - [ ] UndoToast コンポーネント実装
  - [ ] Undo ボタンクリック時の処理
  - [ ] カードの復活アニメーション
  - [ ] 5秒後に自動で消える
  - [ ] テスト: Undo が正しく動作するか確認

- [ ] **6.10 名前変更機能**
  - [ ] ProjectCard の名前変更機能を使用
  - [ ] renameProject を呼び出す
  - [ ] テスト: 名前変更が正しく動作するか確認

### Phase 7: CommandPalette 統合

- [ ] **7.1 commands.ts 更新**
  - [ ] "Search Projects" コマンドの action を実装
  - [ ] SearchProjectsModal を開く処理
  - [ ] テスト: Cmd+K → "Search Projects" で開くか確認

- [ ] **7.2 CommandPalette.tsx 更新**
  - [ ] SearchProjectsModal の状態管理
  - [ ] `isSearchProjectsOpen` state を追加
  - [ ] SearchProjectsModal コンポーネントを配置
  - [ ] テスト: CommandPalette から遷移できるか確認

### Phase 8: アクセシビリティ

- [ ] **8.1 ARIA 属性**
  - [ ] role="dialog" を追加
  - [ ] aria-label="Search all projects" を追加
  - [ ] aria-modal="true" を追加
  - [ ] 検索入力欄に aria-label を追加
  - [ ] グリッドに role="grid" を追加
  - [ ] カードに role="gridcell" を追加
  - [ ] テスト: スクリーンリーダーで読み上げられるか確認

- [ ] **8.2 キーボードフォーカス**
  - [ ] focus-visible:ring-2 を適用
  - [ ] フォーカス順序が正しいか確認
  - [ ] テスト: Tab キーでフォーカス移動できるか確認

- [ ] **8.3 スクリーンリーダー対応**
  - [ ] 検索結果数の読み上げ（aria-live）
  - [ ] カード選択時の情報読み上げ
  - [ ] テスト: スクリーンリーダーで使えるか確認

### Phase 9: パフォーマンス最適化

- [ ] **9.1 検索デバウンス**
  - [ ] useDebounce フックを使用
  - [ ] 150ms のデバウンス
  - [ ] テスト: 入力中は検索が遅延されるか確認

- [ ] **9.2 メモ化**
  - [ ] ファジー検索結果を useMemo でメモ化
  - [ ] テスト: 不要な再計算が発生しないか確認

- [ ] **9.3 スタッガーアニメーションの制限**
  - [ ] 最大10枚までスタッガー
  - [ ] それ以降は即座に表示
  - [ ] テスト: 大量のプロジェクトでもスムーズか確認

### Phase 10: テスト & デバッグ

- [ ] **10.1 機能テスト**
  - [ ] Cmd+K → "Search Projects" で開く
  - [ ] 検索欄に自動フォーカス
  - [ ] "bedrock" で検索できる
  - [ ] "bedrck" (typo) でもマッチする
  - [ ] "handson aws" で複数キーワード検索できる
  - [ ] "2025-11" で日付検索できる
  - [ ] 検索キーワードがハイライトされる
  - [ ] ↑↓←→ でカード選択できる
  - [ ] Enter でプロジェクトを開く
  - [ ] Esc でモーダルを閉じる
  - [ ] 外クリックでモーダルを閉じる
  - [ ] 削除が正しく動作する
  - [ ] Undo が正しく動作する
  - [ ] 名前変更が正しく動作する

- [ ] **10.2 アニメーションテスト**
  - [ ] モーダルが滑らかに登場する
  - [ ] カードが順番に現れる
  - [ ] ホバー時に浮き上がる
  - [ ] 削除時にフェードアウトする
  - [ ] Undo 時にフェードインする

- [ ] **10.3 パフォーマンステスト**
  - [ ] 100件のプロジェクトで高速に検索できる
  - [ ] 入力中に遅延を感じない
  - [ ] スクロールがスムーズ

- [ ] **10.4 アクセシビリティテスト**
  - [ ] キーボードのみで操作できる
  - [ ] スクリーンリーダーで使える
  - [ ] フォーカスが見える

- [ ] **10.5 エッジケーステスト**
  - [ ] プロジェクト0件の場合
  - [ ] 検索結果0件の場合
  - [ ] 検索欄が空の場合
  - [ ] 非常に長いプロジェクト名の場合
  - [ ] 特殊文字を含む検索の場合

### Phase 11: ドキュメント & コミット

- [ ] **11.1 コードコメント**
  - [ ] 複雑なロジックにコメントを追加
  - [ ] ファジー検索の設定値の理由を記載

- [ ] **11.2 README 更新**
  - [ ] 新機能の説明を追加
  - [ ] キーボードショートカットを記載

- [ ] **11.3 Git コミット**
  - [ ] `git status` で変更ファイルを確認
  - [ ] 関連ファイルのみを `git add`
  - [ ] コミットメッセージ: `✨ feat(search-projects-modal): implement fuzzy search with magical UX`
  - [ ] コミット内容:
    ```
    - Add SearchProjectsModal with large modal design
    - Implement fuzzy search using fuse.js
    - Add keyboard navigation (↑↓←→ Enter Esc)
    - Add search keyword highlighting
    - Add stagger animations for cards
    - Add undo functionality for deletion
    - Add accessibility support (ARIA, screen reader)
    
    SPEC: 20251112-0722_search-projects-modal
    ```

### Phase 12: 魔法の仕上げ（オプション）

- [ ] **12.1 マイクロインタラクション**
  - [ ] カードホバー時のサムネイル拡大
  - [ ] 検索結果数のカウントアップアニメーション
  - [ ] 削除時の「シュッ」という効果音（オプション）

- [ ] **12.2 パフォーマンス表示**
  - [ ] "Found 12 results in 8ms" の表示（開発モードのみ）

- [ ] **12.3 イースターエッグ**
  - [ ] "magic" と検索すると全カードがキラキラ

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
✅ ↑↓←→ でカード選択、Enter で開く、Esc で閉じる
✅ 削除後に Undo で復活できる
✅ 名前変更がインラインで可能
✅ モーダルとカードが滑らかにアニメーションする
✅ キーボードのみで全操作が可能
✅ スクリーンリーダーで使える

---
**Created**: 2025-11-12
