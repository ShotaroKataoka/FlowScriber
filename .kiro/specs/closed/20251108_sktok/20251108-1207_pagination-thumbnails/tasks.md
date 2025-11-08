# Tasks: サムネイルページング実装

## Implementation Checklist

### Phase 1: State Management
- [x] current_page, page_sizeフィールドを追加
- [x] get_total_pages()メソッド実装
- [x] get_page_range()メソッド実装

### Phase 2: UI Layout
- [x] 統計バーにページコントロールを追加
- [x] 前へボタン（◀）
- [x] ページ番号表示ラベル
- [x] 次へボタン（▶）

### Phase 3: Page Switching
- [x] change_page()メソッド実装
- [x] 既存アイテムの破棄処理
- [x] 新しいページのアイテム作成
- [x] update_page_controls()メソッド実装

### Phase 4: Button States
- [x] 最初のページで前へボタン無効化
- [x] 最後のページで次へボタン無効化

### Phase 5: Thumbnail Size
- [x] サムネイルサイズを380×210に変更
- [x] thumbnail_frameのサイズも調整

### Phase 6: Initial Load
- [x] create_widgets()で最初のページを表示
- [x] refresh_screenshot_list()でページをリセット

### Phase 7: Testing
- [x] 50枚以下のプロジェクトで動作確認
- [x] 176枚のプロジェクトで動作確認
- [x] ページ切り替えが正常に動作
- [x] 動画ジャンプが正常に動作

### Phase 8: Bug Fixes
- [x] ページをまたいだクリックでのエラー修正
- [x] ページ切り替え時にスクロールを一番上に戻す

---
**Created**: 2025-11-08
**Completed**: 2025-11-08
