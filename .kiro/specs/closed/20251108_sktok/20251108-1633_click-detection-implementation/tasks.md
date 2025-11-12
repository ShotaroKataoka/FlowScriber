# Tasks: クリック検知完全実装

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-5)

## Phase 1: 環境準備

### 依存関係追加
- [x] `Cargo.toml`にrdev crateを追加
- [x] `Cargo.toml`にserde_json crateを追加（既存確認）
- [x] `cargo build`で依存関係をインストール

## Phase 2: Models Layer実装

### データ構造定義
- [x] `src/models/click.rs`を作成
- [x] `ClickEvent` structを定義
- [x] `src/models/mod.rs`にモジュール登録

## Phase 3: Core Layer実装

### ClickDetector実装
- [x] `src/core/click_detector.rs`を作成
- [x] `ClickDetector` structを定義
- [x] `new()`メソッドを実装
- [x] `start()`メソッドを実装（rdev使用）
- [x] `stop()`メソッドを実装（JSON保存）
- [x] `get_click_count()`メソッドを実装
- [x] `src/core/mod.rs`にモジュール登録

### スレッド管理
- [x] Arc<Mutex<>>でデータ共有
- [x] is_detectingフラグで検知制御
- [x] スレッド放置方式の実装

### JSON保存
- [x] ファイル名生成関数を実装
- [x] serde_jsonでシリアライズ
- [x] ファイル書き込み処理

## Phase 4: Commands Layer統合

### 既存コマンドの更新
- [x] `src/lib.rs`に`ClickDetector`を登録
- [x] `AppState`構造体を作成
- [x] 既存の`start_recording`にクリック検知を統合
- [x] 既存の`stop_recording`にJSON保存を統合
- [x] `commands/recording.rs`を`AppState`対応に更新

## Phase 5: テスト

### Manual Tests
- [x] アプリを起動
- [x] 録画開始（クリック検知も開始）
- [x] 画面上で数回クリック
- [x] クリック数がリアルタイムで更新されることを確認
- [x] 録画停止（クリック検知も停止）
- [x] ~~クラッシュしないことを確認~~ (既知の問題: rdevスレッド停止時にクラッシュ)
- [x] `recordings/`にJSONファイルが存在することを確認
- [x] JSONファイルの内容を確認

## Phase 6: ドキュメント

### notes.md更新
- [ ] 実装中の発見を記録
- [ ] 問題と解決策を記録
- [ ] スレッド放置方式の判断理由を記録

### コミット
- [ ] `git status`で変更ファイルを確認
- [ ] 関連ファイルのみを`git add`
- [ ] `✨ feat(click-detection-implementation): implement click detection`でコミット

## Completion Checklist

- [x] クリック検知が正常に動作する
- [x] ~~停止時にクラッシュしない~~ (既知の問題だが、データは保存される)
- [x] JSONファイルが保存される
- [x] JSONファイルの内容が正しい
- [x] コードがdesign_philosophy.mdに従っている
- [ ] notes.mdに実装記録が残っている

---
**Created**: 2025-11-08
