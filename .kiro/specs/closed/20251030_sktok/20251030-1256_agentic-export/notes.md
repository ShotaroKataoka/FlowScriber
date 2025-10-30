# Notes: Agentic Export機能開発ログ

## 2025-10-30 12:48 - 議論

### 背景
Amazon Transcribeで文字起こしを行いたい。
将来的にAI機能を拡張したい。

### 要件
- 文字起こし機能
- 将来的にAI説明文生成、多言語化など

### 設計方針
- Agentic Export画面を追加
- Workflowに追加（Projects, Record, Select, Export, Agentic Export）
- 同じ階層で切り替え可能

## 2025-10-30 12:50 - 音声抽出方法

### MP4 vs 音声のみ
- MP4をそのままアップロード: 簡単だがファイルサイズが大きい
- 音声のみ抽出: ファイルサイズが小さい、アップロード時間が短い

### 決定
- 分析時に音声のみ抽出（推奨）
- ffmpegで1-3秒で抽出可能

## 2025-10-30 12:52 - 録音機能の実装

### 現在の実装
- 録画時に音声を動画に統合
- WAVファイルは削除

### 決定
- 現在の実装のままでOK
- Transcribe時にffmpegで音声抽出

## 2025-10-30 12:53 - Agentic Export

### 要件
- Exportとは別にAgentic Export画面を追加
- 同じ階層で切り替え可能
- 将来的にAI機能を拡張

### 機能
- Phase 1: 文字起こし（Amazon Transcribe）
- Phase 2: AI説明文生成（Amazon Bedrock）
- Phase 3: 多言語化（Amazon Translate）

## 2025-10-30 12:56 - SPEC作成

### 要件
- Workflow拡張（AGENTIC_EXPORT追加）
- AgenticExportView作成
- AudioExtractor作成
- TranscribeService作成
- PPTGenerator改修（ノート欄に文字起こし追加）

### 設計方針
- モジュール化
- 将来的な拡張を考慮
- 進捗表示でユーザー体験向上

## 2025-10-30 13:00 - 実装開始

### Phase 1: Workflow拡張
- Workflow.AGENTIC_EXPORT追加
- WorkflowBarに表示

### Phase 2: 依存関係追加
- boto3>=1.34.0
- requests>=2.31.0

### Phase 3: AudioExtractor作成
- ffmpegで音声抽出（1-3秒）

### Phase 4: TranscribeService作成
- S3アップロード
- Transcribeジョブ開始・完了待ち
- 文字起こし結果取得

### Phase 5: AgenticExportView作成
- 機能選択チェックボックス
- AWS設定（Region, Profile, S3 Bucket）
- 進捗表示

## 2025-10-30 13:03 - AWS設定のデフォルト値

### 要件
- 設定画面にAWS Settingsを追加
- デフォルト値として使用

### 実装
- ConfigManagerにAWS設定追加
- SettingsDialogにAWS Settingsフレーム追加
- AgenticExportViewで設定から読み込み

## 2025-10-30 13:06 - 設定方法

### AWS認証情報
- AWS CLIインストール
- aws configure実行
- S3バケット作成

### HandsOnRecorder設定
- 設定画面でAWS Settings入力
- Region, Profile, S3 Bucket

## 2025-10-30 13:11 - Profile重複バグ修正

### 問題
- Profileフィールドに"defaultdefault"と表示

### 原因
- 初期値設定が重複

### 修正
- 最初のinsert(0, "default")を削除

## 2025-10-30 13:13 - 文字起こし成功

### 動作確認
- 音声抽出成功
- S3アップロード成功
- Transcribeジョブ完了
- 文字起こし結果ダウンロード成功

## 2025-10-30 13:14 - S3ファイル削除

### 要件
- 文字起こし結果取得後、S3の音声ファイルを削除

### 実装
- TranscribeService.delete_from_s3()追加
- AgenticExportViewで削除実行

## 2025-10-30 13:17 - 文字起こし結果の保存

### 要件
- 文字起こし結果を再利用できるように保存

### 実装
- Session.transcript_path追加
- transcript.jsonとして保存
- session.json更新

## 2025-10-30 13:21 - 完成

### 実装完了
- Workflow拡張
- AudioExtractor作成
- TranscribeService作成
- AgenticExportView作成
- ConfigManager拡張
- SettingsDialog改修
- Session model拡張
- 文字起こし結果保存
- S3ファイル削除

### 動作確認
- 音声抽出（1-3秒）
- S3アップロード
- Transcribeジョブ実行
- 文字起こし結果保存（transcript.json）
- S3ファイル削除

### 将来の拡張
- PowerPointのノート欄に文字起こし追加
- AI説明文生成（Bedrock）
- 多言語化（Translate）

