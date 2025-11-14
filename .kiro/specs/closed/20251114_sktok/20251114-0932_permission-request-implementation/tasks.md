# Tasks: Permission Request Implementation

## Implementation Checklist

### Swift Implementation

- [x] PermissionManager.swiftを作成
  - [x] `requestScreenRecordingPermission()` 関数を実装
  - [x] `requestAccessibilityPermission()` 関数を実装
  - [x] `requestInputMonitoringPermission()` 関数を実装

- [x] PermissionManagerBridge.swiftを作成
  - [x] C FFI用のブリッジ関数を実装

- [x] build.rsを更新
  - [x] PermissionManager Swiftファイルのコンパイルを追加
  - [x] ApplicationServicesフレームワークをリンク

### Rust Backend

- [x] Screen Recording権限リクエストコマンドを実装
  - [x] `request_screen_recording_permission()` 関数を追加
  - [x] Swift FFI経由で権限リクエストを実行
  - [x] lib.rsにコマンドを登録

- [x] Accessibility権限リクエストコマンドを実装
  - [x] `request_accessibility_permission()` 関数を追加
  - [x] Swift FFI経由で権限リクエストを実行
  - [x] lib.rsにコマンドを登録

- [x] Input Monitoring権限リクエストコマンドを実装
  - [x] `request_input_monitoring_permission()` 関数を追加
  - [x] Swift FFI経由で権限リクエストを実行
  - [x] lib.rsにコマンドを登録

### Frontend

- [x] PermissionStep.tsxを更新
  - [x] `handleRequestPermission` 関数を実装
  - [x] ボタンテキストを「Request Permission」に変更
  - [x] ローディング状態を追加（`isRequesting`）
  - [x] 0.5秒待機後に設定画面を開く処理を追加

- [x] permissionConfigを更新
  - [x] 各権限に`requestCommand`を追加
  - [x] `settingsCommand`をリネーム（既存の`command`から）

### Testing

- [ ] 手動テスト: Screen Recording権限
  - [ ] 新規環境でボタンを押してダイアログが表示されることを確認
  - [ ] 設定画面が開くことを確認
  - [ ] FlowScriberが設定画面に表示されることを確認

- [ ] 手動テスト: Accessibility権限
  - [ ] 新規環境でボタンを押してダイアログが表示されることを確認
  - [ ] 設定画面が開くことを確認
  - [ ] FlowScriberが設定画面に表示されることを確認

- [ ] 手動テスト: Input Monitoring権限
  - [ ] 新規環境でボタンを押してダイアログが表示されることを確認
  - [ ] 設定画面が開くことを確認
  - [ ] FlowScriberが設定画面に表示されることを確認

- [ ] エッジケーステスト
  - [ ] 権限が既に許可されている場合の動作確認
  - [ ] 権限を拒否した場合の動作確認

---
**Created**: 2025-11-14
