# Security Policy

## Supported Versions

FlowScriberは現在開発中のプロジェクトです。最新バージョンのみをサポートしています。

| Version | Supported          |
| ------- | ------------------ |
| latest  | :white_check_mark: |

## Reporting a Vulnerability

セキュリティ脆弱性を発見した場合は、以下の手順で報告してください：

### 報告方法

1. **公開Issueを作成しないでください** - セキュリティ脆弱性は非公開で報告してください
2. **GitHub Security Advisories** を使用して報告してください
   - リポジトリの「Security」タブから「Report a vulnerability」を選択
3. 以下の情報を含めてください：
   - 脆弱性の詳細な説明
   - 再現手順
   - 潜在的な影響
   - 修正案（あれば）

### 対応プロセス

- **初期応答**: 48時間以内に確認の返信を行います
- **トリアージ**: 脆弱性の重大度を評価し、対応計画を策定します
- **修正**: 重大度に応じて修正を実施します（下記の対応期限を参照）
- **公開**: 修正版リリース後、適切なタイミングで脆弱性情報を公開します

## Dependency Security

FlowScriberは依存関係のセキュリティを監視するために、以下の自動化ツールを使用しています：

### Rust Dependencies
- **cargo-audit**: RustSec Advisory Databaseに基づく脆弱性スキャン
- **cargo-deny**: ライセンス、脆弱性、ソースの包括的チェック
- **Dependabot**: 自動的な依存関係更新PR作成

### npm Dependencies
- **npm audit**: npm advisory databaseに基づく脆弱性スキャン
- **Dependabot**: 自動的な依存関係更新PR作成

### 自動スキャン

- **PR時**: すべてのPRで自動的にセキュリティスキャンを実行
- **定期スキャン**: 毎週日曜日に全依存関係をスキャン
- **Dependabot**: 毎週月曜日に依存関係の更新をチェック

## Vulnerability Response Timeline

脆弱性の重大度に応じて、以下の対応期限を設定しています：

| 重大度 | 対応期限 | 対応内容 |
|--------|---------|---------|
| Critical | 24時間以内 | 即座に修正・リリース |
| High | 1週間以内 | 優先的に修正・リリース |
| Moderate | 2週間以内 | 通常の開発サイクルで修正 |
| Low | 1ヶ月以内 | 次回リリースに含める |

## Security Best Practices

FlowScriberの開発では、以下のセキュリティベストプラクティスに従っています：

### 依存関係管理
- ロックファイル（Cargo.lock, package-lock.json）をコミット
- Major versionの更新は手動レビュー必須
- 定期的な依存関係の更新

### ビルドセキュリティ
- GitHub Actionsでの自動ビルド
- 信頼できるソース（crates.io, npmjs.com）からのみ依存関係を取得
- 不明なレジストリ・Gitリポジトリからの依存関係を拒否

### コードレビュー
- すべての変更はPRを通じてレビュー
- セキュリティに影響する変更は特に慎重にレビュー

## Contact

セキュリティに関する質問や懸念がある場合は、GitHub Security Advisoriesを通じてご連絡ください。

---

**Last Updated**: 2025-11-12
