# Tasks: UI実装

**Related SPECs**: 20251108-1814_ui-implementation

## Phase 1: デザインシステム構築

### 1.1 TailwindCSS導入
- [x] TailwindCSSインストール (`npm install -D tailwindcss postcss autoprefixer`)
- [x] `tailwind.config.js` 作成
- [x] `postcss.config.js` 作成
- [x] `src/styles/globals.css` にTailwindディレクティブ追加

### 1.2 カラーパレット設定
- [x] `tailwind.config.js` にカラーパレット定義
  - bg-primary, bg-secondary, bg-tertiary
  - accent (AWS Orange)
  - text-primary, text-secondary, text-tertiary
  - status colors
- [x] Glassmorphism用のbackdrop-blur設定

### 1.3 共通コンポーネント作成
- [x] `src/components/common/Button.tsx` 作成
  - Primary variant (AWS Orange)
  - Secondary variant (Glass)
- [x] `src/components/common/Card.tsx` 作成
  - Glassmorphic style
- [x] `src/components/common/Modal.tsx` 作成
  - Backdrop + centered content
- [x] `src/components/common/Checkbox.tsx` 作成
  - Custom styled checkbox

## Phase 2: レイアウト実装

### 2.1 AppLayout作成
- [x] `src/components/layout/AppLayout.tsx` 作成
  - メインコンテンツエリア
  - TabNavigation配置

### 2.2 TabNavigation実装
- [x] `src/components/layout/TabNavigation.tsx` 作成
  - 4つのタブ (Projects, Record, Select, Export)
  - アクティブ状態のスタイリング
  - disabled状態のハンドリング

### 2.3 状態管理
- [x] `src/hooks/useProject.ts` 作成
  - selectedProject管理
  - プロジェクト選択/作成ロジック
- [x] `src/hooks/useNavigation.ts` 作成
  - currentPage管理
  - ページ遷移ロジック

## Phase 3: ページ実装

### 3.1 Projectsページ
- [x] `src/components/pages/ProjectsPage.tsx` 作成
- [x] ヘッダー実装
  - 「+ 新規プロジェクト」ボタン
- [x] プロジェクトグリッド実装
  - ProjectCard コンポーネント
  - サムネイル + 名前 + 日付
- [x] 新規プロジェクトモーダル実装
  - 名前入力フォーム
  - 作成ボタン

### 3.2 Recordページ
- [x] `src/components/pages/RecordPage.tsx` 作成
- [x] 録画状態インジケーター実装
  - 赤い点滅アニメーション
- [x] タイマー表示実装
  - 経過時間フォーマット (MM:SS)
- [x] クリック回数表示実装
- [x] 停止ボタン実装

### 3.3 Selectページ
- [x] `src/components/pages/SelectPage.tsx` 作成
- [x] 左右分割レイアウト実装
- [x] 左側: 動画プレイヤー実装
  - HTML5 video element
  - 再生/一時停止コントロール
  - シークバー
- [x] 「+ 現在位置を追加」ボタン実装
- [x] 右側: フレームリスト実装
  - スクロール可能なリスト
  - フレームアイテム (サムネイル + チェックボックス + タイムスタンプ)
  - クリックでシーク
  - チェックボックスで選択

### 3.4 Exportページ
- [x] `src/components/pages/ExportPage.tsx` 作成
- [x] 選択されたスクショのグリッド表示実装
- [x] オプション実装
  - 楕円挿入チェックボックス
  - 保存先選択
- [x] エクスポートボタン実装
- [x] 進行状況表示実装
  - プログレスバー
- [x] 拡大モーダル実装
  - 画像表示
  - 前後切り替えボタン
  - キャプション (N / Total)

## Phase 4: 統合・調整

### 4.1 ページ間遷移
- [ ] Projects → Record 遷移実装
- [ ] Record → Select 遷移実装
- [ ] Select → Export 遷移実装
- [ ] タブクリックでの遷移実装
- [ ] disabled状態の制御

### 4.2 アニメーション調整
- [ ] ページ遷移アニメーション
- [ ] ボタンホバーアニメーション
- [ ] モーダル開閉アニメーション
- [ ] 録画インジケーター点滅アニメーション

### 4.3 最終調整
- [ ] 全体的なスタイル統一確認
- [ ] レスポンシブ対応（必要に応じて）
- [ ] アクセシビリティ確認
- [ ] パフォーマンス確認

## Testing

- [ ] 各ページの表示確認
- [ ] ページ遷移の動作確認
- [ ] モーダルの開閉確認
- [ ] 動画プレイヤーの動作確認
- [ ] エクスポート機能の動作確認

## Success Criteria

- [ ] 全ページが実装されている
- [ ] デザインシステムが一貫している
- [ ] アニメーションがスムーズ
- [ ] プロフェッショナルな見た目
- [ ] 使いやすいUX

---
**Created**: 2025-11-08
