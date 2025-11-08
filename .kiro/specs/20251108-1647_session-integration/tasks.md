# Tasks: 録画・検知・録音の統合

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-6)

## Phase 1: Models Layer実装

### SessionId & SessionResult
- [x] `src/models/session.rs`を作成
- [x] `SessionId` structを定義
- [x] `SessionResult` structを定義
- [x] `src/models/mod.rs`にモジュール登録

## Phase 2: Core Layer実装

### SessionManager実装
- [x] `src/core/session_manager.rs`を作成
- [x] `SessionManager` structを定義
- [x] `new()`メソッドを実装
- [x] `start()`メソッドを実装
  - [x] セッションディレクトリ作成
  - [x] 録画開始
  - [x] クリック検知開始
- [x] `stop()`メソッドを実装
  - [x] 録画停止
  - [x] クリック検知停止
  - [x] データ保存（clicks.json）
  - [x] 動画ファイル移動
- [x] `is_active()`メソッドを実装
- [x] `get_session_id()`メソッドを実装
- [x] `src/core/mod.rs`にモジュール登録

## Phase 3: Commands Layer実装

### セッションコマンド
- [x] `src/commands/session.rs`を作成
- [x] `start_session`コマンドを実装
- [x] `stop_session`コマンドを実装
- [x] `get_session_status`コマンドを実装
- [x] `src/commands/mod.rs`にモジュール登録

## Phase 4: AppState統合

### lib.rs更新
- [x] `AppState`に`session_manager`を追加
- [x] `SessionManager`を初期化
- [x] 新しいコマンドを`invoke_handler`に登録
- [x] ビルド確認

## Phase 5: テスト

### Manual Tests
- [x] アプリを起動
- [x] `start_session`を実行
- [x] 画面上で数回クリック
- [x] `stop_session`を実行
- [x] セッションディレクトリが作成されることを確認
- [x] `video.mp4`が存在することを確認
- [x] `clicks.json`が存在することを確認
- [x] JSONの内容を確認

### データ構造確認
```
recordings/
└── session_20251108_165116/
    ├── video.mp4 (4.6MB)
    └── clicks.json (7 clicks)
```

## Phase 6: ドキュメント

### notes.md更新
- [ ] 実装中の発見を記録
- [ ] 設計判断の理由を記録
- [ ] SessionManagerパターンの利点を記録

### コミット
- [ ] `git status`で変更ファイルを確認
- [ ] 関連ファイルのみを`git add`
- [ ] `✨ feat(session-integration): implement SessionManager`でコミット

## Completion Checklist

- [x] セッション開始/停止が正常に動作する
- [x] セッションディレクトリにデータが保存される
- [x] 動画とクリックデータが同じディレクトリに存在する
- [x] コードがdesign_philosophy.mdに従っている
- [x] 疎結合な設計になっている
- [ ] notes.mdに実装記録が残っている

---
**Created**: 2025-11-08
