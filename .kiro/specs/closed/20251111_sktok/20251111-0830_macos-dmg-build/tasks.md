# Tasks: macOS DMG配布準備

**SPEC**: 20251111-0830_macos-dmg-build

---

## Phase 1: ビルド設定確認 ⏳

**想定時間**: 10分

### 1.1 設定確認
- [ ] `tauri.conf.json`確認
  - [ ] productName
  - [ ] version
  - [ ] identifier
  - [ ] bundle設定
- [ ] アイコンファイル確認
- [ ] 必要に応じて修正

---

## Phase 2: DMGビルド ⏳

**想定時間**: 20分（初回ビルド）

### 2.1 ビルド実行
- [ ] `npm run tauri build`実行
- [ ] ビルドログ確認
- [ ] エラーなく完了

### 2.2 成果物確認
- [ ] DMGファイル存在確認
- [ ] ファイルサイズ記録
- [ ] ファイルパス記録

---

## Phase 3: インストール・動作確認 ⏳

**想定時間**: 30分

### 3.1 インストール
- [ ] DMGマウント
- [ ] Applicationsフォルダにコピー
- [ ] DMGアンマウント
- [ ] アプリ起動

### 3.2 基本機能確認
- [ ] EmptyState表示
- [ ] 録画開始・停止
- [ ] TimelineCanvas表示
- [ ] フレーム一覧表示
- [ ] 動画プレビュー再生

### 3.3 編集機能確認
- [ ] フレーム手動追加
- [ ] タイムスタンプ調整
- [ ] フレーム削除
- [ ] edits.json永続化

### 3.4 Export機能確認
- [ ] Export to PPT
- [ ] PowerPointファイル生成
- [ ] PowerPointで開ける

### 3.5 Command Palette確認
- [ ] Cmd+K で開く
- [ ] コマンド実行
- [ ] Recent Commands

---

## Completion Checklist ✅

- [ ] Phase 1完了
- [ ] Phase 2完了
- [ ] Phase 3完了
- [ ] notes.md記録
- [ ] report.md作成
- [ ] SPECクローズ

---

**想定総時間**: 1時間  
**Created**: 2025-11-11
