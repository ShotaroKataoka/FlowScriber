# Requirements: 動画処理実装

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-7)

## Background & Context

### Current State
- ✅ セッション管理実装済み（録画・検知統合）
- ✅ セッションディレクトリにデータ保存
- ❌ フレーム抽出未実装

### User Problems
- クリックタイミングでのフレーム抽出が必要
- サムネイル生成が必要
- 動画プレビュー機能が必要

### Python実装の知見（重要）

**フレームドロップ問題**:
- 長時間録画でフレームドロップが発生（415秒録画 → 動画395秒）
- クリックタイムスタンプと動画フレームのズレ（194クリック → 170枚成功、12.4%ロス）

**解決策**:
- 各フレームの実時間タイムスタンプを記録
- `frame_timestamps.json`として保存
- 最近傍フレーム検索で正確なマッピング
- 結果: 249クリック → 249枚（100%成功）

**この知見を最初から実装に含める**

## Objectives

### Primary Goals
1. **フレームタイムスタンプ記録**
   - 録画中に各フレームの実時間タイムスタンプを記録
   - フレームドロップの影響を排除

2. **フレーム抽出**
   - クリックタイムスタンプから最近傍フレームを検索
   - 100%正確なマッピング

3. **サムネイル生成**
   - 抽出したフレームをサムネイル化

## Scope

### In Scope
- フレームタイムスタンプの記録（録画中）
- `frame_timestamps.json`の保存
- 最近傍フレーム検索
- フレーム抽出（ffmpeg使用）
- サムネイル生成

### Out of Scope
- UI実装（小SPEC-8で実施）
- 動画プレビュー機能（小SPEC-8で実施）
- フレームドロップ自体の防止

## Detailed Requirements

### R1: フレームタイムスタンプの記録

**背景**: フレームドロップによるマッピングのズレを防ぐ

**要件**:
- `ScreenRecorder`に各フレームの実時間タイムスタンプを記録
- ffmpegの出力から実際のフレーム数を取得
- タイムスタンプ配列を保持

**技術的課題**:
- ffmpegコマンド方式では、フレームキャプチャのタイミングを直接取得できない
- 代替案: 録画開始時刻 + フレーム番号/FPS で推定
- または: ffmpegの進捗出力からフレーム情報を取得

### R2: frame_timestamps.jsonの保存

**背景**: セッション停止時にタイムスタンプを保存

**要件**:
- `SessionManager.stop()`でタイムスタンプを保存
- ファイル名: `frame_timestamps.json`
- フォーマット: `[timestamp1, timestamp2, ...]`
- 保存先: セッションディレクトリ

### R3: 最近傍フレーム検索

**背景**: クリックタイムスタンプに最も近いフレームを特定

**要件**:
- クリックタイムスタンプ（Unix timestamp）を入力
- フレームタイムスタンプ配列から最近傍を検索
- フレーム番号を返す
- アルゴリズム: 線形探索（数万フレーム程度なので十分高速）

### R4: フレーム抽出

**背景**: 特定フレームを画像として抽出

**要件**:
- ffmpegで特定フレームを抽出
- コマンド: `ffmpeg -i video.mp4 -vf "select=eq(n\,FRAME_NUMBER)" -vframes 1 output.png`
- 入力: 動画パス、フレーム番号
- 出力: PNG画像

### R5: サムネイル生成

**背景**: UI表示用のサムネイル

**要件**:
- 抽出したフレームをリサイズ
- サイズ: 160x90（16:9比率）
- 保存先: セッションディレクトリ/thumbnails/

### R6: データ構造

**セッションディレクトリ構造**:
```
session_YYYYMMDD_HHMMSS/
├── video.mp4
├── clicks.json
├── frame_timestamps.json  # 新規
└── thumbnails/            # 新規
    ├── frame_0000.png
    ├── frame_0001.png
    └── ...
```

## Constraints

### Technical Constraints
- ffmpegコマンド方式を使用
- macOS専用（現時点）
- メモリ効率: 30fps × 600秒 = 18,000個 × 8byte = 144KB程度

### Design Constraints
- 3-Layer Architecture準拠
- Simplicity-First哲学に従う

## Success Criteria

- [ ] フレームタイムスタンプが正確に記録される
- [ ] `frame_timestamps.json`が保存される
- [ ] 最近傍フレーム検索が正常に動作する
- [ ] クリックタイムスタンプから100%正確にフレームを抽出できる
- [ ] サムネイルが生成される

---
**Created**: 2025-11-08
