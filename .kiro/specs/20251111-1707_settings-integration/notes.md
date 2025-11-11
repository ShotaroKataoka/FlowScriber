# Notes: Settings Integration

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-11 17:07] SPEC作成完了

設定値を実際の録画処理に反映させるSPECを作成しました。

**実装方針**:
- Option 1（推奨）: フロントエンドから設定を引数として渡す
- シンプルで理解しやすい
- テストしやすい

**統合内容**:
1. Frame Rate → ffmpegの`-r`オプション
2. Quality → ffmpegの`-crf`と`-preset`オプション
3. Save Location → 録画ファイルの保存先

**次のステップ**: 実装開始

---
**Created**: 2025-11-11

### [2025-11-11 17:20] SPEC修正完了

**実装調査の結果**:
既存コードを調査したところ、当初の想定と異なる実装になっていることが判明。

**発見事項**:
1. 録画はffmpegではなくSwift + AVFoundationを使用
2. SessionManager経由でScreenRecorderを呼び出す構造
3. 古い未使用コード（start_recording/stop_recording）が残っている
4. フロントエンドはuseSessionフックでstart_sessionを呼び出している

**SPEC修正内容**:
1. ffmpeg → Swift/AVFoundation に変更
2. start_recording → start_session に変更
3. 品質設定: CRF/preset → AVVideoAverageBitRateKey
4. 古いコード削除タスクを追加
5. Save Locationは起動時のみ読み込み（再起動が必要）

**実装の流れ**:
```
Frontend (useSession)
  → start_session(frameRate, quality)
  → SessionManager::start_with_settings()
  → ScreenRecorder::start_with_settings()
  → swift_recorder_create(width, height, fps, bitrate)
  → Swift ScreenRecorder
```

**次のステップ**:
Phase 1のフロントエンド変更から実装開始。

### [2025-11-11 17:35] Phase 1-4 実装完了

**実装内容**:
1. Frontend: useSession.tsで設定を読み込み、start_sessionに渡す
2. Rust Backend: 設定をSessionManager → ScreenRecorder → Swiftに伝播
3. Swift: bitrateパラメータを追加、AVVideoAverageBitRateKeyを可変に
4. 古いコード削除: recording.rs、未使用の関数とフィールド

**ビルド結果**:
- Rustビルド成功
- TypeScript警告あり（未使用変数）だが動作に影響なし

**残タスク**:
- Save Location統合（lib.rsのsetup()）
- テスト（Phase 5）
- エラーハンドリング（Phase 6）

**次のステップ**:
実際に動作確認してからSave Location統合を実装。

### [2025-11-11 17:40] Save Location統合完了

**実装内容**:
- lib.rsの`setup()`フックでsaveLocationを読み込み
- `~`をホームディレクトリに展開
- デフォルト値: `~/Movies/FlowScriber`
- ディレクトリが存在しない場合は作成

**注意点**:
- Save Locationの変更は**アプリ再起動後**に反映される
- 起動時に1回だけ読み込み

**ビルド結果**:
- Rustビルド成功

**次のステップ**:
Phase 5のテストを実施。
