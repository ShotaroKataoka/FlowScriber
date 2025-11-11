# Tasks: Settings Integration

**Related SPECs**: settings-integration

## Implementation Checklist

### Phase 1: Frontend Changes

- [ ] RecordingScreen.tsxを更新
  - [ ] loadSettings()をインポート
  - [ ] start_recordingに設定を渡す

### Phase 2: Backend Changes

- [ ] lib.rsを更新
  - [ ] start_recordingの引数を追加（frame_rate, quality, save_location）
  - [ ] expand_tilde関数を実装
  - [ ] ディレクトリ作成処理を追加

- [ ] screen_recorder.rsを更新
  - [ ] RecordingSettings構造体を追加
  - [ ] from_quality関数を実装
  - [ ] start_with_settings関数を実装
  - [ ] ffmpegコマンドに品質オプションを追加

### Phase 3: Testing

- [ ] Frame Rate確認
  - [ ] 30fps設定で録画
  - [ ] 60fps設定で録画
  - [ ] 120fps設定で録画
  - [ ] ffprobeで確認

- [ ] Quality確認
  - [ ] High設定で録画（ファイルサイズ大）
  - [ ] Medium設定で録画（ファイルサイズ中）
  - [ ] Low設定で録画（ファイルサイズ小）

- [ ] Save Location確認
  - [ ] デフォルト場所で録画
  - [ ] カスタム場所で録画
  - [ ] ファイルの場所を確認

### Phase 4: Error Handling

- [ ] 設定読み込み失敗時のフォールバック
- [ ] ディレクトリ作成失敗時のエラー処理
- [ ] 無効な設定値のバリデーション

---
**Created**: 2025-11-11
