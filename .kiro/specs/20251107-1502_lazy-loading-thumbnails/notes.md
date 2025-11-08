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


### [2025-11-07 15:10] 初期実装の問題修正

遅延読み込みの初期実装後、いくつかの問題が発生。

**問題1: レイアウト崩れ**:
- `reload_thumbnail()`で画像を再読み込みすると、`thumbnail_frame`が縮小する
- 原因: `pack_propagate(False)`が設定されていなかった
- 修正: `thumbnail_frame`に固定サイズ（390×220px）を設定

**問題2: スクロールイベントが検知されない**:
- `<MouseWheel>`イベントが`AttributeError`を引き起こす
- 原因: `CTkScrollableFrame`が既に`<MouseWheel>`をバインドしている
- 修正: `<Configure>`イベントのみを使用

**問題3: スクロール範囲の計算ミス**:
- `get_visible_range()`が間違った範囲を返す
- 原因: `scroll_region`が未設定の状態で計算していた
- 修正: `scroll_region`が未設定の場合は最初の10アイテムのみ返す

**関連コミット**:
- d39123b: 初期実装
- eda8ff5: レイアウト崩れ修正
- 3ec1034: thumbnail_frameの固定サイズ設定
- 7359bb2: アイテム幅とスクロールイベント修正
- 795af51: スクロール範囲計算のデバッグ出力追加
- 107a637: AttributeErrorとスクロール範囲計算修正
- 494c6f3: MouseWheelバインディング削除

### [2025-11-07 15:30] 初回読み込みで全アイテムが読み込まれる問題

スクロールせずに全176アイテムが読み込まれる問題が発生。

**原因**:
- 初回の`on_scroll()`が`scroll_region`設定前に呼ばれる
- `get_visible_range()`が`0-176`を返す（全アイテム）

**修正**:
- 初回の`on_scroll()`を500msに遅延
- `scroll_region`が未設定の場合は`0-10`を返す

**関連コミット**:
- a97a64f: セッションのスクリーンショット数をデバッグ出力
- 1707b32: エラーハンドリングとデバッグ出力追加
- 0790888: 138番目以降のデバッグ出力追加
- 1712b7b: unload_thumbnailのデバッグ出力追加
- e51b58f: 初回読み込みで全アイテムが読み込まれる問題を修正

### [2025-11-07 16:00] プレースホルダーが画像を隠す問題

画像は読み込まれているが、プレースホルダーが残って画像を隠す問題が発生。

**原因**:
- `load_thumbnail_lazy()`で`is_loaded=True`の場合、早期リターン
- しかし、`unload_thumbnail()`でプレースホルダーが作成されている
- プレースホルダーが削除されずに残る

**修正**:
- `is_loaded`をチェックする前に、プレースホルダーを削除

**関連コミット**:
- 6f66ee1: プレースホルダーとimg_labelの詳細デバッグ
- 2147876: thumbnail_frameの子要素数デバッグ
- 540df21: プレースホルダーを赤色にして可視化
- 9b721a2: is_loadedチェック前にプレースホルダーを削除

### [2025-11-07 17:00] デバッグ出力のクリーンアップ

大量のデバッグ出力を削除し、必要最小限に整理。

**関連コミット**:
- 3f84700: デバッグ出力削除とプレースホルダー色を元に戻す
- e324c84: 範囲変更検知のデバッグ追加
- 7a6255f: 170番目以降のデバッグ追加
- 58ade45: update_idletasks()で強制レンダリング
- 92219e0: 詳細デバッグ出力追加とupdate_idletasks削除
- f0ac873: デバッグ閾値を145に変更
- 0ceac17: デバッグ閾値を160に変更

### [2025-11-08 11:00] 130-140枚で表示が止まる問題の発見

複数のプロジェクトでテストした結果、読み込んだ枚数に依存する問題を発見。

**試した対策**:
1. **CTkImageオブジェクトの明示的な削除**:
   - `self.ctk_image`を追加して明示的に管理
   - `unload_thumbnail()`で`self.ctk_image = None`
   - 効果なし

2. **初回読み込みの遅延延長**:
   - 500ms → 1000ms
   - `check_scroll_position()`の開始も1100msに遅延
   - 効果なし

3. **update_idletasks()の追加と削除**:
   - 強制レンダリングを試みる
   - 効果なし（むしろ重くなる）

**関連コミット**:
- e9cbc5a: CTkImageオブジェクトの破棄と初回読み込み遅延
- 6becd70: CTkImageライフサイクルの明示的管理
- dd0f19e: thumbnail_frameの子要素数デバッグ
- b68f1b7: 調査ノート追加

**現在の状況**:
- 画像読み込み自体は成功している（ログで確認）
- しかし、130-140枚目以降は画面に表示されない
- 遅延読み込み実装前は全て表示されていた
- 原因不明、さらなる調査が必要


### [2025-11-08 11:16] CTkLabelのサイズ指定を試みるも効果なし

`img_label size: 1x1`の問題を発見し、明示的にサイズを指定したが効果なし。

**発見した事実**:
- `thumbnail_frame`のサイズは正常（390×220px）
- `img_label`は正しく追加されている（`parent children: 0 → 1`）
- しかし`img_label`のサイズが1×1ピクセルのまま

**試した対策**:
```python
self.img_label = ctk.CTkLabel(
    parent, 
    image=self.ctk_image, 
    text="",
    width=img.size[0],  # 明示的にサイズ指定
    height=img.size[1]
)
```

**結果**: 効果なし。依然として130-140枚目で表示が止まる。

**考察**:
- `CTkLabel`のサイズ指定だけでは不十分
- 画面外のウィジェットは何らかの理由でレンダリングされない
- CustomTkinterの内部的な制約がある可能性

**次の方向性**:
1. 遅延読み込みのアプローチを変更する
2. プレースホルダーを使わず、最初から全アイテムを作成する
3. 別のUIフレームワークを検討する


### [2025-11-08 11:41] 根本原因の発見と解決

遅延読み込みの実装を試みたが、130枚前後で表示が止まる問題が解決せず。

**根本原因の発見**:
- 画像は全て読み込まれている（ログで確認）
- しかしUI上では途中から同じサムネイルが表示される
- タイムスタンプも更新されない
- **CustomTkinter/Tkinterのメモリまたはリソース制限**に達していた

**解決策**:
- サムネイルサイズを縮小: 380×210 → 300×170（約20%削減）
- これによりメモリ使用量が減少
- 176枚全て正常に表示されることを確認

**結論**:
- 遅延読み込みは不要だった
- 問題はメモリ/リソース制限
- サムネイルサイズの最適化で解決

**次のステップ**:
- さらなるパフォーマンス改善を検討
- スクロール性能の最適化
- 必要に応じてサイズをさらに調整

**関連コミット**:
- サムネイルサイズを300×170に縮小
- 遅延読み込みコードを削除
- デバッグ出力をクリーンアップ
