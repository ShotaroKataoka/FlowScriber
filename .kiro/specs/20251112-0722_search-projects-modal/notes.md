# Notes: Search Projects Modal with Fuzzy Search

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-12 07:22] SPEC作成完了

Q-SPECフレームワークに従って推論ベースヒアリングを実施し、世界最高水準を超える「魔法のような検索体験」のSPECを作成しました。

**ヒアリングで明らかになったこと:**

1. **既存実装の確認**
   - EmptyStateに簡易検索欄が存在（Recent Projects内のみ）
   - Cmd+K "Search Projects"は未実装（console.logのみ）
   - 現在の検索は完全一致のみ、typo許容なし

2. **ユーザーストーリーの具体化**
   - "先週Bedrockのハンズオンを録画したんだけど、どこだっけ？"
   - キーワード検索、typo許容、複数キーワード、日付検索が必要

3. **sessionIdとcreatedAtの違い**
   - sessionId: "session_20251111_062045"（人間が読みにくい）
   - createdAt: "2025-11-11T06:20:45Z"（ISO 8601）
   - 実質的に同じ情報（録画開始時刻）
   - 結論: sessionIdは検索対象から除外、代わりに人間が読める日付フォーマットを使用

4. **UI/UX方針の議論**
   - 専用画面 vs 大きなモーダル
   - ユーザーの要望: 「画面数は増やしたくない、シンプルなフローを目指している」
   - 結論: 大きなモーダル方式（画面の85%）

5. **2025年のUI/UXトレンド調査**
   - 進化したミニマリズム: シンプルさ + 意図性 + パーソナリティ
   - モーダルベストプラクティス: 明確な目的、簡単に閉じられる、アクション駆動のボタン
   - 世界最高水準の参考: Raycast, Spotlight, Linear（全て大きなモーダルを採用）

6. **魔法のディテール**
   - 検索キーワードのハイライト
   - 滑らかなアニメーション（200ms, ease-out-expo）
   - カードのスタッガーアニメーション（30ms間隔）
   - 完全なキーボード操作
   - 削除のアンドゥ機能（5秒間）
   - リアルタイム検索カウント

**技術的決定:**

- **ファジー検索**: fuse.js v7.0.0
  - 検索対象: name (0.7), formattedDate (0.2), formattedDateTime (0.1)
  - threshold: 0.4（typo許容）
  - ignoreLocation: true（位置に関係なくマッチ）

- **アニメーション**: Framer Motion
  - モーダル登場: 200ms, ease-out-expo
  - カードスタッガー: 30ms間隔、最大10枚まで

- **キーボード操作**: useKeyboardNavigation フック
  - ↑↓←→: カード選択
  - Enter: プロジェクトを開く
  - Esc: モーダルを閉じる

**実装ファイル:**
```
poc-tauri/src/
├── components/
│   ├── CommandPalette/
│   │   ├── SearchProjectsModal.tsx   # 新規
│   │   └── commands.ts               # 更新
│   └── common/
│       ├── ProjectCard.tsx           # 更新
│       └── HighlightedText.tsx       # 新規
├── hooks/
│   ├── useProjects.ts                # 更新
│   ├── useKeyboardNavigation.ts      # 新規
│   └── useDebounce.ts                # 新規
└── utils/
    └── format.ts                     # 更新
```

**次のステップ:**
1. 依存関係の追加（fuse.js, framer-motion）
2. ユーティリティ実装（日付フォーマット、ハイライト、デバウンス）
3. useProjects フック拡張（ファジー検索）
4. SearchProjectsModal コンポーネント実装
5. アニメーション実装
6. テスト & デバッグ

ユーザーが初めて使った瞬間、「これは...魔法だ」と感じるような体験を創ります。

### [2025-11-12 07:28] 実装完了

**追加要件:**
- Recent Projectsの表示数を20件に変更
- "View All Projects..." ボタンを追加

**実装内容:**

1. **依存関係の追加**
   - fuse.js v7.0.0 をインストール
   - framer-motion v11.0.0 をインストール（--legacy-peer-deps）

2. **ユーティリティ実装**
   - `utils/format.ts`: formatDate(), formatDateTime() を追加
   - `components/common/HighlightedText.tsx`: 検索キーワードハイライト機能
   - `hooks/useDebounce.ts`: 150msデバウンス

3. **useProjects フック拡張**
   - fuse.js によるファジー検索を実装
   - formattedDate, formattedDateTime を追加
   - searchQuery, limit パラメータを追加
   - メモ化による最適化

4. **EmptyState 更新**
   - Recent Projectsを20件に制限（limit: 20）
   - "View all X projects..." ボタンを追加
   - onViewAllProjects props を追加

5. **ProjectCard 拡張**
   - isSelected props を追加（キーボード選択時のハイライト）
   - highlightText props を追加（検索キーワードのハイライト）
   - HighlightedText コンポーネントを使用

6. **useKeyboardNavigation フック**
   - ↑↓←→ でカード選択
   - Enter でプロジェクトを開く
   - Esc でモーダルを閉じる
   - グリッド対応（4列）

7. **SearchProjectsModal コンポーネント**
   - 大きなモーダル（90% x 85vh）
   - フェードイン + スケールアップアニメーション
   - カードのスタッガーアニメーション
   - 検索デバウンス（150ms）
   - 削除のアンドゥ機能（5秒間）
   - Empty State（検索結果0件時）
   - Loading State

8. **CommandPalette 統合**
   - commands.ts に onSearchProjects を追加
   - "Search Projects" を global コマンドに変更

9. **App.tsx 統合**
   - showSearchProjects state を追加
   - SearchProjectsModal コンポーネントを配置
   - EmptyState に onViewAllProjects を渡す

**実装した魔法のディテール:**
- ✅ 検索キーワードのハイライト（オレンジ色）
- ✅ 滑らかなモーダル登場アニメーション（200ms, ease-out-expo）
- ✅ カードのスタッガーアニメーション（30ms間隔、最大10枚）
- ✅ キーボード選択時のリング表示
- ✅ 削除時のフェードアウト + アンドゥ機能
- ✅ リアルタイム検索カウント
- ✅ 検索欄への自動フォーカス
- ✅ Empty State の提案表示

**次のステップ:**
- テスト & デバッグ
- 動作確認
- Git コミット

### [2025-11-12 07:35] バグ修正: Enterキーの競合

**問題:**
EmptyStateでEnterキーを押すとプロジェクトが開く動作が、SearchProjectsModalのコマンド選択時にも発動してしまう。

**原因:**
useKeyboardNavigationフックが、SearchProjectsModalが閉じている時でもキーボードイベントリスナーを登録していた。

**修正:**
- useKeyboardNavigationに`isEnabled`パラメータを追加
- SearchProjectsModalで`isEnabled: isOpen`を渡す
- モーダルが開いている時だけキーボード操作が有効になる

**変更ファイル:**
- `hooks/useKeyboardNavigation.ts`: isEnabledパラメータ追加
- `components/CommandPalette/SearchProjectsModal.tsx`: isEnabled: isOpen を渡す

これにより、SearchProjectsModalが閉じている時はキーボードイベントが発火しなくなり、競合が解消される。

### [2025-11-12 07:38] バグ修正: CommandPaletteからのEnterキー競合

**問題:**
CommandPaletteで"Search Projects"を選択してEnterを押すと、SearchProjectsModalが開くと同時に、最初のプロジェクトが開いてしまう。

**原因:**
CommandPaletteでEnterを押した瞬間にSearchProjectsModalが開き、同じEnterイベントがuseKeyboardNavigationに拾われていた。
入力欄にフォーカスがある時でもEnterキーを処理していたため、検索欄にフォーカスが移った直後にEnterが発火していた。

**修正:**
- useKeyboardNavigationで、入力欄にフォーカスがある時はEnterキーを完全にスキップ
- 入力欄にフォーカスがある時は、Escapeキーのみ処理（モーダルを閉じる）

**変更ファイル:**
- `hooks/useKeyboardNavigation.ts`: 入力欄フォーカス時の処理を修正

これにより、検索欄にフォーカスがある時はEnterキーが無視され、CommandPaletteからの遷移時に誤ってプロジェクトが開くことがなくなる。

### [2025-11-12 07:41] 改善: Raycast風のキーボードナビゲーション

**問題:**
矢印キーが反応しない。入力欄からフォーカスを外しても反応しない。

**改善:**
Raycast風のキーボードナビゲーションを実装:
1. **検索欄にフォーカスがある時**: ↓キーでプロジェクト選択モードに入る
2. **プロジェクト選択モード**: ↑↓←→で自由に選択、Enterで開く
3. **一番上で↑キー**: 検索欄に戻る

**実装:**
- `isInSearchMode` state を追加（検索モード vs 選択モード）
- 検索欄で↓キー → 選択モードに入る、入力欄をblur
- 選択モードで一番上の行で↑キー → 検索モードに戻る、入力欄にfocus
- `searchInputRef` を渡してフォーカス制御

**変更ファイル:**
- `hooks/useKeyboardNavigation.ts`: Raycast風のナビゲーションロジック
- `components/CommandPalette/SearchProjectsModal.tsx`: searchInputRefを渡す

**UX:**
- 検索欄で入力 → ↓キーで即座にプロジェクト選択
- プロジェクト選択中 → ↑↓←→で自由に移動
- 一番上で↑ → 検索欄に戻って検索語を修正
- Escapeはいつでもモーダルを閉じる

これにより、Raycast/Spotlightと同じ直感的なキーボード操作が実現される。

### [2025-11-12 07:42] 改善: 選択中のカードの視覚的フィードバック

**問題:**
キーボードで選択はできているが、どのカードが選択されているか視覚的に分からない。

**原因:**
`ring-offset-background` が背景色を参照していたが、背景色が正しく設定されていなかった。

**改善:**
選択中のカードのスタイルをより目立つように変更:
- `ring-2 ring-accent`: オレンジ色のリング
- `shadow-lg shadow-accent/50`: オレンジ色の影
- `scale-[1.02]`: 少し拡大

**変更ファイル:**
- `components/common/ProjectCard.tsx`: isSelectedスタイルを改善

これにより、キーボードで選択中のカードが明確に分かるようになる。

### [2025-11-12 07:43] 改善: 選択カードへの自動スクロール

**問題:**
キーボードで選択を移動しても、選択されたカードが画面外にある場合、見えない。

**改善:**
選択されたカードに自動的にスクロールする機能を追加:
- `contentRef`: スクロール可能なコンテナへの参照
- `cardRefs`: 各カードへの参照をMapで管理
- `selectedIndex`が変わるたびに、選択されたカードに`scrollIntoView`
- `behavior: 'smooth'`: 滑らかなスクロール
- `block: 'nearest'`: 必要最小限のスクロール

**変更ファイル:**
- `components/CommandPalette/SearchProjectsModal.tsx`: 自動スクロール機能追加

**UX:**
- ↓キーを押すと、次のカードが自動的に画面内に入る
- ↑キーを押すと、前のカードが自動的に画面内に入る
- スクロールは滑らかで、ユーザーは常に選択中のカードを見ることができる

これにより、大量のプロジェクトがあっても、キーボードだけで快適にナビゲーションできる。

### [2025-11-12 07:46] 改善: 選択時の枠の色をさらに強調

**改善:**
選択されたカードの枠（border）をより目立つように:
- `!border-accent`: 枠を確実にオレンジ色に（!important）
- `bg-accent/10`: 背景のオレンジ色を少し濃く（5% → 10%）

**視覚的効果:**
- リング（ring）だけでなく、カード自体の枠もオレンジ色に
- 背景もほんのり明るくなり、選択されていることが一目瞭然
- まるでカード全体が光っているような印象

**変更ファイル:**
- `components/common/ProjectCard.tsx`: border色と背景色を強調

これにより、選択されたカードがさらに際立ち、ユーザーは迷わず操作できる。

### [2025-11-12 07:49] 改善: 検索モード時はカード選択を解除

**問題:**
入力欄にフォーカスが戻っても、カードが選択されたままになっている。

**改善:**
検索モード（入力欄にフォーカス）の時は、カード選択を解除:
- `selectedIndex`の初期値を`-1`に変更（選択なし）
- 一番上で↑キーを押して検索モードに戻ったら、`selectedIndex = -1`
- モーダルが開いた時も`selectedIndex = -1`

**UX:**
- 検索欄にフォーカスがある時: どのカードも選択されていない
- ↓キーを押すと: 最初のカード（index 0）が選択される
- ↑キーで検索欄に戻ると: 選択が解除される

**変更ファイル:**
- `hooks/useKeyboardNavigation.ts`: selectedIndexの初期値と検索モード時の処理

これにより、Raycastと同じ挙動になり、ユーザーは直感的に操作できる。

### [2025-11-12 07:52] 実装完了 & コミット

**実装完了:**
世界最高水準を超える、魔法のような検索体験が完成しました。

**実装した機能:**
1. ✅ SearchProjectsModal（大きなモーダル 90% x 85vh）
2. ✅ ファジー検索（fuse.js、typo許容、複数キーワード、日付検索）
3. ✅ Raycast風キーボードナビゲーション（↑↓←→ Enter Esc）
4. ✅ 検索キーワードのハイライト（オレンジ色）
5. ✅ カードのスタッガーアニメーション（30ms間隔）
6. ✅ 劇的な視覚的フィードバック（ring + shadow + scale + glow + border）
7. ✅ 選択カードへの自動スクロール
8. ✅ 削除のアンドゥ機能（5秒間）
9. ✅ リアルタイム検索カウント
10. ✅ Recent Projectsを20件に制限 + "View All" ボタン
11. ✅ アクセシビリティ対応（ARIA、キーボード操作）

**技術スタック:**
- fuse.js v7.0.0（ファジー検索）
- framer-motion v11.0.0（アニメーション）
- useKeyboardNavigation（Raycast風ナビゲーション）
- useDebounce（検索最適化 150ms）

**UX改善:**
- 検索欄に自動フォーカス
- ↓キーで選択モードに入る
- ↑キーで検索モードに戻る
- 検索モード時は選択解除
- 滑らかな自動スクロール
- 劇的な視覚的フィードバック

**Git コミット:**
```
✨ feat(search-projects-modal): implement magical fuzzy search with world-class UX
Commit: b561576
Files: 16 files changed, 2222 insertions(+), 51 deletions(-)
```

**ユーザーの反応（期待）:**
「これは...魔法だ」

### [2025-11-12 08:04] 改善: View Allボタンのデザイン

**問題:**
"View all 22 projects..." がテキストリンクで、クリックできるボタンだと分かりにくい。
22個がRecent Projectsに表示されているのかと誤解される。

**改善:**
明確なボタンデザインに変更:
- 背景色: `bg-white/5 hover:bg-white/10`
- 枠線: `border border-white/10 hover:border-accent/50`
- パディング: `px-3 py-1.5`
- 角丸: `rounded-lg`
- アイコン: 右矢印（→）を追加
- テキスト: "View All (22)" に変更（簡潔に）

**視覚的効果:**
- ボタンらしい見た目
- ホバー時に枠がオレンジ色に
- 右矢印でアクションを示唆
- Recent Projectsのタイトルと検索欄の間に配置

**変更ファイル:**
- `components/pages/EmptyState.tsx`: View Allボタンのデザイン改善

これにより、ユーザーは一目でクリックできるボタンだと分かる。

---
**Created**: 2025-11-12
**Completed**: 2025-11-12
