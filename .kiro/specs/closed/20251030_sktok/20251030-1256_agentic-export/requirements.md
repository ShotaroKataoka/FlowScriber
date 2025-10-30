# Requirements: Agentic Export機能

## 背景

通常のExportでは画像のみのPowerPointが生成される。
AI機能を活用して、より高品質な手順書を自動生成したい。

## 目的

AI機能を活用した高度なエクスポート機能を追加する。

## 機能要件

### 1. Workflow拡張

#### 新しいワークフロー
```
Projects → Record → Select → Export → Agentic Export
```

- **Agentic Export**: AI機能を活用した高度なエクスポート
- 他のワークフローと同じ階層
- ワークフローバーで切り替え可能

### 2. Agentic Export画面

#### UI構成
```
┌─────────────────────────────────────────┐
│ Agentic Export                          │
├─────────────────────────────────────────┤
│ AI-Powered Export Features              │
│                                         │
│ ☑ 📝 Transcribe Audio                   │
│    Convert speech to text               │
│                                         │
│ ☐ 🤖 Generate Descriptions (将来実装)   │
│    AI-generated slide descriptions      │
│                                         │
│ ☐ 🌐 Translate (将来実装)               │
│    Translate to multiple languages      │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ AWS Settings                        │ │
│ │ Region: [ap-northeast-1 ▼]         │ │
│ │ Profile: [default ▼]               │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ [Execute]                               │
│                                         │
│ Progress:                               │
│ ▓▓▓▓▓▓▓▓░░░░░░░░ 50%                   │
│ Transcribing audio...                   │
└─────────────────────────────────────────┘
```

#### 機能選択
- **Transcribe Audio**: 音声文字起こし（Phase 1で実装）
- **Generate Descriptions**: AI説明文生成（将来実装）
- **Translate**: 多言語化（将来実装）

#### AWS設定
- **Region**: AWSリージョン選択
- **Profile**: AWS認証プロファイル選択

#### 進捗表示
- プログレスバー
- 現在の処理内容表示

### 3. 文字起こし機能（Phase 1）

#### データフロー
```
1. 音声抽出
   - recording.mp4 → audio.m4a（ffmpeg、1-3秒）

2. S3アップロード
   - audio.m4a → s3://bucket/audio/session-id.m4a

3. Transcribeジョブ開始
   - Amazon Transcribe
   - 言語: ja-JP（日本語）

4. 完了待ち
   - ジョブステータスをポーリング
   - 進捗表示

5. 結果取得
   - 文字起こし結果をダウンロード
   - JSON形式

6. PowerPoint生成
   - 通常のExportと同じ
   - ノート欄に文字起こし結果を追加
```

#### 文字起こし結果の配置
- **スライドノート欄**: タイムスタンプに対応する文字起こし
- **タイムスタンプ同期**: スクリーンショットのタイムスタンプと文字起こしを同期

### 4. AWS認証

#### 認証方法
- **AWS Profile**: ~/.aws/credentials
- **環境変数**: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
- **IAMロール**: EC2/ECS環境

#### 必要な権限
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "transcribe:StartTranscriptionJob",
        "transcribe:GetTranscriptionJob"
      ],
      "Resource": "*"
    }
  ]
}
```

### 5. エラーハンドリング

#### AWS認証エラー
- 認証情報が見つからない場合: エラーメッセージ表示
- 権限不足: エラーメッセージ表示

#### S3アップロードエラー
- ネットワークエラー: リトライ
- バケットが存在しない: エラーメッセージ表示

#### Transcribeエラー
- ジョブ失敗: エラーメッセージ表示
- タイムアウト: エラーメッセージ表示

## 非機能要件

### パフォーマンス
- 音声抽出: 1-3秒
- S3アップロード: 2-5秒（10分の録画）
- Transcribe: 数分〜数十分（非同期）

### ユーザビリティ
- 進捗表示でユーザーに状況を伝える
- エラーメッセージは分かりやすく

### 拡張性
- 将来的にAI機能を追加しやすい設計
- モジュール化

## 制約条件

- AWS認証情報が必要
- S3バケットが必要
- インターネット接続が必要
- ffmpegが必要

## 成功基準

- Agentic Export画面が表示される
- Transcribe Audioチェックで文字起こしが実行される
- PowerPointのノート欄に文字起こし結果が追加される
- 進捗表示が正常に動作する
- エラーハンドリングが適切に動作する

## 将来の拡張

### Phase 2: AI説明文生成
- Amazon Bedrock (Claude)で説明文生成
- スライドタイトル自動生成

### Phase 3: 多言語化
- Amazon Translateで多言語化
- 日本語→英語、中国語など

### Phase 4: 高度な機能
- カスタム語彙（AWS用語）
- スピーカー識別
- 操作手順の自動整理
