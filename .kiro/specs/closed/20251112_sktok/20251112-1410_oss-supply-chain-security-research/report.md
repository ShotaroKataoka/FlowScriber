# Report: OSSサプライチェーンセキュリティ調査・実装

**SPEC**: oss-supply-chain-security-research  
**作成日**: 2025-11-12  
**作成者**: sktok

## Executive Summary

FlowScriberプロジェクトにおけるOSS依存関係のセキュリティを確保するため、Rust/npm両方のエコシステムに対応したサプライチェーンセキュリティ対策を調査・実装しました。

**主な成果**:
- GitHub Actionsによる自動セキュリティスキャンの実装
- Dependabotによる依存関係自動更新の設定
- セキュリティポリシーとドキュメントの整備
- 脆弱性対応フローの確立

**実装レベル**: SLSA Level 1-2相当（ビルドの自動化、provenance生成の基盤）

---

## 1. ベストプラクティス調査結果

### 1.1 Rust/Cargoエコシステム

#### cargo-audit
**概要**: RustSec Advisory Databaseに基づく脆弱性スキャンツール

**特徴**:
- Cargo.lockファイルをスキャンし、既知の脆弱性を検出
- RustSec Advisory Database（Rust Secure Code Working Group管理）を使用
- GitHub Advisory DatabaseやOSV（Open Source Vulnerabilities）に統合
- 軽量で高速、CI/CDに最適

**使用方法**:
```bash
cargo install cargo-audit
cargo audit
```

**CI/CD統合**:
```yaml
- run: cargo audit --deny warnings
```

#### cargo-deny
**概要**: 依存関係の包括的なリンティングツール

**特徴**:
- 脆弱性スキャン（cargo-auditと同等）
- ライセンスチェック（許可/拒否リストによる管理）
- 重複依存の検出
- ソースの検証（信頼できないレジストリ/Gitリポジトリの拒否）
- 設定ファイル（deny.toml）による柔軟なポリシー定義

**使用方法**:
```bash
cargo install cargo-deny
cargo deny init  # deny.toml生成
cargo deny check
```

**推奨設定**:
- `advisories.vulnerability = "deny"`: 脆弱性を拒否
- `licenses.allow`: MIT, Apache-2.0等の許可リスト
- `licenses.deny`: GPL-3.0等のコピーレフトライセンスを拒否
- `sources.unknown-registry = "deny"`: 不明なレジストリを拒否

#### RustSec Advisory Database
**概要**: Rustクレートのセキュリティアドバイザリデータベース

**特徴**:
- Rust Secure Code Working Groupが管理
- GitHub Advisory Databaseに自動インポート
- Dependabotがこのデータベースを使用して脆弱性を検出
- OSV形式でエクスポート（他ツールとの互換性）

### 1.2 npm/Node.jsエコシステム

#### npm audit
**概要**: npm標準のセキュリティスキャンツール

**特徴**:
- package-lock.jsonをスキャン
- npm advisory databaseから脆弱性情報を取得
- Bulk Advisory Endpoint（高速）とQuick Audit Endpoint（詳細）の2段階
- メタ脆弱性の検出（依存関係の依存関係の脆弱性）
- 自動修正機能（`npm audit fix`）

**使用方法**:
```bash
npm audit
npm audit --audit-level=moderate  # 重大度フィルタ
npm audit fix  # 自動修正
```

**CI/CD統合**:
```yaml
- run: npm audit --audit-level=moderate
```

#### npm audit signatures（新機能）
**概要**: パッケージの署名検証機能

**特徴**:
- レジストリ署名の検証
- Provenance attestationsの検証
- パッケージの完全性保証

**使用方法**:
```bash
npm audit signatures
```

#### Dependabot
**概要**: GitHub標準の依存関係自動更新ツール

**特徴**:
- セキュリティアップデートの自動PR作成
- 定期的な依存関係更新のPR作成
- Major/Minor/Patchバージョンの制御
- ラベル、コミットメッセージのカスタマイズ

**設定ファイル**: `.github/dependabot.yml`

### 1.3 SLSA Framework

**概要**: Supply-chain Levels for Software Artifacts（SLSA、「salsa」と発音）

**目的**: ソフトウェアサプライチェーンの完全性を段階的に保証するフレームワーク

**4つのレベル**:
- **Level 0**: ベースライン（手動ビルド、検証なし）
- **Level 1**: ビルドの自動化、provenance生成
- **Level 2**: ビルドサービスの使用、署名付きprovenance
- **Level 3**: ビルド環境の強化、監査可能性
- **Level 4**: 2者レビュー、エルミート的ビルド

**FlowScriberの現状**: Level 0-1
**今回の実装**: Level 1-2の基盤構築（GitHub Actionsによる自動ビルド、セキュリティスキャン）

---

## 2. ツール比較・選定

### 2.1 Rust向けツール

| ツール | 脆弱性スキャン | ライセンスチェック | 重複依存検出 | ソース検証 | CI/CD統合 | 推奨度 |
|--------|--------------|------------------|-------------|-----------|----------|--------|
| cargo-audit | ✅ | ❌ | ❌ | ❌ | ✅ | ⭐⭐⭐⭐⭐ |
| cargo-deny | ✅ | ✅ | ✅ | ✅ | ✅ | ⭐⭐⭐⭐⭐ |
| cargo-vet | ❌ | ❌ | ❌ | ✅ | ✅ | ⭐⭐⭐ |

**選定結果**: cargo-audit + cargo-deny の併用
- cargo-audit: 軽量で高速、脆弱性スキャンに特化
- cargo-deny: 包括的なポリシー適用、ライセンス管理

### 2.2 npm向けツール

| ツール | 脆弱性スキャン | 自動修正 | CI/CD統合 | コスト | 推奨度 |
|--------|--------------|---------|----------|--------|--------|
| npm audit | ✅ | ✅ | ✅ | 無料 | ⭐⭐⭐⭐⭐ |
| Dependabot | ✅ | ✅（PR） | ✅ | 無料（public） | ⭐⭐⭐⭐⭐ |
| Snyk | ✅ | ✅ | ✅ | 有料 | ⭐⭐⭐ |

**選定結果**: npm audit + Dependabot
- npm audit: 標準ツール、CI/CDに最適
- Dependabot: 自動PR作成、GitHub統合

---

## 3. 実装内容

### 3.1 GitHub Actions ワークフロー

#### Rust Security Workflow (`.github/workflows/rust-security.yml`)

**トリガー**:
- PR作成時（Rust関連ファイル変更時）
- 週次スケジュール（日曜日 00:00 UTC）
- 手動実行

**ジョブ**:
1. **cargo-audit**: 脆弱性スキャン
   - RustSec Advisory Databaseをチェック
   - 脆弱性検出時はワークフロー失敗
   - 失敗時にGitHub Issue自動作成

2. **cargo-deny**: 包括的チェック
   - 脆弱性、ライセンス、ソース、重複依存をチェック
   - deny.tomlの設定に基づいて判定

**キャッシュ**: Cargoレジストリをキャッシュして高速化

#### npm Security Workflow (`.github/workflows/npm-security.yml`)

**トリガー**:
- PR作成時（npm関連ファイル変更時）
- 週次スケジュール（日曜日 00:00 UTC）
- 手動実行

**ジョブ**:
1. **npm-audit**: 脆弱性スキャン
   - npm advisory databaseをチェック
   - `--audit-level=moderate`で中程度以上の脆弱性を検出
   - 失敗時にGitHub Issue自動作成

2. **npm outdated**: 古いパッケージの確認（情報提供のみ）

**キャッシュ**: node_modulesをキャッシュして高速化

### 3.2 Dependabot設定 (`.github/dependabot.yml`)

**Rust依存関係**:
- ディレクトリ: `/src-tauri`
- スケジュール: 毎週月曜日 09:00 JST
- PR上限: 5件
- Major version更新: 無視（手動レビュー必須）

**npm依存関係**:
- ディレクトリ: `/`
- スケジュール: 毎週月曜日 09:00 JST
- PR上限: 5件
- Major version更新: 無視（手動レビュー必須）

**GitHub Actions**:
- スケジュール: 月次
- アクションバージョンの自動更新

### 3.3 cargo-deny設定 (`deny.toml`)

**advisories**:
- `vulnerability = "deny"`: 脆弱性を拒否
- `unmaintained = "warn"`: メンテナンスされていないクレートを警告
- `yanked = "deny"`: yankedクレートを拒否

**licenses**:
- 許可: MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC
- 拒否: GPL-3.0, AGPL-3.0（コピーレフトライセンス）
- `unlicensed = "deny"`: ライセンス不明を拒否

**bans**:
- `multiple-versions = "warn"`: 重複依存を警告
- `wildcards = "warn"`: ワイルドカード依存を警告

**sources**:
- `unknown-registry = "deny"`: 不明なレジストリを拒否
- `unknown-git = "deny"`: 不明なGitリポジトリを拒否

---

## 4. セキュリティポリシー

### 4.1 依存関係更新ポリシー

| 更新タイプ | 優先度 | 対応期限 | 承認プロセス |
|-----------|--------|---------|-------------|
| Security (Critical) | 最高 | 24時間以内 | 即座にマージ |
| Security (High) | 高 | 1週間以内 | レビュー後マージ |
| Security (Moderate) | 中 | 2週間以内 | レビュー後マージ |
| Security (Low) | 低 | 1ヶ月以内 | 次回リリースに含める |
| Feature (Minor) | 低 | 任意 | レビュー + テスト必須 |
| Feature (Major) | 最低 | 任意 | 詳細レビュー + 互換性確認 |

### 4.2 脆弱性対応フロー

```
1. 脆弱性検出（GitHub Actions / Dependabot）
   ↓
2. トリアージ（24時間以内）
   - 重大度確認（Critical/High/Moderate/Low）
   - FlowScriberへの影響確認
   - 修正版の有無確認
   ↓
3. 修正実装
   - 依存関係バージョン更新
   - Dependabot PRレビュー or 手動更新
   - ローカルテスト実行
   ↓
4. 検証
   - CI/CDパス確認
   - 手動テスト（必要に応じて）
   - セキュリティスキャンで修正確認
   ↓
5. リリース
   - PRマージ
   - リリース作成（必要に応じて）
   - CHANGELOG更新
   ↓
6. ポストモーテム（Criticalのみ）
   - インシデント文書化
   - セキュリティプラクティス更新
```

### 4.3 定期レビュー

**月次レビュー**:
- 未対応の脆弱性確認
- Dependabot PRの整理
- 依存関係の健全性チェック

**四半期レビュー**:
- セキュリティポリシーの見直し
- ツール・プロセスの改善
- 依存関係の大規模更新検討

---

## 5. ドキュメント

### 5.1 SECURITY.md

**内容**:
- サポートバージョン
- 脆弱性報告方法（GitHub Security Advisories）
- 対応プロセス（初期応答: 48時間以内）
- 依存関係セキュリティツールの説明
- 脆弱性対応期限（重大度別）
- セキュリティベストプラクティス

### 5.2 README.md

**追加セクション**:
- セキュリティセクション
- 自動セキュリティスキャンの説明
- 脆弱性報告へのリンク

---

## 6. サプライチェーン攻撃事例

### 6.1 xz Utils Backdoor (2024)

**概要**: xz Utilsライブラリに悪意のあるバックドアが仕込まれた事例

**攻撃手法**:
- 長期間にわたる信頼構築
- メンテナーへのソーシャルエンジニアリング
- ビルドプロセスへの巧妙な改ざん

**教訓**:
- メンテナーの信頼性確認の重要性
- ビルドプロセスの透明性
- 異常な変更の検出

### 6.2 event-stream npm Attack (2018)

**概要**: 人気npmパッケージ`event-stream`に悪意のあるコードが挿入された事例

**攻撃手法**:
- メンテナー権限の譲渡を装った乗っ取り
- 依存関係に悪意のあるパッケージを追加
- 特定のウォレットから暗号通貨を盗むコード

**教訓**:
- 依存関係の変更監視
- メンテナー変更時の注意
- 依存関係の最小化

### 6.3 対策

**FlowScriberでの対策**:
1. **ソース検証**: cargo-denyで不明なレジストリ/Gitリポジトリを拒否
2. **自動スキャン**: 週次で全依存関係をスキャン
3. **変更監視**: PRごとにセキュリティスキャン実行
4. **ロックファイル**: Cargo.lock, package-lock.jsonをコミットして再現性確保
5. **Major version制御**: 大きな変更は手動レビュー必須

---

## 7. 今後の改善提案

### 7.1 短期（1-3ヶ月）

1. **初回スキャン実行と脆弱性対応**
   - 既存依存関係の全スキャン
   - 検出された脆弱性の修正

2. **運用フローの確立**
   - Dependabot PRの処理フロー確立
   - セキュリティアラートの通知設定

3. **ドキュメント拡充**
   - トラブルシューティングガイド
   - 開発者向けセキュリティガイド

### 7.2 中期（3-6ヶ月）

1. **SLSA Level 2達成**
   - ビルドprovenanceの生成
   - 署名付きリリース

2. **依存関係の最適化**
   - 不要な依存関係の削除
   - 重複依存の解消

3. **セキュリティテストの強化**
   - SAST（Static Application Security Testing）導入
   - 定期的なペネトレーションテスト

### 7.3 長期（6ヶ月以上）

1. **SLSA Level 3-4達成**
   - ビルド環境の強化
   - 2者レビューの徹底
   - エルミート的ビルド

2. **SBOM（Software Bill of Materials）生成**
   - 依存関係の完全な可視化
   - サプライチェーン透明性の向上

3. **セキュリティ監査**
   - 外部セキュリティ監査の実施
   - セキュリティ認証の取得検討

---

## 8. まとめ

### 8.1 達成事項

✅ Rust/npm両方のエコシステムに対応したセキュリティスキャンの実装  
✅ GitHub Actionsによる自動化（PR時 + 週次）  
✅ Dependabotによる依存関係自動更新の設定  
✅ セキュリティポリシーとドキュメントの整備  
✅ 脆弱性対応フローの確立  
✅ SLSA Level 1-2の基盤構築

### 8.2 期待される効果

1. **脆弱性の早期発見**: 週次スキャンとPR時スキャンで脆弱性を早期に検出
2. **対応の迅速化**: Dependabotによる自動PR作成で修正が容易
3. **運用負荷の軽減**: 自動化により手動チェックの負担を削減
4. **透明性の向上**: SECURITY.mdにより、ユーザーへの信頼性向上
5. **コンプライアンス**: ライセンスチェックにより法的リスクを軽減

### 8.3 運用開始に向けて

**次のステップ**:
1. ワークフローの手動実行で動作確認
2. 検出された脆弱性の対応
3. Dependabot PRの処理開始
4. 月次レビューの実施

**成功の指標**:
- 脆弱性検出から修正までの平均時間
- Dependabot PRのマージ率
- セキュリティスキャンの失敗率

---

## 9. 参考資料

### 公式ドキュメント
- [RustSec Advisory Database](https://rustsec.org/)
- [cargo-audit Documentation](https://docs.rs/cargo-audit/)
- [cargo-deny Book](https://embarkstudios.github.io/cargo-deny/)
- [npm audit Documentation](https://docs.npmjs.com/cli/v10/commands/npm-audit)
- [Dependabot Documentation](https://docs.github.com/en/code-security/dependabot)
- [SLSA Framework](https://slsa.dev/)

### ツール
- [cargo-audit](https://github.com/rustsec/rustsec/tree/main/cargo-audit)
- [cargo-deny](https://github.com/EmbarkStudios/cargo-deny)
- [cargo-deny-action](https://github.com/EmbarkStudios/cargo-deny-action)

### 関連記事
- [Keeping Rust projects secure with cargo-audit 0.18](https://blog.rust-lang.org/inside-rust/2023/09/04/keeping-secure-with-cargo-audit-0.18/)
- [Managing Rust Dependencies for Supply Chain Security](https://marvin.damschen.net/post/managing-dependencies-in-rust/)

---

**Report Created**: 2025-11-12  
**Author**: sktok  
**SPEC**: 20251112-1410_oss-supply-chain-security-research
