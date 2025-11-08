# Tasks: 画面録画完全実装

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-4)

## Phase 1: 環境準備

### Xcodeインストール
- [ ] App StoreからXcodeをダウンロード
- [ ] Xcodeをインストール（約12GB）
- [ ] Xcode初回起動（Command Line Toolsインストール）
- [ ] `xcode-select -p`で確認

### 依存関係追加
- [ ] `Cargo.toml`にscap crateを追加
- [ ] `Cargo.toml`にffmpeg-next crateを追加
- [ ] `Cargo.toml`にchrono crateを追加
- [ ] `cargo build`で依存関係をインストール

## Phase 2: Models Layer実装

### データ構造定義
- [ ] `src/models/recording.rs`を作成
- [ ] `RecordingState` enumを定義
- [ ] `RecordingResult` structを定義
- [ ] `src/models/mod.rs`にモジュール登録

## Phase 3: Core Layer実装

### ScreenRecorder実装
- [ ] `src/core/recorder.rs`を作成
- [ ] `ScreenRecorder` structを定義
- [ ] `new()`メソッドを実装
- [ ] `start()`メソッドを実装（scap使用）
- [ ] `stop()`メソッドを実装（MP4保存）
- [ ] `is_recording()`メソッドを実装
- [ ] `src/core/mod.rs`にモジュール登録

### エラーハンドリング
- [ ] `RecordingError` enumを定義
- [ ] エラーケースを実装（AlreadyRecording, NotRecording等）

### ファイル保存
- [ ] `recordings/`ディレクトリ作成処理を実装
- [ ] ファイル名生成関数を実装（タイムスタンプ付き）
- [ ] MP4エンコーディング処理を実装

## Phase 4: Commands Layer実装

### Tauriコマンド実装
- [ ] `src/commands/recording.rs`を作成
- [ ] `AppState` structを定義
- [ ] `start_recording`コマンドを実装
- [ ] `stop_recording`コマンドを実装
- [ ] `src/commands/mod.rs`にモジュール登録

### main.rs統合
- [ ] `src/main.rs`に`AppState`を登録
- [ ] `invoke_handler`にコマンドを登録

## Phase 5: テスト

### Unit Tests
- [ ] `recorder.rs`のテストを作成
- [ ] 初期状態のテスト
- [ ] 録画開始のテスト
- [ ] 録画停止のテスト
- [ ] `cargo test`で実行

### Manual Tests
- [ ] アプリを起動
- [ ] 録画開始コマンドを実行
- [ ] 数秒待機
- [ ] 録画停止コマンドを実行
- [ ] `recordings/`にMP4ファイルが存在することを確認
- [ ] MP4ファイルを再生して内容を確認

## Phase 6: ドキュメント

### notes.md更新
- [ ] 実装中の発見を記録
- [ ] 問題と解決策を記録
- [ ] パフォーマンス測定結果を記録

### コミット
- [ ] `git status`で変更ファイルを確認
- [ ] 関連ファイルのみを`git add`
- [ ] `✨ feat(screen-recording-implementation): implement screen recording`でコミット

## Completion Checklist

- [ ] 録画開始/停止が正常に動作する
- [ ] MP4ファイルが保存される
- [ ] Mac環境で動作確認が完了
- [ ] テストが全てパスする
- [ ] コードがdesign_philosophy.mdに従っている
- [ ] notes.mdに実装記録が残っている

---
**Created**: 2025-11-08
