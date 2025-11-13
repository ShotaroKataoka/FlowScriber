# Design: FlowScriber技術スタック移行 - マスタープラン

## Architecture Overview

### Multi-Layer SPEC Structure

```
大SPEC: マイグレーション全体計画 (20251108-1404_migration-master-plan)
│
├── Phase 1: 調査・評価 ✓ 確定
│   ├── 小SPEC-1: 技術選定調査
│   ├── 小SPEC-2: PoC実装
│   └── 小SPEC-3: 移行判断・詳細計画策定
│
├── Phase 2: 移行実装 ⚠ 骨格のみ（詳細は小SPEC-3で確定）
│   ├── 小SPEC-4: [TBD] コア機能移行
│   ├── 小SPEC-5: [TBD] データ処理移行
│   ├── 小SPEC-6: [TBD] UI移行（録画画面）
│   ├── 小SPEC-7: [TBD] UI移行（編集画面）
│   ├── 小SPEC-8: [TBD] PowerPoint生成移行
│   └── 小SPEC-9: [TBD] 統合・テスト
│
└── Phase 3: リリース準備 ⚠ 骨格のみ
    ├── 小SPEC-10: [TBD] ビルド・配布準備
    ├── 小SPEC-11: [TBD] ドキュメント整備
    └── 小SPEC-12: [TBD] 移行ガイド作成
```

## Phase 1 Design (Confirmed)

### 小SPEC-1: 技術選定調査

**目的**: 候補技術の比較評価

**調査対象**:
1. **Tauri** (Rust + Web)
2. **Flutter** (Dart)
3. **Electron** (再検討)

**評価軸**:
- 画面録画・クリック検知・マイク録音の実現可能性
- クロスプラットフォーム対応（Mac/Windows）
- UI/UXの柔軟性
- パフォーマンス
- コミュニティ・将来性

**成果物**:
- 技術比較表
- 各技術の実現可能性レポート
- 最有力候補の選定

### 小SPEC-2: PoC実装

**目的**: 最有力候補での実現可能性検証

**実装範囲**:
- 画面録画（基本機能のみ）
- クリック検知（タイムスタンプ記録）
- マイク録音（基本機能のみ）
- 簡易UI（録画開始/停止）

**評価項目**:
- 実装の容易さ
- パフォーマンス測定
- メモリ使用量
- UI/UXの質

**成果物**:
- PoC実装コード
- パフォーマンス測定結果
- 実装時の課題リスト

### 小SPEC-3: 移行判断・詳細計画策定

**目的**: 移行するかの最終判断とPhase 2計画

**判断プロセス**:
1. PoC結果の評価
2. 移行判断基準との照合
3. Go/No-Go判断

**Go（移行する）の場合**:
- Phase 2の詳細計画策定
- 小SPEC-4〜9の詳細定義
- スケジュール確定
- リスク管理計画

**No-Go（移行しない）の場合**:
- Python版の継続改善計画
- 代替案の検討

**成果物**:
- 移行判断書
- Phase 2詳細計画（移行する場合）
- リスク管理計画

## Phase 2 Design (Tentative)

### 移行戦略

**アプローチ**: 段階的移行
- コア機能から順次移行
- 各小SPECで独立した機能を完成
- Python版と並行開発（必要に応じて）

### 想定される小SPEC構成

**小SPEC-4: コア機能移行**
- 画面録画
- クリック検知
- マイク録音
- イベント記録

**小SPEC-5: データ処理移行**
- フレーム抽出
- 動画処理
- セッション管理

**小SPEC-6: UI移行（録画画面）**
- 録画開始/停止UI
- 経過時間表示
- 状態インジケーター

**小SPEC-7: UI移行（編集画面）**
- 動画プレビュー
- サムネイル一覧（ページング）
- 画像選択・調整

**小SPEC-8: PowerPoint生成移行**
- PowerPoint生成ロジック
- エクスポート機能

**小SPEC-9: 統合・テスト**
- 全機能の統合
- E2Eテスト
- パフォーマンステスト

**注**: 詳細は技術選定結果に基づいて調整

## Phase 3 Design (Tentative)

### リリース準備

**小SPEC-10: ビルド・配布準備**
- ビルドシステム構築
- インストーラー作成
- コード署名（Mac/Windows）

**小SPEC-11: ドキュメント整備**
- ユーザーガイド
- 開発者ドキュメント
- README更新

**小SPEC-12: 移行ガイド作成**
- Python版からの移行手順
- データ移行ツール（必要に応じて）

## Decision Points

### Phase 1 → Phase 2
- **判断**: 移行する/しない
- **基準**: requirements.mdの移行判断基準
- **タイミング**: 小SPEC-3完了時

### Phase 2 → Phase 3
- **判断**: リリース準備に進む
- **基準**: 全機能の動作確認完了
- **タイミング**: 小SPEC-9完了時

## Risk Management

### Phase 1 Risks
- **技術選定の失敗**: 複数候補を調査して回避
- **PoC実装の難航**: 範囲を最小限に限定

### Phase 2 Risks (Tentative)
- **予期しない技術的課題**: 段階的移行で早期発見
- **Python版との機能差異**: 詳細な機能比較表を作成

### Phase 3 Risks (Tentative)
- **配布の複雑さ**: 各プラットフォームの標準手法を採用

## Rollback Strategy

### Phase 1での中止
- Python版を継続
- 調査結果を将来の参考に

### Phase 2での中止
- Python版に戻る
- 移行途中の成果物は保存（将来の参考）

---

## Progress Updates

### 2025-11-10: 世界トップクラスのプロジェクト管理UI完成

**SPEC**: 20251110-1735_project-management-world-class

Phase 2の一環として、世界トップクラスのプロジェクト管理UIを実装完了。

**実装内容**:
- 2画面分離設計（First Launch / Project Dashboard）
- 横スクロールカルーセル（Netflix/Spotify/Arcパターン）
- Microinteractions（滑らかで心地よい）
- Action-first Design（録画ボタンが最優先）

**技術的成果**:
- Tauri v2 + React + TypeScript
- 世界レベルのUI/UX実現
- エラーハンドリング完備
- パフォーマンス最適化

**次のステップ**:
- Phase 2の他の小SPEC実装継続
- 既存機能の移行

---
**Created**: 2025-11-08  
**Updated**: 2025-11-10  
**Status**: Active (Phase 2)
