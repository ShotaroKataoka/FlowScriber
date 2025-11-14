# Tasks: クリックタイミングと動画フレームの同期ズレ修正
**Related SPECs**: fix-click-frame-sync

## Implementation Checklist

### Phase 1: Swift側の変更

- [x] **1.1 FFI関数の拡張**
  - File: `src-tauri/src/swift/ScreenRecorderBridge.swift`
  - [x] `swift_recorder_create_with_display`に`startTime: Double`パラメータを追加
  - [x] `ScreenRecorder.init`呼び出し時に`rustStartTime`を渡す

- [x] **1.2 ScreenRecorderの変更**
  - File: `src-tauri/src/swift/ScreenRecorder.swift`
  - [x] `rustStartTime: Double`プロパティを追加
  - [x] `init`で`rustStartTime`パラメータを受け取る
  - [x] `StreamOutput`初期化時に`rustStartTime`を渡す

- [x] **1.3 StreamOutputの変更**
  - File: `src-tauri/src/swift/ScreenRecorder.swift`
  - [x] `rustStartTime: Double`プロパティを追加（`let`）
  - [x] `firstFrameTime: Double`プロパティを追加（`var`）
  - [x] `init`で`rustStartTime`パラメータを受け取る
  - [x] `stream()`メソッドを修正:
    - [x] 最初のフレーム受信時: `delay = currentTime - rustStartTime`を計算
    - [x] `frameTimestamps.append(delay)`で遅延を記録
    - [x] `firstFrameTime = currentTime`を保存
    - [x] 2フレーム目以降: `relativeTime = currentTime - firstFrameTime`を計算
    - [x] デバッグログ追加: `print("Recording start delay: \(delay)s")`

### Phase 2: Rust側の変更

- [x] **2.1 FFI関数宣言の更新**
  - File: `src-tauri/src/core/recorder_macos.rs`
  - [x] `extern "C"`ブロックで`swift_recorder_create_with_display`に`start_time: f64`パラメータを追加

- [x] **2.2 録画開始時の変更**
  - File: `src-tauri/src/core/recorder_macos.rs`
  - [x] `start_with_settings_and_display`メソッド内:
    - [x] 録画開始時刻を取得: `let start_time = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_secs_f64()`
    - [x] `swift_recorder_create_with_display`呼び出し時に`start_time`を渡す

- [x] **2.3 SessionManagerの変更**
  - File: `src-tauri/src/core/session_manager.rs`
  - [x] `adjust_click_timestamps`メソッドを追加:
    - [x] `frame_timestamps.json`を読み込み
    - [x] 最初のフレーム時刻（録画開始遅延）を取得
    - [x] 全クリックの`relative_time`から遅延分を引く
    - [x] 負の値になった場合は0.0にクランプ
    - [x] 異常値チェック（offset < 0.0 || offset > 1.0）
    - [x] デバッグログ追加
  - [x] `stop`メソッドを修正:
    - [x] `frame_timestamps.json`の存在確認
    - [x] 存在する場合: `adjust_click_timestamps`を呼び出し
    - [x] 存在しない場合: 警告ログを出力してスキップ
    - [x] エラーハンドリング: 補正失敗時は警告のみ

### Phase 3: テスト

- [x] **3.1 単体テスト**
  - [x] 手動テスト: 録画→停止→ファイル確認
    - [x] `frame_timestamps.json[0]`が録画開始遅延を記録
    - [x] `clicks.json`の`relative_time`が補正されている

- [x] **3.2 統合テスト**
  - [x] TimelineCanvas表示確認
    - [x] フレームが正しく表示される
    - [x] タイムスタンプ調整が動作する

- [x] **3.3 エクスポート修正**
  - [x] Bug fix: エクスポート時に`adjusted_timestamp`のサムネイルを使用
    - File: `src-tauri/src/commands/export.rs`
    - [x] `original_timestamp`から`adjusted_timestamp`に変更

- [ ] **3.4 最終確認**
  - [ ] エクスポートしてPowerPointでマーカー位置を確認
  - [ ] 調整後のサムネイルが正しく反映されることを確認

### Phase 4: 後方互換性テスト

- [ ] **4.1 既存セッションのテスト**
  - [ ] `frame_timestamps.json`がない既存セッションを開く
  - [ ] エラーにならず、警告ログが出力されることを確認
  - [ ] エクスポートが正常に動作することを確認

### Phase 5: ドキュメント更新

- [ ] **5.1 Glossaryの更新**
  - File: `.kiro/steering/glossary.md`
  - [ ] Recording Implementationセクションに録画開始遅延の説明を追加
  - [ ] `frame_timestamps.json`の形式を説明

- [ ] **5.2 コメントの追加**
  - [ ] Swift側のコードに録画開始遅延の説明コメントを追加
  - [ ] Rust側のコードに補正ロジックの説明コメントを追加

## Notes

- 実装は最小限に抑える（YAGNI原則）
- エラーハンドリングは後方互換性を優先
- デバッグログは開発中のみ、リリース前に削除検討

---
**Created**: 2025-11-14
