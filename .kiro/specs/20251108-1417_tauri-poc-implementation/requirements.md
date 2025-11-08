# Requirements: Tauri PoC実装

**Parent SPEC**: 20251108-1404_migration-master-plan  
**Phase**: Phase 1 - 調査・評価  
**SPEC Type**: 小SPEC-2

## Background & Context

### User Problems
小SPEC-1でTauriを最有力候補として選定。実現可能性を最終確認するため、PoCを実装する。

### Related Issues
- 大SPEC: 20251108-1404_migration-master-plan
- 小SPEC-1: 20251108-1406_tech-selection-research（完了）

## Objectives

Tauriで必須機能（画面録画、クリック検知、マイク録音）の基本実装を行い、実現可能性とパフォーマンスを検証する。

## Scope

### In Scope
- Tauri 2.0プロジェクトのセットアップ
- 画面録画の基本機能実装
- クリック検知（rdev）の実装
- マイク録音（公式プラグイン）の実装
- 簡易UI（録画開始/停止）
- パフォーマンス測定

### Out of Scope
- 動画プレビュー
- フレーム抽出
- PowerPoint生成
- 完全なUI/UX
- プロジェクト管理

## Detailed Requirements

### FR1: プロジェクトセットアップ
- Tauri 2.0プロジェクト作成
- Rust環境構築
- Frontend環境構築（React or SolidJS）
- 依存関係インストール

### FR2: 画面録画
**必須機能**:
- 画面録画開始/停止
- 動画ファイル保存（MP4）
- Mac/Windows対応

**実装方針**:
- Capの`scap-*` cratesを参考
- または独自実装（Mac: ScreenCaptureKit、Windows: DXGI）

**検証項目**:
- 録画品質
- CPU/メモリ使用量
- ファイルサイズ

### FR3: クリック検知
**必須機能**:
- グローバルマウスクリックの検知
- タイムスタンプ記録
- Mac/Windows対応

**実装方針**:
- `rdev` crate使用

**検証項目**:
- 検知精度
- タイムスタンプの正確性
- CPU使用量

### FR4: マイク録音
**必須機能**:
- マイク録音開始/停止
- 音声ファイル保存
- Mac/Windows対応

**実装方針**:
- `tauri-plugin-mic-recorder`使用

**検証項目**:
- 録音品質
- 録画との同期

### FR5: 簡易UI
**必須機能**:
- 録画開始ボタン
- 録画停止ボタン
- 録画状態表示
- 経過時間表示

**実装方針**:
- React or SolidJS
- TailwindCSS

### FR6: パフォーマンス測定
**測定項目**:
- CPU使用率（録画中）
- メモリ使用量（録画中）
- バイナリサイズ
- 起動速度

## Success Criteria

- 画面録画が正常に動作（Mac/Windows）
- クリック検知が正常に動作（Mac/Windows）
- マイク録音が正常に動作（Mac/Windows）
- パフォーマンスがPython版以上
- 実装の複雑さが許容範囲内

## Deliverables

1. **PoCソースコード**
2. **パフォーマンス測定結果**
3. **実装時の課題リスト**
4. **実現可能性評価レポート**

---
**Created**: 2025-11-08  
**Parent**: 20251108-1404_migration-master-plan
