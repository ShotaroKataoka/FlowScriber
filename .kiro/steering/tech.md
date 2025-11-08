# Tech

## Platform Support

### Supported Platforms
- **macOS 12.0+**: 第一優先、プライマリターゲット
- **Windows 10+**: 可能であればサポート（優先度は低い）

### Why These Platforms
- 技術者の主要な作業環境
- ネイティブAPIへのアクセスが必要（画面録画、クリック検知）
- macOSでの完璧な動作を最優先、Windowsは実現可能な範囲で対応

## Technology Stack

### Core Framework: Tauri 2.0

**選定理由**:
- **軽量・高速**: Rustベースで高パフォーマンス
- **クロスプラットフォーム**: Mac/Windows対応が容易
- **セキュア**: メモリ安全性
- **モダンUI**: Web技術で柔軟なUI実装

**代替案との比較**:
- CustomTkinter（Python）: 大量画像表示の制限、古臭いUI
- Electron: メモリ使用量が大きい、ネイティブモジュール問題
- Flutter: クリック検知がMacで実現不可能

### Backend: Rust

**理由**:
- Tauriのバックエンド言語
- 高パフォーマンス・メモリ安全
- システムレベルAPIへのアクセス

### Frontend: Web技術（React + TypeScript）

**理由**:
- 柔軟なUI実装
- 豊富なエコシステム
- 型安全な開発

## Core Requirements

### 必須機能
1. **画面録画**: 全画面録画、高品質
2. **クリック検知**: グローバルクリック検知、タイムスタンプ記録
3. **マイク録音**: 音声録音（オプション）
4. **フレーム抽出**: 操作タイミングで動画からフレーム抽出
5. **PowerPoint生成**: 1スライド1画像で自動生成

### 必要な権限
- 画面録画権限
- アクセシビリティ権限（クリック検知用）
- マイク権限

## Technical Constraints

### Performance Requirements
- メモリ使用量: 100MB以下（アイドル時）
- 起動速度: 3秒以内
- 大量画像表示: 1000枚以上を快適に表示

### Distribution
- インストーラー形式（DMG/MSI）
- コード署名対応
- ユーザーはエンジニアのため、コンソール操作も許容範囲

### External Services
- **AWS統合**: 将来的にAI機能でAWSリソースを直接呼び出す可能性あり
  - Amazon Transcribe（音声文字起こし）
  - Amazon Bedrock（自動説明文生成）
- **方針**: ローカルファーストを維持、クラウド同期は行わない

## Dependencies Policy

- 外部依存は最小限に
- アクティブにメンテナンスされているライブラリのみ使用
- セキュリティアップデートは即座に適用

## Legacy Code

Python版の実装は`archive/`に保存されている。参考情報として利用可能だが、新規開発はTauri版で行う。

---
**Created**: 2025-11-08
