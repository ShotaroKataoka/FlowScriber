# Design: macOS DMG配布準備

**SPEC**: 20251111-0830_macos-dmg-build

## Architecture

### Build Process

```
Source Code
  ↓
npm run tauri build
  ↓
Rust Compilation (Release mode)
  ↓
Frontend Build (Vite production build)
  ↓
Bundle Creation
  ↓
DMG Generation
  ↓
src-tauri/target/release/bundle/dmg/FlowScriber_0.1.0_aarch64.dmg
```

---

## Phase 1: ビルド設定確認

### tauri.conf.json確認項目

**基本情報**:
```json
{
  "productName": "FlowScriber",
  "version": "0.1.0",
  "identifier": "com.flowscriber.app"
}
```

**Bundle設定**:
```json
{
  "bundle": {
    "active": true,
    "targets": ["dmg"],
    "icon": [
      "icons/32x32.png",
      "icons/128x128.png",
      "icons/128x128@2x.png",
      "icons/icon.icns"
    ]
  }
}
```

**macOS固有設定**:
```json
{
  "macOS": {
    "minimumSystemVersion": "10.13"
  }
}
```

---

## Phase 2: DMGビルド

### ビルドコマンド

```bash
cd poc-tauri
npm run tauri build
```

### ビルドプロセス

1. **Frontend Build**:
   - Vite production build
   - 最適化（minify、tree-shaking）
   - 静的ファイル生成

2. **Rust Compilation**:
   - Release mode（最適化レベル3）
   - 依存クレートのコンパイル
   - バイナリ生成

3. **Bundle Creation**:
   - アプリバンドル作成（.app）
   - リソースファイルのコピー
   - Info.plist生成

4. **DMG Generation**:
   - DMGイメージ作成
   - 背景画像設定（デフォルト）
   - ウィンドウレイアウト設定

### 成果物

**場所**:
- `src-tauri/target/release/bundle/dmg/`

**ファイル名**:
- Apple Silicon: `FlowScriber_0.1.0_aarch64.dmg`
- Intel: `FlowScriber_0.1.0_x64.dmg`

**サイズ**: 約50-100MB（推定）

---

## Phase 3: インストール・動作確認

### インストール手順

1. **DMGマウント**:
   - DMGファイルをダブルクリック
   - ボリュームがマウントされる

2. **アプリコピー**:
   - FlowScriberアイコンをApplicationsフォルダにドラッグ&ドロップ
   - コピー完了を待つ

3. **DMGアンマウント**:
   - ボリュームをイジェクト

4. **アプリ起動**:
   - Applicationsフォルダから起動
   - 初回起動時に警告が表示される可能性

### 開発者署名なし警告の対処

**警告メッセージ**:
```
"FlowScriber"は、開発元が未確認のため開けません。
```

**対処方法**:
1. システム環境設定 → セキュリティとプライバシー
2. "一般"タブ
3. "このまま開く"ボタンをクリック
4. 確認ダイアログで"開く"をクリック

### 権限要求

**初回起動時**:
1. 画面録画権限の要求
2. マイク録音権限の要求

**対処**:
- システム環境設定 → セキュリティとプライバシー → プライバシー
- 画面収録、マイクにFlowScriberを追加

### 動作確認項目

**基本機能**:
- [ ] アプリ起動
- [ ] EmptyState表示
- [ ] 録画開始
- [ ] 録画停止
- [ ] TimelineCanvas表示
- [ ] フレーム一覧表示
- [ ] 動画プレビュー再生

**編集機能**:
- [ ] フレーム手動追加（Command Palette）
- [ ] タイムスタンプ調整（±0.1s → Apply）
- [ ] フレーム削除
- [ ] edits.json永続化（アプリ再起動後も復元）

**Export機能**:
- [ ] Export to PPT
- [ ] PowerPointファイル生成
- [ ] PowerPointで開ける

**Command Palette**:
- [ ] Cmd+K で開く
- [ ] コマンド実行
- [ ] Recent Commands

---

## Error Handling

### ビルドエラー

**想定エラー**:
1. Rust依存関係エラー
2. Frontend依存関係エラー
3. リソースファイル不足

**対処**:
- `cargo clean`
- `npm clean-install`
- 依存関係の再インストール

### 起動エラー

**想定エラー**:
1. 権限不足（画面録画、マイク）
2. ffmpeg未インストール
3. リソースファイル不足

**対処**:
- 権限を手動で付与
- ffmpegをインストール（Homebrew）
- ログ確認（Console.app）

---

## Testing Strategy

### Manual Testing

**Phase 2**:
1. ビルドコマンド実行
2. エラーなく完了することを確認
3. DMGファイルの存在確認
4. ファイルサイズ確認

**Phase 3**:
1. DMGからインストール
2. アプリ起動
3. 全機能動作確認
4. エラーログ確認

---
**Created**: 2025-11-11
