# Tasks: Full Integration

## Phase 1: バックエンド完成（1-2時間）

### 1.1 依存関係追加
- [x] `zip = "0.6"` を Cargo.toml に追加
- [x] `walkdir = "2.3"` を Cargo.toml に追加
- [x] ビルド確認

### 1.2 PowerPointGenerator実装
- [x] `poc-tauri/src-tauri/src/core/pptx_generator.rs` 作成
- [x] PoCコードをクリーンアップして移植
- [x] エラーハンドリング強化
- [x] テンプレートパス解決
- [ ] ユニットテスト

### 1.3 Exportコマンド実装
- [x] `poc-tauri/src-tauri/src/commands/export.rs` 作成
- [x] `export_to_powerpoint` コマンド実装
- [x] セッションからフレーム取得
- [x] PowerPointGenerator呼び出し
- [x] エラーハンドリング

### 1.4 テンプレート配置
- [x] `poc-tauri/src-tauri/templates/` ディレクトリ作成
- [x] ダークテーマテンプレートをコピー
- [x] ビルド時に含める設定

### 1.5 lib.rs更新
- [x] `mod core::pptx_generator` 追加
- [x] `mod commands::export` 追加
- [x] `export_to_powerpoint` をinvoke_handlerに登録

---

## Phase 2: Hooks作成（30分）

### 2.1 useSession実装
- [ ] `poc-tauri/src/hooks/useSession.ts` 作成
- [ ] `startSession` 実装
- [ ] `stopSession` 実装
- [ ] `getStatus` 実装
- [ ] エラーハンドリング

### 2.2 useFrames実装
- [ ] `poc-tauri/src/hooks/useFrames.ts` 作成
- [ ] `loadFrames` 実装
- [ ] フレームデータ型定義
- [ ] ローディング状態管理

### 2.3 useExport実装
- [ ] `poc-tauri/src/hooks/useExport.ts` 作成
- [ ] `exportToPowerPoint` 実装
- [ ] ファイル保存ダイアログ統合
- [ ] 進行状況管理
- [ ] エラーハンドリング

---

## Phase 3: UI統合（1時間）

### 3.1 EmptyState更新
- [ ] モックデータ削除
- [ ] `useSession` 統合
- [ ] 録画開始ボタン実装
- [ ] ローディング状態表示
- [ ] エラー表示

### 3.2 TimelineCanvas更新
- [ ] モックデータ削除
- [ ] `useFrames` 統合
- [ ] 実際のフレーム表示
- [ ] `useExport` 統合
- [ ] Exportボタン追加
- [ ] 進行状況表示

### 3.3 App.tsx更新
- [ ] セッション状態管理
- [ ] EmptyState ⇔ TimelineCanvas切り替え
- [ ] グローバルエラーハンドリング

---

## Phase 4: E2Eテスト（30分）

### 4.1 基本フロー
- [ ] アプリ起動
- [ ] 録画開始
- [ ] クリック検知確認
- [ ] 録画停止
- [ ] フレーム表示確認

### 4.2 Export機能
- [ ] Exportボタンクリック
- [ ] ファイル保存ダイアログ
- [ ] PowerPoint生成
- [ ] ファイル確認

### 4.3 PowerPoint確認
- [ ] PowerPointで開く
- [ ] スライド数確認
- [ ] 画像表示確認
- [ ] レイアウト確認

---

## Phase 5: Polish（30分）

### 5.1 エラーハンドリング
- [ ] すべてのエラーケースをカバー
- [ ] ユーザーフレンドリーなエラーメッセージ
- [ ] リトライ機能

### 5.2 UX改善
- [ ] ローディング表示
- [ ] 進行状況フィードバック
- [ ] 成功トースト
- [ ] エラートースト

### 5.3 ドキュメント
- [ ] notes.md更新
- [ ] report.md作成
- [ ] README更新

---

**Created**: 2025-11-09
