# Tasks: Settings Integration

**Related SPECs**: settings-integration

## Implementation Checklist

### Phase 1: Frontend Changes

- [x] useSession.tsを更新
  - [x] loadSettings()をインポート
  - [x] startSession()で設定を読み込み
  - [x] start_sessionに設定を渡す（frameRate, quality）

### Phase 2: Rust Backend Changes

- [x] commands/session.rsを更新
  - [x] start_sessionの引数を追加（frame_rate, quality）
  - [x] manager.start_with_settings()を呼び出す

- [x] core/session_manager.rsを更新
  - [x] start_with_settings()メソッドを追加
  - [x] recorder.start_with_settings()を呼び出す

- [x] core/recorder_trait.rsを更新
  - [x] start_with_settings()をtraitに追加

- [x] core/recorder.rsを更新
  - [x] start_with_settings()を実装（wrapperメソッド）

- [x] core/recorder_macos.rsを更新
  - [x] swift_recorder_createにbitrateパラメータを追加
  - [x] start_with_settings()を実装
  - [x] quality → bitrate マッピング

- [ ] lib.rsを更新
  - [ ] setup()でsaveLocationを読み込み
  - [x] AppStateからrecorder, click_detectorを削除
  - [x] invoke_handlerから古いコマンドを削除

### Phase 3: Swift Changes

- [x] swift/ScreenRecorderBridge.swiftを更新
  - [x] swift_recorder_createにbitrateパラメータを追加

- [x] swift/ScreenRecorder.swiftを更新
  - [x] init()にbitrateパラメータを追加
  - [x] AVVideoAverageBitRateKeyを可変に変更

### Phase 4: 古いコード削除

- [x] lib.rsから削除
  - [x] start_recording関数
  - [x] stop_recording関数
  - [x] get_click_count関数
  - [x] AppStateのrecorder, click_detectorフィールド

- [x] commands/recording.rsを削除
  - [x] ファイル全体

- [x] commands/mod.rsを更新
  - [x] pub mod recording; を削除

### Phase 5: Testing

- [ ] Frame Rate確認
  - [ ] 30fps設定で録画
  - [ ] 60fps設定で録画
  - [ ] 120fps設定で録画
  - [ ] ffprobeで確認: `ffprobe recording.mp4 2>&1 | grep "fps"`

- [ ] Quality確認
  - [ ] High設定で録画（~10 Mbps）
  - [ ] Medium設定で録画（~5 Mbps）
  - [ ] Low設定で録画（~2 Mbps）
  - [ ] ffprobeで確認: `ffprobe recording.mp4 2>&1 | grep "bitrate"`

- [ ] Save Location確認
  - [ ] デフォルト場所で録画
  - [ ] カスタム場所で録画
  - [ ] アプリ再起動後に反映されることを確認

### Phase 6: Error Handling

- [ ] 設定読み込み失敗時のデフォルト値
- [ ] 無効なquality値のハンドリング
- [ ] ディレクトリ作成失敗時のエラー処理

---
**Created**: 2025-11-11
