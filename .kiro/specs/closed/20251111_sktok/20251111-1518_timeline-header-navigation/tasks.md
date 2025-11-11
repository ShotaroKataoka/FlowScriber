# Tasks: TimelineCanvas Header Navigation & Project Name Editing

**Related SPECs**: timeline-header-navigation

## Implementation Checklist

### Phase 1: Header Structure

- [x] TimelineCanvasにヘッダーセクションを追加
  - [x] ヘッダーコンテナのレイアウト作成
  - [x] 既存のコンテンツとの境界線追加

### Phase 2: Back Button

- [x] BackButtonコンポーネント実装
  - [x] ChevronLeftアイコン追加
  - [x] "Back to Projects"テキスト追加
  - [x] ホバースタイル実装
  - [x] レスポンシブ対応（小画面ではアイコンのみ）

- [x] ナビゲーション機能統合
  - [x] TimelineCanvasにonBackプロップ追加
  - [x] App.tsxでナビゲーション状態管理
  - [x] クリック時にEmptyStateに遷移

### Phase 3: Project Name Display

- [x] プロジェクト名取得
  - [x] sessionIdからプロジェクト情報取得
  - [x] プロジェクト名の表示

- [x] 表示スタイル実装
  - [x] 中央配置
  - [x] フォントサイズ・太さ調整
  - [x] ホバー時のスタイル変化

### Phase 4: Project Name Editing

- [x] ProjectNameEditorコンポーネント実装
  - [x] 表示モードと編集モードの状態管理
  - [x] クリックで編集モードに切り替え
  - [x] 入力フィールドの実装
  - [x] 自動フォーカス

- [x] 保存ロジック実装
  - [x] Enterキーで保存
  - [x] Blurで保存
  - [x] Escapeキーでキャンセル
  - [x] 空文字列のバリデーション

- [x] renameProject統合
  - [x] useProjects hookからrenameProject取得
  - [x] 名前変更APIコール
  - [x] エラーハンドリング

### Phase 5: Polish & Testing

- [x] スタイル調整
  - [x] 既存デザインシステムとの統一
  - [x] トランジション追加
  - [x] レスポンシブ確認

- [ ] 手動テスト
  - [ ] 戻るボタンの動作確認
  - [ ] プロジェクト名表示の確認
  - [ ] プロジェクト名編集の全パターン確認
  - [ ] エラーケースの確認

- [ ] エッジケース対応
  - [ ] 長いプロジェクト名の表示
  - [ ] 特殊文字を含む名前
  - [ ] 名前変更中に戻るボタンを押した場合

---
**Created**: 2025-11-11
