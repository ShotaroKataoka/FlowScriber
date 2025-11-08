# Tasks: サムネイル遅延読み込み

## Implementation Checklist

### Phase 1: ScreenshotItemの拡張

- [ ] `is_loaded`フラグを追加
- [ ] `placeholder_label`と`img_label`を分離
- [ ] `show_placeholder()`メソッドを実装
- [ ] `load_thumbnail_lazy()`メソッドを実装
- [ ] `unload_thumbnail()`メソッドを実装
- [ ] 初期化時はプレースホルダーのみ表示

### Phase 2: SelectViewのスクロール監視

- [ ] `setup_lazy_loading()`メソッドを実装
- [ ] スクロールイベントをバインド（`<Configure>`, `<MouseWheel>`）
- [ ] `get_visible_range()`メソッドを実装
  - [ ] スクロール位置の取得
  - [ ] 表示範囲のインデックス計算
  - [ ] 先読み範囲（上下3アイテム）を含める

### Phase 3: 読み込み制御

- [ ] `on_scroll()`メソッドを実装
- [ ] 表示範囲内のアイテムを読み込み
- [ ] 表示範囲外のアイテムを解放
- [ ] 初期表示時に`on_scroll()`を呼び出し

### Phase 4: 既存機能との統合

- [ ] `reload_thumbnail()`を修正
  - [ ] `is_loaded`フラグをリセット
  - [ ] 遅延読み込みと連携
- [ ] `refresh_screenshot_list()`を修正
  - [ ] 再生成後に`on_scroll()`を呼び出し

### Phase 5: テスト

- [ ] 初期表示が高速化されることを確認
- [ ] スクロールが軽快になることを確認
- [ ] 先読みが機能することを確認（スクロール時に遅延なし）
- [ ] 表示範囲外の画像が解放されることを確認
- [ ] タイムスタンプ調整後の画像更新が正常に動作することを確認

### Phase 6: パフォーマンス測定

- [ ] 初期表示時間を測定
- [ ] メモリ使用量を測定
- [ ] スクロールのフレームレートを確認

---
**Created**: 2025-11-07
