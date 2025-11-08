# Design: アプリクラッシュ問題の修正

**Related SPECs**: 20251108-1729_fix-app-crash

## Overview

rdevライブラリのバージョンを0.5から0.5.3にアップデートすることで、macOSでのクラッシュ問題を解決する。

## Problem Analysis

### Root Cause

rdev 0.5のmacOS実装において、キーボードイベント処理時に以下の問題が発生：

1. `rdev::listen()`が別スレッドでイベントループを実行
2. キーボードイベント発生時、`string_from_code()`を呼び出し
3. `TISGetInputSourceProperty()`（macOS Text Services Manager API）を呼び出し
4. TSM APIはメインスレッド専用だが、別スレッドから呼び出し
5. ディスパッチキューのアサーション違反でクラッシュ（`EXC_BREAKPOINT`）

### Solution in rdev 0.5.3

PR #147（2025年5月20日マージ）で修正：
- `set_is_main_thread()`を呼び出してメインスレッドを設定
- macOS APIが正しいスレッドコンテキストで実行されるように修正
- TauriとBevyコミュニティで実証済み

## Design Decision

### Chosen Solution: rdev 0.5.3へのアップデート

**理由**:
- 最小限の変更（Cargo.toml 1行）
- クロスプラットフォーム対応維持
- 既存コード変更不要
- コミュニティで実証済み

### Alternative Solutions (Not Chosen)

#### mouce 0.3.0への移行
- マウス専用ライブラリ
- コード変更が必要
- 小規模プロジェクト（メンテナンス懸念）

#### InputBot
- macOS非対応（致命的）

#### device_query
- ポーリング方式（リアルタイム検知に不向き）

#### rdevin
- 不安定（"極端な変更の可能性"）

## Implementation Plan

### Phase 1: rdev 0.5.3へのアップデート

**変更内容**:
```toml
# poc-tauri/src-tauri/Cargo.toml
[dependencies]
rdev = "0.5.3"  # 0.5 → 0.5.3
```

**影響範囲**:
- Cargo.tomlのみ
- コード変更なし

### Phase 2: テストと検証

**テスト項目**:
1. セッション録画開始/停止
2. キーボード入力中の動作
3. 「Process Frames」ボタンクリック後の動作
4. 複数回のセッション録画

**成功基準**:
- クラッシュが発生しない
- クリック検知が正常に動作
- キーボード入力があってもクラッシュしない

### Fallback Plan

rdev 0.5.3でも問題が解決しない場合：
1. mouceへの移行を検討
2. クリックイベントのみをフィルタリング（短期的回避策）

## Technical Details

### rdev 0.5.3の変更内容

PR #147の主な変更：
```rust
// src/macos/listen.rs
unsafe {
    // メインスレッドとして設定
    set_is_main_thread();
    
    // イベントループ開始
    CFRunLoopRun();
}
```

### 既存コードへの影響

**影響なし**:
- `rdev::listen()`のAPIは変更なし
- `rdev::Event`の構造は変更なし
- 既存のイベントハンドリングロジックはそのまま使用可能

## Testing Strategy

### Unit Tests
- 既存のテストをそのまま実行
- 新規テスト不要

### Integration Tests
1. **基本動作テスト**:
   - セッション録画開始
   - クリック検知
   - セッション録画停止

2. **クラッシュ再現テスト**:
   - 録画中にキーボード入力
   - 「Process Frames」ボタンクリック後にキーボード入力
   - 複数回のセッション録画

3. **クロスプラットフォームテスト**:
   - macOS（優先）
   - Windows（将来）
   - Linux（将来）

## Risks and Mitigation

### Risk 1: rdev 0.5.3でも問題が解決しない

**確率**: 低（コミュニティで実証済み）

**影響**: 高（クラッシュ継続）

**対策**:
- mouceへの移行
- クリックイベントのみをフィルタリング

### Risk 2: rdevの将来的なメンテナンス停止

**確率**: 中（個人プロジェクト）

**影響**: 中（長期的な問題）

**対策**:
- rdevinやmouceへの移行を検討
- 必要に応じてフォークを作成

## Success Metrics

- [ ] クラッシュが発生しない
- [ ] セッション録画が安定して動作
- [ ] キーボード入力があってもクラッシュしない
- [ ] 複数回のセッション録画が可能

---
**Created**: 2025-11-08
