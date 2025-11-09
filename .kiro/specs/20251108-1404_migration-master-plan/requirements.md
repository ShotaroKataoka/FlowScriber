# Requirements: FlowScriber技術スタック移行 - マスタープラン

**SPEC Type**: 大SPEC（マスタープラン）  
**Related SPECs**: 小SPEC群（Phase 1-3）

## Background & Context

### User Problems
- **CustomTkinterの制限**: 大量画像表示で制限に達する（130枚前後）
- **UIの古臭さ**: モダンなネイティブアプリと比べて見劣りする
- **将来の拡張性**: AI機能、クラウド同期などの高度な機能追加時の柔軟性

### Current State
- Python 3.11 + CustomTkinter
- Mac専用（macOS 12.0+）
- 基本機能は動作（画面録画、クリック検知、マイク録音、PowerPoint生成）
- ページング実装でメモリ問題は暫定解決

### Migration Trigger
- CustomTkinterの技術的制限を経験
- より良い技術選択肢の検討が必要
- Windows対応の可能性も視野に

## Objectives

### Primary Goals
1. **技術的制限の解決**
   - 大量画像表示の制限解消
   - メモリ管理の改善
   - パフォーマンス向上

2. **UI/UX向上**
   - モダンなネイティブ体験
   - 直感的で美しいインターフェース

3. **クロスプラットフォーム対応**
   - Mac + Windows対応（希望）
   - 単一コードベースで保守

4. **長期保守性**
   - 将来性のある技術スタック
   - 拡張性の確保

### Success Criteria
- 現在の全機能が新技術スタックで実現可能
- パフォーマンス・メモリ制限が解決
- UI/UXがPython版より明確に優れている
- 移行判断が明確なデータに基づいて行われる

## Scope

### In Scope
- 技術選定調査（Phase 1）
- PoC実装と評価（Phase 1）
- 移行判断と詳細計画策定（Phase 1）
- 移行実装（Phase 2、移行する場合のみ）
- リリース準備（Phase 3、移行する場合のみ）

### Out of Scope
- Python版の完全廃止（並行保守の可能性あり）
- 新機能の追加（移行完了後に検討）

## Progress Status

### Phase 1: 技術選定とPoC ✅ COMPLETE
**Status**: 完了（2025-11-10）
**Duration**: 2日

**完了した小SPEC**:
- ✅ SPEC-01: 技術選定調査（Tauri選定）
- ✅ SPEC-02: Tauri PoC実装
- ✅ SPEC-03: 画面録画実装
- ✅ SPEC-04: クリック検知実装
- ✅ SPEC-05: マイク録音実装
- ✅ SPEC-06: 動画処理実装
- ✅ SPEC-07: PowerPoint生成実装
- ✅ SPEC-08: Timeline Canvas実装
- ✅ SPEC-09: Session管理実装
- ✅ SPEC-10: Export機能実装
- ✅ SPEC-11: UI/UX改善（ダークモード、アニメーション）
- ✅ SPEC-12: パフォーマンス最適化
- ✅ SPEC-13: バグ修正
- ✅ SPEC-14: Frame編集機能統合
- ✅ SPEC-15: Frame Card世界レベルデザイン

**成果**:
- Tauri + React + TypeScriptで全機能実装完了
- 世界レベルのUI/UX実現
- メモリ制限解消（1000枚以上のフレーム表示可能）
- Frame編集機能（Timestamp Adjustment、Deletion、Manual Addition）
- edits.json永続化

**移行判断**: ✅ **移行決定**
- 技術的実現可能性: 100%
- UI/UX: Python版を大幅に上回る
- パフォーマンス: メモリ制限解消
- 保守性: 優れた技術スタック

### Phase 2: 本格移行 🚧 IN PROGRESS
**Status**: 進行中

**残タスク**:
- [ ] R5: Export統合（edits.json適用）
- [ ] R6: セッション再読み込み
- [ ] Windows対応テスト
- [ ] エラーハンドリング強化
- [ ] ログ機能実装

### Phase 3: リリース準備 ⏳ PENDING
**Status**: 未着手

**予定タスク**:
- [ ] ドキュメント作成
- [ ] インストーラー作成
- [ ] ベータテスト
- [ ] リリース

---

## Detailed Requirements

### 必須機能（技術的実現可能性）
1. **画面録画**
   - Mac/Windows両方で動作
   - システムネイティブAPI使用
   - 高品質・高パフォーマンス

2. **クリック検知**
   - Mac/Windows両方で動作
   - タイムスタンプ付きイベント記録
   - 確実な動作

3. **マイク録音**
   - Mac/Windows両方で動作
   - 音声ファイル保存

4. **動画処理**
   - フレーム抽出
   - 動画プレビュー

5. **PowerPoint生成**
   - 既存機能の維持

### UI/UX要件
- モダンなネイティブルック&フィール
- ダークモード対応
- 直感的な操作性
- 大量画像（1000枚以上）の快適な表示

### 非機能要件
- メモリ使用量の最適化
- 起動速度の向上
- ファイルサイズの最小化（配布用）

## Migration Decision Criteria

### 移行する条件（全て満たす必要あり）
1. **技術的実現可能性**: 必須機能が全て実現可能
2. **パフォーマンス**: Python版以上
3. **UI/UX**: Python版より明確に優れている
4. **保守性**: 長期的に保守可能

### 移行しない条件（いずれか該当）
1. 必須機能が実現不可能
2. パフォーマンスがPython版未満
3. 実装の複雑さが著しく高い
4. 技術の将来性に懸念

## Phase Structure

### Phase 1: 調査・評価（確定）
**目的**: 技術選定と移行判断

**小SPEC**:
- 小SPEC-1: 技術選定調査
- 小SPEC-2: PoC実装（最有力候補）
- 小SPEC-3: 移行判断・詳細計画策定

**成果物**:
- 技術比較レポート
- PoC実装
- 移行判断書
- Phase 2詳細計画（移行する場合）

### Phase 2: 移行実装（骨格のみ、詳細は小SPEC-3で確定）
**目的**: 新技術スタックでの実装

**想定される小SPEC**:
- 小SPEC-4: [TBD] コア機能移行（録画・検知・録音）
- 小SPEC-5: [TBD] データ処理移行（フレーム抽出・動画処理）
- 小SPEC-6: [TBD] UI移行（録画画面）
- 小SPEC-7: [TBD] UI移行（編集画面）
- 小SPEC-8: [TBD] PowerPoint生成移行
- 小SPEC-9: [TBD] 統合・テスト

**注**: 詳細は技術選定結果に基づいて小SPEC-3で確定

### Phase 3: リリース準備（骨格のみ）
**目的**: 配布とドキュメント整備

**想定される小SPEC**:
- 小SPEC-10: [TBD] ビルド・配布準備
- 小SPEC-11: [TBD] ドキュメント整備
- 小SPEC-12: [TBD] 移行ガイド作成

## Constraints

### Technical Constraints
- Mac/Windows対応（希望）
- 既存のセッションデータ互換性（可能な限り）

### Resource Constraints
- AI開発のため、開発速度・スキルは考慮不要
- 実装期間は柔軟

### Risk Factors
- 技術選定の失敗リスク
- 移行中のPython版保守負担
- 予期しない技術的課題

## Timeline (Tentative)

### Phase 1: 1-2週間
- 技術調査: 3-5日
- PoC実装: 5-7日
- 移行判断: 2-3日

### Phase 2: 1-3ヶ月（移行する場合）
- 技術選定結果に依存

### Phase 3: 1-2週間（移行する場合）

**注**: 詳細スケジュールは小SPEC-3で確定

---
**Created**: 2025-11-08  
**Status**: Active (Phase 1)
