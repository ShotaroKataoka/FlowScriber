# FlowScriber トラブルシューティング

よくある問題と解決方法をまとめています。

## 目次

- [ビルド時の問題](#ビルド時の問題)
- [実行時の問題](#実行時の問題)
- [録画の問題](#録画の問題)
- [エクスポートの問題](#エクスポートの問題)
- [パフォーマンスの問題](#パフォーマンスの問題)

---

## ビルド時の問題

### `cargo build` が失敗する

**症状**: Rustのビルドエラー

**原因と解決方法**:

1. **Rustツールチェーンが古い**
   ```bash
   rustup update
   ```

2. **Xcode Command Line Toolsが未インストール**
   ```bash
   xcode-select --install
   sudo xcodebuild -license accept
   ```

3. **依存関係のキャッシュ問題**
   ```bash
   cd src-tauri
   cargo clean
   cargo build
   ```

### `npm install` が失敗する

**症状**: Node.jsパッケージのインストールエラー

**解決方法**:

```bash
# node_modulesをクリーン
rm -rf node_modules package-lock.json

# 再インストール
npm install
```

### `npm run tauri build` が途中で止まる

**症状**: ビルドが5分以上進まない

**解決方法**:

```bash
# ビルドキャッシュをクリア
rm -rf src-tauri/target
rm -rf dist

# 再ビルド
npm run tauri build
```

---

## 実行時の問題

### アプリが起動しない

**症状**: アプリをダブルクリックしても起動しない

**解決方法**:

1. **Gatekeeperの問題**（署名されていないバイナリの場合）
   ```bash
   xattr -cr /Applications/FlowScriber.app
   ```

2. **権限の問題**
   - システム設定 → プライバシーとセキュリティ → 画面収録
   - FlowScriberにチェックが入っているか確認

3. **ログを確認**
   ```bash
   # ターミナルから起動してエラーログを確認
   open /Applications/FlowScriber.app
   
   # または直接実行
   /Applications/FlowScriber.app/Contents/MacOS/FlowScriber
   ```

### 「画面収録の権限がありません」エラー

**症状**: 録画開始時に権限エラー

**解決方法**:

1. システム設定 → プライバシーとセキュリティ → 画面収録
2. FlowScriberをリストに追加（+ボタン）
3. チェックを入れる
4. アプリを再起動

### アプリがクラッシュする

**症状**: 操作中に突然終了する

**解決方法**:

1. **クラッシュログを確認**
   ```bash
   # macOSのクラッシュレポートを確認
   open ~/Library/Logs/DiagnosticReports/
   ```

2. **開発モードで実行してログを確認**
   ```bash
   cd FlowScriber
   RUST_LOG=debug npm run tauri dev
   ```

3. **セッションデータの破損**
   ```bash
   # セッションディレクトリをクリーン
   rm -rf ~/Movies/FlowScriber/*
   ```

---

## 録画の問題

### 録画が開始されない

**症状**: 「Start Recording」ボタンを押しても録画が始まらない

**解決方法**:

1. **画面収録権限を確認**（上記参照）

2. **ディスク容量を確認**
   ```bash
   df -h ~/Movies
   ```
   空き容量が1GB以上あることを確認

3. **既存の録画プロセスを終了**
   ```bash
   # 録画プロセスが残っている場合
   killall FlowScriber
   ```

### 録画した動画が再生されない

**症状**: 録画後、動画プレビューが表示されない

**解決方法**:

1. **動画ファイルの存在確認**
   ```bash
   ls -lh ~/Movies/FlowScriber/*/recording.mp4
   ```

2. **動画ファイルのサイズ確認**
   - 0バイトの場合、録画に失敗しています
   - 録画を再試行してください

3. **コーデックの問題**
   - QuickTime Playerで動画を開いて確認
   ```bash
   open ~/Movies/FlowScriber/[session-id]/recording.mp4
   ```

### クリックが記録されない

**症状**: クリックしてもフレームが生成されない

**解決方法**:

1. **clicks.jsonを確認**
   ```bash
   cat ~/Movies/FlowScriber/[session-id]/flowscriber/clicks.json
   ```

2. **アクセシビリティ権限を確認**
   - システム設定 → プライバシーとセキュリティ → アクセシビリティ
   - FlowScriberにチェックが入っているか確認

---

## エクスポートの問題

### PowerPoint生成が失敗する

**症状**: 「Export to PowerPoint」ボタンを押してもファイルが生成されない

**解決方法**:

1. **保存先の書き込み権限を確認**
   ```bash
   # デスクトップへの書き込みテスト
   touch ~/Desktop/test.txt
   rm ~/Desktop/test.txt
   ```

2. **サムネイル画像の存在確認**
   ```bash
   ls ~/Movies/FlowScriber/[session-id]/flowscriber/thumbnails/
   ```

3. **ログを確認**
   ```bash
   RUST_LOG=debug npm run tauri dev
   # エクスポートを実行してログを確認
   ```

### 生成されたPowerPointが開けない

**症状**: .pptxファイルが破損している

**解決方法**:

1. **ファイルサイズを確認**
   ```bash
   ls -lh ~/Desktop/*.pptx
   ```
   0バイトの場合、生成に失敗しています

2. **フレーム数を減らす**
   - フレームが多すぎる場合、生成に失敗することがあります
   - 不要なフレームを削除して再試行

---

## パフォーマンスの問題

### 動画再生がカクつく

**症状**: タイムラインの動画がスムーズに再生されない

**解決方法**:

1. **動画ファイルサイズを確認**
   - 大きすぎる場合、再生が重くなります
   - 録画設定で品質を下げることを検討

2. **他のアプリを終了**
   - メモリ不足の可能性があります

3. **ハードウェアアクセラレーションを確認**
   - macOS 12.3以降を使用していることを確認

### ビルドが遅い

**症状**: `npm run tauri build` に10分以上かかる

**解決方法**:

1. **リリースビルドは時間がかかります**
   - 初回ビルド: 5-10分
   - 2回目以降: 2-5分（キャッシュ利用）

2. **開発時はdevモードを使用**
   ```bash
   npm run tauri dev  # ビルドが速い
   ```

3. **並列ビルドを有効化**
   ```bash
   # Cargo.tomlに追加（既に設定済みの場合もあり）
   [profile.release]
   codegen-units = 16
   ```

---

## その他の問題

### 設定がリセットされる

**症状**: アプリを再起動すると設定が消える

**解決方法**:

1. **設定ファイルの場所を確認**
   ```bash
   ls ~/Library/Application\ Support/com.flowscriber.app/
   ```

2. **書き込み権限を確認**
   ```bash
   ls -la ~/Library/Application\ Support/
   ```

### セッションが見つからない

**症状**: 過去の録画セッションが表示されない

**解決方法**:

1. **セッションディレクトリを確認**
   ```bash
   ls ~/Movies/FlowScriber/
   ```

2. **ディレクトリ構造を確認**
   - 各セッションは `session-id/` ディレクトリに保存されます
   - `recording.mp4` が存在することを確認

---

## それでも解決しない場合

1. **Issueを作成**
   - GitHubリポジトリでIssueを開く
   - エラーメッセージ、ログ、再現手順を含める

2. **ログを収集**
   ```bash
   # デバッグログを有効化して実行
   RUST_LOG=debug npm run tauri dev 2>&1 | tee debug.log
   ```

3. **環境情報を提供**
   ```bash
   # システム情報
   sw_vers
   
   # ツールバージョン
   node --version
   npm --version
   rustc --version
   cargo --version
   ```

---

## 参考リンク

- [環境構築ガイド](setup.md)
- [開発ガイド](../CONTRIBUTING.md)
- [Tauri公式ドキュメント](https://tauri.app/)
- [GitHub Issues](https://github.com/ShotaroKataoka/FlowScriber/issues)
