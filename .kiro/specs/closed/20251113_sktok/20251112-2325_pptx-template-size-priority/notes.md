# Notes: PowerPoint Export - テンプレートサイズ優先

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-12 23:25] SPEC作成完了

Q-SPECインタビューを実施してSPECを作成しました。

**背景**:
- 現在の実装は画像サイズでスライドサイズを上書き
- テンプレート（1280x720）が無理に拡大される問題

**実装方針**:
- テンプレートサイズを固定（1280x720 EMU）
- 画像ファイルは元のサイズを維持（品質保持）
- 表示サイズのみ計算（アスペクト比保持）
- 中央配置

**次のステップ**: Phase 1実装開始

### [2025-11-12 23:30] Phase 1-4 実装完了 ✅

**実装内容**:
- テンプレートサイズ定数を追加（1280x720 EMU）
- `calculate_image_size()`関数を実装
  - アスペクト比を保持したスケール計算
  - 中央配置のオフセット計算
- `generate()`メソッドを更新
  - 画像サイズ取得
  - 表示サイズとオフセットを計算
  - デバッグログ追加
- `generate_slides()`メソッドを更新
  - offset_x, offset_yパラメータを追加
  - スライドXMLに`<a:off>`を追加
- `update_presentation()`メソッドを更新
  - パラメータからテンプレート定数に変更
  - スライドサイズを固定

**ビルド結果**: ✅ 成功（6.96s）

**次のステップ**: Phase 5 テスト

### [2025-11-12 23:32] Phase 5 テスト完了 & コミット ✅

**テスト結果**:
- ✅ PowerPoint生成成功
- ✅ スライドサイズ: 1280x720に固定
- ✅ 画像: アスペクト比保持で中央配置
- ⚠️ 画像に黒い帯が含まれている（録画時の問題）

**発見した問題**:
- 録画サイズが1920x1080にハードコードされている（`recorder_macos.rs`）
- ディスプレイサイズと不一致の場合、黒い帯が入る
- 別SPECで対応予定

**コミット**: `d959375` - feat(pptx-template-size-priority)

**SPEC完了**: テンプレートサイズ優先の実装完了

---
**Created**: 2025-11-12
