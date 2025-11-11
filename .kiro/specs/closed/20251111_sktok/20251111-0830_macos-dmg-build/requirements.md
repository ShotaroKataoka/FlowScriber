# Requirements: macOS DMG配布準備

**Related SPECs**: 20251108-1404_migration-master-plan

## Background & Context

### User Problems

大まかな機能が完成したため、配布可能な形式でビルドし、実際に配布できるかを確認したい。

### Related Issues

- 現在は開発モード（`npm run tauri dev`）でのみ動作確認
- 配布可能なバイナリが未作成
- インストール方法が未確認

## Objectives

1. macOS向けDMGファイルを生成
2. DMGからのインストール手順を確認
3. インストール後の動作確認
4. 配布方法を確立

## Scope

### In Scope

**Phase 1: ビルド設定確認**
- `tauri.conf.json`の確認
- アプリ名、バージョン、識別子の確認
- アイコン設定の確認

**Phase 2: DMGビルド**
- `npm run tauri build`実行
- DMGファイル生成確認
- ビルド成果物の確認

**Phase 3: インストール・動作確認**
- DMGからのインストール
- アプリ起動確認
- 基本機能動作確認（録画→編集→Export）

### Out of Scope

- コード署名（開発者署名）
- 公証（Notarization）
- Windows版ビルド
- 自動更新機能
- App Store配布

## Detailed Requirements

### Phase 1: ビルド設定確認

**現状確認**:
- アプリ名: "FlowScriber"
- バージョン: 0.1.0
- Bundle ID: com.flowscriber.app（推定）

**要件**:
- `tauri.conf.json`の設定を確認
- 必要に応じて修正
- アイコンファイルの存在確認

### Phase 2: DMGビルド

**要件**:
1. `npm run tauri build`実行
2. ビルドエラーがないことを確認
3. DMGファイルが生成されることを確認
4. ファイルサイズ・場所を記録

**成果物**:
- `src-tauri/target/release/bundle/dmg/FlowScriber_0.1.0_aarch64.dmg`（Apple Silicon）
- または `FlowScriber_0.1.0_x64.dmg`（Intel）

### Phase 3: インストール・動作確認

**インストール手順**:
1. DMGファイルをダブルクリック
2. FlowScriberアイコンをApplicationsフォルダにドラッグ&ドロップ
3. Applicationsフォルダから起動

**動作確認**:
1. ✅ アプリが起動する
2. ✅ 録画開始・停止が動作する
3. ✅ フレーム表示が動作する
4. ✅ フレーム編集（追加・調整・削除）が動作する
5. ✅ Export to PPTが動作する
6. ✅ Command Paletteが動作する

**既知の制約**:
- 開発者署名なし警告が表示される可能性
  - 対処: システム環境設定 → セキュリティとプライバシー → "このまま開く"
- 初回起動時に権限要求（画面録画、マイク）

---
**Created**: 2025-11-11
