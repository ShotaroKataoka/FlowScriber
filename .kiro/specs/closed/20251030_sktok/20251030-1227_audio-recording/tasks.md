# Tasks: 音声録音機能

## Phase 1: 依存関係追加

- [x] pyproject.tomlにsounddevice追加
- [x] pyproject.tomlにnumpy追加
- [x] uv sync実行

## Phase 2: ConfigManager拡張

- [x] デフォルト設定にrecord_audio追加
- [x] get_record_audio()実装
- [x] set_record_audio()実装

## Phase 3: AudioRecorder作成

- [x] src/recorder/audio_recorder.py作成
- [x] start_recording()実装
- [x] _record()実装（別スレッド）
- [x] _audio_callback()実装
- [x] stop_recording()実装
- [x] _save_wav()実装

## Phase 4: VideoAudioMerger作成

- [x] src/processor/video_audio_merger.py作成
- [x] merge()実装
- [x] ffmpegコマンド実行
- [x] エラーハンドリング

## Phase 5: SettingsDialog改修

- [x] Recording Settingsフレーム追加
- [x] Record Audioチェックボックス追加
- [x] load_settings()でrecord_audio読み込み
- [x] save()でrecord_audio保存

## Phase 6: RecordView改修

- [x] Record Audioチェックボックス追加（録画画面）
- [x] start_recording()で音声録音開始
- [x] stop_recording()で音声録音停止
- [x] 動画と音声を結合
- [x] 一時ファイル削除

## Phase 7: エラーハンドリング

- [x] ステレオ非対応マイク対策（モノラルに変更）
- [x] ffmpeg結合失敗時の処理

## Phase 8: 統合テスト

- [x] 設定画面でRecord Audioデフォルト値設定
- [x] 録画画面でRecord Audioチェック
- [x] 録画開始→音声録音確認
- [x] 録画停止→動画ファイルに音声トラック確認
- [x] 音声と動画の同期確認
- [x] Record AudioチェックなしでOFF確認
