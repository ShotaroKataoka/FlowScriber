# Tasks: Agentic Export機能

## Phase 1: Workflow拡張

- [x] models/workflow.pyにAGENTIC_EXPORT追加
- [x] components/workflow_bar.pyにAGENTIC_EXPORT追加
- [x] app.pyにAGENTIC_EXPORT分岐追加

## Phase 2: 依存関係追加

- [x] pyproject.tomlにboto3追加
- [x] pyproject.tomlにrequests追加
- [x] uv sync実行

## Phase 3: AudioExtractor作成

- [x] src/processor/audio_extractor.py作成
- [x] extract_audio()実装
- [x] ffmpegコマンド実行
- [x] エラーハンドリング

## Phase 4: TranscribeService作成

- [x] src/services/transcribe_service.py作成
- [x] upload_to_s3()実装
- [x] start_transcription_job()実装
- [x] wait_for_transcription()実装
- [x] get_transcript()実装
- [x] delete_from_s3()実装

## Phase 5: AgenticExportView作成

- [x] src/gui/agentic_export_view.py作成
- [x] UI構築
  - [x] タイトル
  - [x] 機能選択チェックボックス
  - [x] AWS設定（Region, Profile, S3 Bucket）
  - [x] 実行ボタン
  - [x] 進捗表示
- [x] execute_agentic_export()実装
- [x] _execute()実装（別スレッド）
- [x] update_progress()実装

## Phase 6: ConfigManager拡張

- [x] AWS設定追加（region, profile, s3_bucket）
- [x] get_aws_settings()実装
- [x] set_aws_settings()実装

## Phase 7: SettingsDialog改修

- [x] AWS Settingsフレーム追加
- [x] Region, Profile, S3 Bucket入力
- [x] load_settings()でAWS設定読み込み
- [x] save()でAWS設定保存

## Phase 8: Session model拡張

- [x] transcript_path追加
- [x] 文字起こし結果をtranscript.jsonとして保存
- [x] session.json更新

## Phase 9: エラーハンドリング

- [x] AWS認証エラー
- [x] S3アップロードエラー
- [x] Transcribeエラー
- [x] エラーダイアログ表示

## Phase 10: 統合テスト

- [x] Agentic Export画面表示確認
- [x] AWS設定のデフォルト値確認
- [x] Transcribe Audioチェックで文字起こし実行
- [x] transcript.json保存確認
- [x] S3音声ファイル削除確認
- [x] 進捗表示確認
- [x] エラーハンドリング確認
