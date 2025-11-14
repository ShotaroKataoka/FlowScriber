# Requirements: Dynamic Display Resolution for Marker Calculation

## Background & Context

### User Problems
現在のエクスポート機能では、マーカー位置の計算に固定のテンプレートサイズ（1280x720）を使用しています。異なる解像度のディスプレイで録画した場合、マーカー位置が正確に配置されない可能性があります。

### Related Issues
- マーカー位置計算が録画時のディスプレイ解像度を考慮していない
- 画像サイズは動的に取得しているが、元のディスプレイ解像度情報が失われている

## Objectives
録画時のディスプレイ解像度を保存し、エクスポート時のマーカー位置計算に使用することで、異なる解像度のディスプレイで録画しても正確なマーカー配置を実現する。

## Scope

### In Scope
- 録画開始時に選択したディスプレイの解像度をsession.jsonに保存
- エクスポート時にsession.jsonから解像度を読み込み
- 読み込んだ解像度をマーカー位置計算に使用

### Out of Scope
- 既存のsession.jsonへの遡及的な解像度追加
- 動画ファイルからの解像度抽出
- マーカー位置計算ロジックの大幅な変更

## Detailed Requirements

### 録画時の解像度保存
- 録画開始時、選択したディスプレイの幅（width）と高さ（height）を取得
- session.jsonに`recording_width`と`recording_height`フィールドとして保存
- 既存のrecording_display_idと同じタイミングで保存

### エクスポート時の解像度利用
- PowerPointGenerator内でsession.jsonを読み込み
- recording_widthとrecording_heightを取得
- 取得した解像度をマーカー位置計算に使用
- 解像度情報がない場合は、画像サイズをフォールバック値として使用

---
**Created**: 2025-11-14
