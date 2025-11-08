# Requirements: クリック検知完全実装

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-5)

## Background & Context

### User Problems

PoC（小SPEC-2）でクリック検知は動作確認済みだが、停止時にクラッシュする問題がある。
- rdevの`listen()`はブロッキングで停止不可
- スレッドを停止する方法がなく、stop時にクラッシュ

### Related Issues

- rdev GitHub Issue #133: "How to run listener in a thread and stop it?" (未解決)
- macOSではネイティブAPIを使用しているため、Rustのスレッド制御が効かない

## Objectives

クリック検知機能を完全に実装し、停止時のクラッシュ問題を解決する。

**成功基準**:
- クリック検知が正常に動作する
- 停止時にクラッシュしない
- クリックデータがJSON形式で保存される

## Scope

### In Scope

- rdev crateを使用したクリック検知実装
- 停止時のクラッシュ回避（スレッド放置方式）
- クリックデータのJSON保存
- Mac環境での動作確認

### Out of Scope

- 完璧なスレッド停止機能 → 実用上不要（YAGNI）
- Windows/Linux対応 → Phase 2完了後に検討
- クリック以外のイベント（キーボード等） → 必要に応じて後続SPECで対応

## Detailed Requirements

### 1. クリック検知実装

**背景**: PoC時に動作確認済みだが、コードが整理されていない

**要件**:
- rdev crateを使用
- マウス座標の追跡（MouseMove）
- クリックイベントの記録（ButtonPress）
- タイムスタンプの記録

**技術的発見（PoC時）**:
- rdevのEventにはpositionフィールドがない
- EventType::MouseMoveで座標を取得し、last_positionで保持
- EventType::ButtonPressでクリックを検知し、保存した座標を使用

### 2. 停止時のクラッシュ回避

**背景**: rdevの`listen()`は停止不可（GitHub Issue #133で未解決）

**選択した方針**:
- スレッドを停止せず、アプリ終了時に自動的に終了させる
- 録画停止時はクリック検知スレッドを放置
- メモリリークやリソース問題は発生しない（OSが自動的にクリーンアップ）

**理由**:
- YAGNI原則: 完璧な停止機能は今は不要
- 実用上の問題なし: アプリ終了でスレッドも終了
- 代替案（CGEventTap）は実装が複雑でmacOS専用

### 3. JSON保存

**背景**: クリックデータを後で動画処理に使用する

**要件**:
- クリックデータをJSON形式で保存
- ファイル名: `clicks_YYYYMMDD_HHMMSS.json`
- 保存先: `recordings/`ディレクトリ
- フォーマット:
```json
[
  {
    "timestamp": 1234567890,
    "x": 100,
    "y": 200
  }
]
```

### 4. 動作確認

**背景**: 実装が正常に動作することを確認

**要件**:
- クリック検知が動作する
- 停止時にクラッシュしない
- JSONファイルが保存される
- JSONファイルの内容が正しい

## Non-Functional Requirements

### Performance
- クリック検知のレイテンシ: 10ms以内
- CPU使用率: 5%以下（アイドル時）

### Reliability
- クリック検知失敗時に適切なエラーメッセージを表示
- ファイル保存失敗時にエラーハンドリング

### Maintainability
- コードはdesign_philosophy.mdに従う
- 3-Layer Architecture（Core, Commands, Models）

---
**Created**: 2025-11-08
