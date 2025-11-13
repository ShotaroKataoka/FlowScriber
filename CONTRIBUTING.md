# Contributing to FlowScriber

FlowScriberへの貢献に興味を持っていただきありがとうございます！

## 開発環境のセットアップ

### 前提条件

- macOS 12.3以降
- Homebrew
- Xcode Command Line Tools
- Rust
- Node.js 24+

詳細な環境構築手順は [docs/setup.md](docs/setup.md) を参照してください。

### セットアップ

```bash
# リポジトリをクローン
git clone https://github.com/ShotaroKataoka/FlowScriber.git
cd FlowScriber

# 依存関係をインストール
npm install

# 開発サーバー起動
npm run tauri dev
```

## 開発ワークフロー

このプロジェクトは**SPEC駆動開発**に従います。

### 1. SPECを作成

機能実装やバグ修正の前に、`.kiro/specs/` にSPECを作成します：

```bash
mkdir -p .kiro/specs/YYYYMMDD-HHMM_feature-name
```

以下のファイルを作成：
- `requirements.md` - 要件定義
- `design.md` - 技術設計
- `tasks.md` - 実装チェックリスト
- `notes.md` - 開発ログ

### 2. 実装

`tasks.md` のタスクに従って実装し、進捗に応じてチェックリストを更新します。

発見や問題解決のプロセスは `notes.md` に記録します。

### 3. コミット

Conventional Commitsを使用：

```bash
✨ feat(spec-name): description     # 新機能
🐛 fix(spec-name): description      # バグ修正
♻️ refactor(spec-name): description # リファクタリング
📚 docs(spec-name): description     # ドキュメント更新
🔧 config(spec-name): description   # 設定変更
🔒 spec(spec-name): description     # SPECファイル更新
```

**scope = SPEC名**（タイムスタンプを除く）

例: `feat(user-auth): implement login endpoint`

### 4. SPECをクローズ

機能が完成したら：

1. `report.md` を作成して実装をまとめる
2. SPECを `.kiro/specs/closed/YYYYMMDD_username/` に移動
3. SPEC参照を含めてコミット

## コードスタイル

### Rust (バックエンド)

- `cargo fmt` でフォーマット
- `cargo clippy` でリント
- 関数には適切なドキュメントコメントを追加
- エラーハンドリングは `thiserror` + `anyhow` を使用

### TypeScript (フロントエンド)

- ESLintルールに従う
- 型定義を明示的に記述
- コンポーネントは機能ごとに分割
- カスタムフックで状態管理ロジックを分離

## プロジェクト構造

```
flowscriber/
├── src/                    # Reactフロントエンド
│   ├── components/         # UIコンポーネント
│   ├── features/           # 機能別コンポーネント
│   ├── hooks/              # カスタムフック
│   └── types/              # TypeScript型定義
├── src-tauri/              # Tauriバックエンド
│   ├── src/
│   │   ├── core/           # ビジネスロジック
│   │   ├── commands/       # Tauriコマンド
│   │   └── models/         # データモデル
│   └── swift/              # Swift録画実装
└── docs/                   # ドキュメント
```

## テスト

### Rustユニットテスト

```bash
cd src-tauri
cargo test
```

### 手動テスト

以下の機能を確認してください：

- [ ] 録画の開始・停止が正常に動作する
- [ ] クリック位置でフレームが抽出される
- [ ] 動画プレーヤーが動作する（再生/一時停止/シーク）
- [ ] タイムスタンプ調整が機能する
- [ ] フレーム追加・削除が機能する
- [ ] PowerPoint生成が正常に動作する

## プルリクエストプロセス

1. 変更内容のSPECを作成
2. SPECに従って実装
3. 必要に応じてドキュメントを更新
4. 十分にテスト
5. SPEC参照を含めてプルリクエストを提出

## トラブルシューティング

問題が発生した場合は [docs/troubleshooting.md](docs/troubleshooting.md) を参照してください。

## 質問がある場合

気軽にIssueを開いて質問や議論を始めてください。
