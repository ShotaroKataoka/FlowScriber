# Requirements: 録画・検知・録音の統合

**Related SPECs**: 20251108-1404_migration-master-plan (Phase 2 - 小SPEC-6)

## Background & Context

### Current State
- ✅ 画面録画実装済み（ffmpeg）
- ✅ クリック検知実装済み（rdev）
- ✅ マイク録音プラグイン導入済み

### User Problems
- 3つの機能が個別に動作
- 統一的なセッション管理が必要
- 将来的な実装変更（特にクリック検知）に対応できる構造が必要

## Objectives

### Primary Goals
1. **統一的なセッション管理**
   - 1つのコマンドで3つの機能を開始/停止
   - セッションIDで管理

2. **メンテナンス性の確保**
   - 各機能が疎結合
   - 実装の差し替えが容易
   - テストしやすい構造

3. **データの一貫性**
   - 同じセッションIDで全データを保存
   - タイムスタンプの同期

## Scope

### In Scope
- SessionManager実装（Core Layer）
- セッションコマンド実装（Commands Layer）
- 3つの機能の統合
- セッションデータの保存構造

### Out of Scope
- UI実装（小SPEC-8で実施）
- データ処理（小SPEC-7で実施）
- 既存コマンドの削除（互換性のため残す）

## Detailed Requirements

### Functional Requirements

#### 1. SessionManager
- セッション開始: 録画・検知・録音を同時開始
- セッション停止: 録画・検知・録音を同時停止
- セッションID生成: タイムスタンプベース
- エラーハンドリング: 一部失敗時のロールバック

#### 2. データ保存構造
```
recordings/
└── session_YYYYMMDD_HHMMSS/
    ├── video.mp4          # 画面録画
    ├── clicks.json        # クリックデータ
    └── audio.wav          # マイク録音
```

#### 3. セッションコマンド
- `start_session()`: セッション開始
- `stop_session()`: セッション停止、セッション情報を返す
- `get_session_status()`: 現在のセッション状態

### Non-Functional Requirements

#### メンテナンス性
- 各機能（録画/検知/録音）が独立
- インターフェースを通じた疎結合
- 実装の差し替えが容易

#### テスタビリティ
- SessionManagerは各機能に依存しない
- モック可能な設計

#### 拡張性
- 将来的な機能追加（キーボード検知など）が容易

## Constraints

### Technical Constraints
- 既存の3つの機能を活用
- 3-Layer Architecture準拠
- Simplicity-First哲学に従う

### Design Constraints
- 過度な抽象化を避ける
- 必要最小限のレイヤー分離

## Success Criteria

- [ ] 1つのコマンドで3つの機能が開始/停止できる
- [ ] セッションIDで統一的にデータが保存される
- [ ] クリック検知の実装を変更しても、SessionManagerは変更不要
- [ ] コードがdesign_philosophy.mdに従っている

---
**Created**: 2025-11-08
