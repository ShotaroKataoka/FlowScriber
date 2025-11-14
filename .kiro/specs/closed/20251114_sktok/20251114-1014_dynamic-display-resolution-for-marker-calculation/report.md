# Report: Dynamic Display Resolution for Marker Calculation

## Summary
エクスポート時のマーカー位置計算で、録画時のディスプレイ解像度を動的に使用するように実装しました。

## What Was Done

### Implementation
- `pptx_generator.rs`の`load_clicks()`を拡張し、session.jsonから録画時の解像度を読み込み
- `generate()`メソッドで解像度を取得し、マーカー位置計算に使用
- 解像度情報がない場合は画像サイズをフォールバック

### Files Changed
- `src-tauri/src/core/pptx_generator.rs`

## Results
- 異なる解像度のディスプレイで録画しても、マーカーが正確な位置に配置される
- 既存のセッション（解像度情報なし）でも動作する

## Notes
録画時のディスプレイ解像度は既にsession.jsonに保存されていたため、実装は`pptx_generator.rs`のみの変更で完結しました。

---
**Completed**: 2025-11-14
