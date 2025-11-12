# Design: OSSサプライチェーンセキュリティ実装

**Related SPECs**: oss-supply-chain-security-research

## Overview

FlowScriberプロジェクトにおけるOSS依存関係のセキュリティを確保するため、以下の3層アプローチで実装する:

1. **検出層**: 脆弱性の自動検出（GitHub Actions + ツール）
2. **対応層**: 脆弱性への対応フロー（運用プロセス）
3. **予防層**: セキュアな依存関係管理（ポリシー + レビュー）

## Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     GitHub Repository                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   PR Event   │  │ Schedule     │  │  Push Event  │      │
│  │   Trigger    │  │ (Weekly)     │  │   Trigger    │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │               │
│         └──────────────────┼──────────────────┘               │
│                            ▼                                  │
│         ┌──────────────────────────────────────┐             │
│         │   GitHub Actions Workflows           │             │
│         ├──────────────────────────────────────┤             │
│         │                                       │             │
│         │  ┌─────────────────────────────┐    │             │
│         │  │  Rust Security Scan         │    │             │
│         │  │  - cargo-audit              │    │             │
│         │  │  - cargo-deny               │    │             │
│         │  └─────────────────────────────┘    │             │
│         │                                       │             │
│         │  ┌─────────────────────────────┐    │             │
│         │  │  npm Security Scan          │    │             │
│         │  │  - npm audit                │    │             │
│         │  └─────────────────────────────┘    │             │
│         │                                       │             │
│         └───────────────┬───────────────────────┘             │
│                         │                                     │
│                         ▼                                     │
│         ┌──────────────────────────────────────┐             │
│         │   Results & Notifications            │             │
│         │   - GitHub Issues (auto-create)      │             │
│         │   - PR Comments                      │             │
│         └──────────────────────────────────────┘             │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Dependabot                               │   │
│  │  - Auto PR for dependency updates                    │   │
│  │  - Security updates (priority)                       │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Component Design

### 1. Rust Security Scanning

#### cargo-audit
**目的**: RustSecアドバイザリデータベースに基づく脆弱性検出

**GitHub Actions統合**:
```yaml
# .github/workflows/rust-security.yml
name: Rust Security Audit

on:
  pull_request:
    paths:
      - 'src-tauri/**'
      - 'Cargo.toml'
      - 'Cargo.lock'
  schedule:
    - cron: '0 0 * * 0'  # Weekly on Sunday
  workflow_dispatch:

jobs:
  security_audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
      - uses: actions/cache@v3
        with:
          path: |
            ~/.cargo/bin/
            ~/.cargo/registry/index/
            ~/.cargo/registry/cache/
            ~/.cargo/git/db/
          key: ${{ runner.os }}-cargo-audit-${{ hashFiles('**/Cargo.lock') }}
      - run: cargo install cargo-audit
      - run: cargo audit --deny warnings
```

**検出内容**:
- 既知の脆弱性（CVE）
- 非推奨クレート
- 脆弱性の重大度（Critical, High, Medium, Low）

#### cargo-deny
**目的**: ライセンス、脆弱性、重複依存の包括的チェック

**設定ファイル**: `deny.toml`
```toml
[advisories]
vulnerability = "deny"
unmaintained = "warn"
unsound = "warn"
yanked = "deny"

[licenses]
unlicensed = "deny"
allow = [
    "MIT",
    "Apache-2.0",
    "BSD-3-Clause",
]
deny = [
    "GPL-3.0",
]

[bans]
multiple-versions = "warn"
wildcards = "warn"

[sources]
unknown-registry = "deny"
unknown-git = "deny"
```

### 2. npm Security Scanning

#### npm audit
**目的**: npm依存関係の脆弱性検出

**GitHub Actions統合**:
```yaml
# .github/workflows/npm-security.yml
name: npm Security Audit

on:
  pull_request:
    paths:
      - 'package.json'
      - 'package-lock.json'
      - 'src/**'
  schedule:
    - cron: '0 0 * * 0'  # Weekly on Sunday
  workflow_dispatch:

jobs:
  security_audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm audit --audit-level=moderate
```

### 3. Dependabot設定

**設定ファイル**: `.github/dependabot.yml`
```yaml
version: 2
updates:
  # Rust dependencies
  - package-ecosystem: "cargo"
    directory: "/src-tauri"
    schedule:
      interval: "weekly"
      day: "monday"
    open-pull-requests-limit: 5
    labels:
      - "dependencies"
      - "rust"
    commit-message:
      prefix: "⬆️"
      include: "scope"

  # npm dependencies
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
    open-pull-requests-limit: 5
    labels:
      - "dependencies"
      - "npm"
    commit-message:
      prefix: "⬆️"
      include: "scope"
    ignore:
      - dependency-name: "*"
        update-types: ["version-update:semver-major"]
```

## Operational Design

### 脆弱性対応フロー

```
Vulnerability Detected
         ↓
Step 1: Triage (within 24h)
  - Check severity
  - Verify impact
  - Check fix availability
         ↓
    ┌────┴────┐
    ↓         ↓
Critical  Moderate/Low
    ↓         ↓
Immediate  Scheduled
 (24h)     (2 weeks)
    └────┬────┘
         ↓
Step 2: Fix Implementation
         ↓
Step 3: Verification
         ↓
Step 4: Release
         ↓
Step 5: Post-mortem (Critical only)
```

### 依存関係更新ポリシー

| 更新タイプ | 優先度 | 対応期限 | 承認プロセス |
|-----------|--------|---------|-------------|
| Security (Critical) | 最高 | 24時間以内 | 即座にマージ |
| Security (High) | 高 | 1週間以内 | レビュー後マージ |
| Security (Moderate) | 中 | 2週間以内 | レビュー後マージ |
| Security (Low) | 低 | 1ヶ月以内 | 次回リリースに含める |
| Feature (Minor) | 低 | 任意 | レビュー + テスト必須 |
| Feature (Major) | 最低 | 任意 | 詳細レビュー + 互換性確認 |

## Implementation Plan

### Phase 1: 調査・設計（Week 1）
1. ベストプラクティス調査
2. ツール選定・評価
3. 設計文書作成

### Phase 2: 実装（Week 1-2）
1. GitHub Actions ワークフロー作成
2. Dependabot設定
3. 設定ファイル作成（deny.toml等）

### Phase 3: ドキュメント整備（Week 2）
1. SECURITY.md作成
2. README.md更新
3. 運用フロー文書化

### Phase 4: 検証・運用開始（Week 2-3）
1. 初回スキャン実行
2. 検出された脆弱性の対応
3. プロセスの改善

## Risks & Mitigations

| リスク | 影響 | 対策 |
|-------|------|------|
| False Positive（誤検知） | 中 | 手動レビューで確認、必要に応じてignore設定 |
| 依存関係更新による破壊的変更 | 高 | Major versionは手動レビュー、テスト強化 |
| スキャンツールの限界 | 中 | 複数ツール併用、定期的な手動レビュー |
| 運用負荷の増加 | 中 | 自動化の最大化、優先度付けの明確化 |

---
**Created**: 2025-11-12
