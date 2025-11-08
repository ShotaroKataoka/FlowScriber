# Notes: サムネイル遅延読み込み

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-07 15:02] SPEC作成完了

Select画面のサムネイル遅延読み込みのSPECを作成した。

**現状の問題**:
- 666枚の画像を全て読み込んでいる
- 初期表示が遅い、スクロールが重い
- メモリ使用量: 約160MB

**改善内容**:
- 遅延読み込み: 表示領域のみ読み込み
- 先読み: 上下3アイテムを先読み
- メモリ管理: 範囲外は解放（シンプル）

**設計のポイント**:
- プレースホルダー: グレーの矩形
- スクロール監視: `<Configure>`, `<MouseWheel>`イベント
- 表示範囲計算: スクロール位置とアイテム高さから算出

次は実装フェーズ。

### [2025-11-07 15:04] 実装完了

遅延読み込みの実装を完了した。

**Phase 1: ScreenshotItemの拡張**:
- `is_loaded`, `placeholder_label`, `img_label`フラグを追加
- `show_placeholder()`: グレーの矩形（380×210px）を表示
- `load_thumbnail_lazy()`: 未読み込みなら画像を読み込み
- `unload_thumbnail()`: 画像を解放してプレースホルダーに戻す

**Phase 2 & 3: SelectViewのスクロール監視**:
- `setup_lazy_loading()`: スクロールイベントをバインド
- `get_visible_range()`: 表示範囲のインデックスを計算（上下3アイテム先読み）
- `on_scroll()`: 表示範囲内を読み込み、範囲外を解放

**Phase 4: 既存機能との統合**:
- `reload_thumbnail()`: `is_loaded`をリセットして再読み込み
- `refresh_screenshot_list()`: 再生成後に`on_scroll()`を呼び出し

次はテストフェーズ。実際に動作確認する。

---
**Created**: 2025-11-07


### [2025-11-08 11:10] 130-140枚で表示が止まる問題の調査

遅延読み込み実装後、サムネイルが途中から表示されなくなる問題が発生。

**症状**:
- 42枚のプロジェクト: 全て表示される
- 168枚のプロジェクト: 130-140枚目で表示が止まる
- 274枚のプロジェクト: 同様に130-140枚目で止まる
- **読み込んだ枚数に依存する問題**（割合ではない）

**調査結果**:
1. ログでは`-> Loaded: 0176`まで出力されている → 画像読み込み自体は成功
2. `is_loaded=True, has_img=True` → 状態も正常
3. コントロール要素（チェックボックス、ボタン）は表示されている
4. プレースホルダーが存在している → 画像が隠れている？
5. **重要**: 遅延読み込み実装前は全て表示されていた → メモリの問題ではない

**試した対策**:
- `CTkImage`オブジェクトの明示的な削除 → 効果なし
- 初回読み込みの遅延（500ms → 1000ms） → 効果なし
- `update_idletasks()`の追加 → 効果なし

**現在の仮説**:
- `unload_thumbnail()`でプレースホルダーに戻したアイテムは、再度`load_thumbnail_lazy()`を呼んでも画像が表示されない
- しかし、0-130番目は範囲外になっても再表示される
- 違いは何か？初回読み込み時に実際に画面に表示されたかどうか？

**次のステップ**:
- `thumbnail_frame`の子要素数を確認
- `img_label`が実際に追加されているか確認
- 初回読み込み時の動作を詳細に調査
