# Requirements: 画面録画完全実装

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-4)

## Background & Context

### User Problems

Phase 1のPoC（小SPEC-2）では、Xcodeが未インストールのため画面録画機能は調査のみで実装できなかった。
Phase 2の最初のステップとして、画面録画機能を完全に実装し、動作確認を行う必要がある。

### Related Issues

- PoC時点でXcodeインストールが必要と判明
- scap crateの動作確認が未完了
- 録画ファイルの保存形式（MP4）の実装が未検証

## Objectives

画面録画機能の完全実装と動作確認を行い、Phase 2の基盤を確立する。

**成功基準**:
- 録画開始/停止が正常に動作する
- 動画ファイル（MP4）が保存される
- Mac環境で動作確認が完了する

## Scope

### In Scope

- Xcodeのインストール
- scap crateを使用した画面録画実装
- 録画データのMP4ファイル保存
- Mac環境での動作確認
- 基本的なエラーハンドリング（録画失敗時）

### Out of Scope

- 詳細な設定オプション（解像度、フレームレート等）→ 必要に応じて後続SPECで対応
- UI統合 → 小SPEC-8で対応
- クリック検知との統合 → 小SPEC-6で対応
- マイク録音との統合 → 小SPEC-6で対応
- Windows/Linux対応 → Phase 2完了後に検討

## Detailed Requirements

### 1. Xcodeインストール

**背景**: scap crateはScreenCaptureKit（macOS）を使用するため、Xcodeが必要

**要件**:
- Xcodeをインストールする
- Command Line Toolsが利用可能な状態にする

### 2. 画面録画実装

**背景**: PoC時に調査したscap crateを使用して実装

**要件**:
- scap crate v0.1.0-beta.1を使用
- 録画開始機能の実装
- 録画停止機能の実装
- 録画中の状態管理

**技術選定理由**:
- scap: ScreenCaptureKit（macOS）のRustバインディング
- 高パフォーマンス、低レイテンシ
- Tauri 2.0との互換性

### 3. MP4ファイル保存

**背景**: 録画データを再生可能な形式で保存する必要がある

**要件**:
- 録画データをMP4形式で保存
- ファイル名: `recording_YYYYMMDD_HHMMSS.mp4`
- 保存先: プロジェクトディレクトリ内の`recordings/`

### 4. 動作確認

**背景**: 実装が正常に動作することを確認

**要件**:
- 録画開始→停止の一連の流れが動作する
- 保存されたMP4ファイルが再生可能
- エラーが発生しない

## Non-Functional Requirements

### Performance
- 録画開始のレイテンシ: 1秒以内
- CPU使用率: 30%以下（アイドル時）

### Reliability
- 録画失敗時に適切なエラーメッセージを表示
- ファイル保存失敗時にエラーハンドリング

### Maintainability
- コードはdesign_philosophy.mdに従う
- 3-Layer Architecture（Core, Commands, Models）

---
**Created**: 2025-11-08
