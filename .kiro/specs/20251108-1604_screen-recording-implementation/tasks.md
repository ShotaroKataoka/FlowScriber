# Tasks: 画面録画完全実装

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-4)

## Phase 1: 環境準備

### ~~Xcodeインストール~~ (不要)
- [x] ~~App StoreからXcodeをダウンロード~~
- [x] ~~Xcodeをインストール（約12GB)~~
- [x] ~~Xcode初回起動（Command Line Toolsインストール）~~
- [x] ~~`xcode-select -p`で確認~~

**技術選定変更**: scap crateではなくffmpegコマンド方式を採用したため、Xcodeは不要

### 依存関係追加
- [x] `Cargo.toml`にanyhow crateを追加
- [x] `Cargo.toml`にthiserror crateを追加
- [x] `Cargo.toml`にchrono crateを追加
- [x] `cargo build`で依存関係をインストール

## Phase 2: Models Layer実装

### データ構造定義
- [x] `src/models/recording.rs`を作成
- [x] `RecordingState` enumを定義
- [x] `RecordingResult` structを定義
- [x] `src/models/mod.rs`にモジュール登録

## Phase 3: Core Layer実装

### ScreenRecorder実装
- [x] `src/core/recorder.rs`を作成
- [x] `ScreenRecorder` structを定義
- [x] `new()`メソッドを実装
- [x] `start()`メソッドを実装（ffmpegコマンド使用）
- [x] `stop()`メソッドを実装（SIGINT送信）
- [x] `is_recording()`メソッドを実装
- [x] `src/core/mod.rs`にモジュール登録

### エラーハンドリング
- [x] anyhow::Resultを使用
- [x] エラーケースを実装（AlreadyRecording, NotRecording等）

### ファイル保存
- [x] `recordings/`ディレクトリ作成処理を実装
- [x] ファイル名生成関数を実装（タイムスタンプ付き）
- [x] ffmpegでMP4出力（-vcodec libx264）

## Phase 4: Commands Layer実装

### Tauriコマンド実装
- [x] `src/commands/recording.rs`を作成
- [x] `start_screen_recording`コマンドを実装
- [x] `stop_screen_recording`コマンドを実装
- [x] `src/commands/mod.rs`にモジュール登録

### main.rs統合
- [x] `src/lib.rs`に`ScreenRecorder`を登録
- [x] `invoke_handler`にコマンドを登録
- [x] ビルド成功確認

## Phase 5: テスト

### Unit Tests
- [ ] `recorder.rs`のテストを作成
- [ ] 初期状態のテスト
- [ ] 録画開始のテスト
- [ ] 録画停止のテスト
- [ ] `cargo test`で実行

### Manual Tests
- [x] UIを更新（新しいコマンドを呼び出す）
- [x] アプリを起動
- [x] 録画開始コマンドを実行
- [x] 数秒待機
- [x] 録画停止コマンドを実行
- [x] `recordings/`にMP4ファイルが存在することを確認
- [x] MP4ファイルを再生して内容を確認

## Phase 6: ドキュメント

### notes.md更新
- [x] 実装中の発見を記録
- [x] 問題と解決策を記録
- [x] パフォーマンス測定結果を記録

### コミット
- [ ] `git status`で変更ファイルを確認
- [ ] 関連ファイルのみを`git add`
- [ ] `✨ feat(screen-recording-implementation): complete screen recording with ffmpeg`でコミット

## Completion Checklist

- [x] 録画開始/停止が正常に動作する
- [x] MP4ファイルが保存される
- [x] Mac環境で動作確認が完了
- [ ] テストが全てパスする（Unit Testは未実装）
- [x] コードがdesign_philosophy.mdに従っている
- [x] notes.mdに実装記録が残っている

---
**Created**: 2025-11-08
