# Requirements: Full Integration (Backend + Frontend)

**Related SPECs**: 
- 20251108-1404_migration-master-plan (小SPEC-9, 10)
- 20251109-0009_powerpoint-generation (PoC - Closed)

## Background & Context

### Current Status
**バックエンド（Rust/Tauri）**:
- ✅ SessionManager（録画・クリック検知統合）
- ✅ ScreenRecorder（ffmpeg）
- ✅ ClickDetector（rdev）
- ✅ VideoProcessor（フレーム抽出）
- ❌ PowerPointGenerator（未実装）

**フロントエンド（React/TypeScript）**:
- ✅ UI完成（世界トップクラスデザイン）
- ✅ TimelineCanvas（モックデータ）
- ❌ バックエンド連携（すべてモック）

### User Problems
現在、UIとバックエンドが完全に分離しており、実際の機能が動作しない。

## Objectives

FlowScriberの全機能を統合し、E2Eで動作する状態にする。

## Scope

### In Scope

**Phase 1: バックエンド完成**
1. PowerPointGenerator実装
2. Exportコマンド実装
3. テンプレート配置

**Phase 2: Hooks作成**
1. useSession（録画制御）
2. useFrames（フレーム取得）
3. useExport（Export機能）

**Phase 3: UI統合**
1. EmptyState更新（録画開始）
2. TimelineCanvas更新（フレーム表示・Export）
3. App.tsx更新（状態管理）

**Phase 4: E2Eテスト**
1. 録画→停止→フレーム表示
2. Export→PowerPoint生成
3. PowerPoint確認

### Out of Scope
- 複数プロジェクト管理（Phase 2で実装）
- 音声録音統合（Phase 2で実装）
- 高度な編集機能（Phase 2で実装）

## Detailed Requirements

### R1: PowerPointGenerator実装

**背景**: PoCで実装方法を確立済み

**要件**:
1. PoCコードをクリーンアップ
2. `poc-tauri/src-tauri/src/core/pptx_generator.rs`に実装
3. エラーハンドリング強化
4. テンプレートパス解決

**入力**:
- フレーム画像パスのリスト
- 出力先パス

**出力**:
- 生成されたPPTXファイル

### R2: Exportコマンド実装

**背景**: フロントエンドからPowerPoint生成を呼び出す

**要件**:
```rust
#[tauri::command]
pub async fn export_to_powerpoint(
    session_id: String,
    output_path: String,
) -> Result<String, String>
```

**処理フロー**:
1. セッションIDからフレーム情報取得
2. サムネイル画像パス取得
3. PowerPointGenerator呼び出し
4. 成功/失敗を返す

### R3: Hooks実装

**背景**: UIとバックエンドを接続

**要件**:
1. **useSession**: 録画開始・停止
2. **useFrames**: フレーム取得・表示
3. **useExport**: PowerPoint生成

### R4: UI統合

**背景**: モックデータを実データに置き換え

**要件**:
1. **EmptyState**: 実際の録画開始
2. **TimelineCanvas**: 実際のフレーム表示・Export
3. **App.tsx**: セッション状態管理

## Success Criteria

- [ ] 録画開始→停止が動作
- [ ] フレームがUIに表示される
- [ ] Exportボタンでファイル保存ダイアログ
- [ ] PowerPointファイルが生成される
- [ ] PowerPointで正常に開ける
- [ ] 各スライドに画像が表示される

## Technical Constraints

### 既知の問題
- **rdevのクラッシュ**: 停止時にクラッシュするが、データは保存される
- **対策**: エラーハンドリングで対応

### パフォーマンス
- フレーム処理: 大量のフレームで遅延の可能性
- 対策: ローディング表示、進行状況フィードバック

---
**Created**: 2025-11-09
