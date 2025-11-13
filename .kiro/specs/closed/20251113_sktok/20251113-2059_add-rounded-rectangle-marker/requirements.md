# Requirements: 角丸矩形マーカーの追加
**Related SPECs**: add-rounded-rectangle-marker

## Background & Context

### User Problems
PowerPointエクスポート機能のマーカー図形として、現在は円（Circle）と矩形（Rectangle）の2種類のみが選択可能。角丸矩形（Rounded Rectangle）を追加することで、より柔軟なマーカー表現が可能になる。

### Related Issues
- 既存実装: `src-tauri/src/models/marker.rs` の `MarkerShape` enum
- UI実装: `src/features/timeline/components/TimelineCanvas.tsx` の図形選択ボタン
- PowerPoint出力: `src-tauri/src/core/pptx_generator.rs` の図形XML生成

## Objectives
マーカー図形の選択肢に角丸矩形を追加し、PowerPointエクスポート時に正しく出力されるようにする。

## Scope

### In Scope
- Rust側: `MarkerShape` enum に `RoundedRectangle` variant を追加
- TypeScript側: `MarkerShape` type に `'roundedrectangle'` を追加
- UI: 図形選択ボタンを3つに拡張（Circle / Rectangle / Rounded Rectangle）
- プレビュー表示の対応
- PowerPoint出力での `roundRect` プリセット図形の使用

### Out of Scope
- 角丸の半径調整機能（PowerPointのデフォルト値を使用）
- その他の図形追加（三角形、星形など）
- マーカー機能の大幅な変更

## Detailed Requirements

### 1. Rust側の実装
**背景**: PowerPoint図形のプリセット名にマッピングする必要がある

**要件**:
- `MarkerShape` enum に `RoundedRectangle` variant を追加
- `to_pptx_shape()` メソッドで `"roundRect"` を返す
- serde の `rename_all = "lowercase"` により JSON では `"roundedrectangle"` としてシリアライズされる

### 2. TypeScript側の型定義
**背景**: Rust側とのデータ整合性を保つ必要がある

**要件**:
- `MarkerShape` type に `'roundedrectangle'` を追加（lowercase）
- 既存のデフォルト値は変更しない（`'circle'` のまま）

### 3. UI実装
**背景**: 既存の2ボタンレイアウトを3ボタンに拡張する

**要件**:
- 図形選択ボタンを3つに拡張
  - Circle: 円形プレビュー（`rounded-full`）
  - Rectangle: 矩形プレビュー（`rounded`）
  - Rounded Rectangle: 角丸矩形プレビュー（`rounded-lg`）
- プレビュー表示の条件分岐を追加
  - ツールバーのビジュアルプレビュー（行1312付近）
  - 表示名の条件分岐（行1317付近）
- 3ボタンレイアウトでも視覚的にバランスが取れたデザイン

### 4. PowerPoint出力
**背景**: PowerPointの `roundRect` プリセット図形を使用

**要件**:
- `pptx_generator.rs` の `generate_marker_xml()` は変更不要
- `to_pptx_shape()` が `"roundRect"` を返すことで自動的に対応される

---
**Created**: 2025-11-13
