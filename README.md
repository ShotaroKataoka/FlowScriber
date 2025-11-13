# FlowScriber

画面録画から自動でPowerPointを生成するデスクトップアプリケーション

## 特徴

- 🎬 **簡単な画面録画**: ワンクリックで画面録画を開始
- 📸 **自動フレーム抽出**: クリック位置を自動検出してフレームを生成
- ✏️ **直感的な編集**: タイムスタンプ調整、フレーム追加・削除
- 🎨 **クリックマーカー**: クリック位置を視覚的に表示（カスタマイズ可能）
- 📊 **PowerPoint出力**: 編集したフレームをPowerPointスライドとして出力

## インストール

### macOS

#### ソースコードからビルド（推奨）

macOSのセキュリティ制約により、署名されていないバイナリの実行には制限があります。
以下の手順でローカルビルドすることで、署名問題を回避できます。

**前提条件**

以下のツールがインストールされている必要があります：

- **Homebrew**: [https://brew.sh/](https://brew.sh/)
- **Xcode Command Line Tools**: `xcode-select --install`
- **Rust**: [https://rustup.rs/](https://rustup.rs/)
- **Node.js 20+**: `brew install node`

**ビルド手順**

```bash
# 1. リポジトリをクローン
git clone https://github.com/ShotaroKataoka/FlowScriber.git
cd FlowScriber

# 2. 依存関係をインストール
npm install

# 3. ビルド（5-10分程度かかります）
npm run tauri build

# 4. アプリケーションを起動
open src-tauri/target/release/bundle/macos/FlowScriber.app
```

**初回起動時の設定**

1. アプリケーションを起動
2. 「画面収録」権限のリクエストが表示されます
3. 「システム設定」→「プライバシーとセキュリティ」→「画面収録」でFlowScriberを許可
4. アプリを再起動

**トラブルシューティング**

- **ビルドエラーが発生する場合**:
  ```bash
  # Rustツールチェーンを最新化
  rustup update
  
  # node_modulesをクリーンインストール
  rm -rf node_modules package-lock.json
  npm install
  ```

- **権限エラーが発生する場合**:
  ```bash
  # Xcodeライセンスに同意
  sudo xcodebuild -license accept
  ```

- **アプリが起動しない場合**:
  - システム設定 → プライバシーとセキュリティで「画面収録」権限を確認
  - ターミナルから直接起動してエラーログを確認: `./src-tauri/target/release/FlowScriber`

#### バイナリ配布（非推奨）

署名されていないため、Gatekeeperの警告が表示されます。
ソースコードからのビルドを推奨します。

1. [Releases](https://github.com/ShotaroKataoka/FlowScriber/releases)から最新の`.dmg`ファイルをダウンロード
2. `.dmg`ファイルを開き、FlowScriberをApplicationsフォルダにドラッグ
3. 以下のコマンドで検疫属性を削除:
   ```bash
   xattr -cr /Applications/FlowScriber.app
   ```
4. アプリケーションを起動
5. 初回起動時に画面収録権限を許可

## 使い方

### 1. 録画開始

1. アプリを起動
2. 「Start Recording」ボタンをクリック
3. 3秒のカウントダウン後、録画が開始されます

### 2. 録画中

- 画面上でクリックした位置が自動的に記録されます
- 録画時間とクリック数が表示されます
- 「Stop Recording」で録画を終了

### 3. 編集

録画終了後、Timeline Canvasが表示されます：

- **動画プレビュー**: 録画した動画を再生・確認
- **フレームリスト**: 自動生成されたフレーム一覧
- **タイムスタンプ調整**: ±0.1秒ボタンでフレームのタイミングを微調整
- **フレーム追加**: 「+」ボタンで現在の時刻にフレームを追加
- **フレーム削除**: 「×」ボタンで不要なフレームを削除
- **クリックマーカー設定**: マーカーの形状・色・サイズをカスタマイズ

### 4. エクスポート

1. 「Export to PowerPoint」ボタンをクリック
2. 保存先を選択
3. PowerPointファイルが生成されます

## キーボードショートカット

- `Space`: 再生/一時停止
- `C`: 現在の時刻にフレームを追加
- `↑`: 前のフレームへ移動
- `↓`: 次のフレームへ移動
- `←`: 0.1秒戻る
- `→`: 0.1秒進む
- `Delete/Backspace`: 最も近いフレームを削除

## 開発

### 必要な環境

- **Node.js 20+**: JavaScript/TypeScriptランタイム
- **Rust**: Tauriバックエンド用
- **Xcode Command Line Tools**: macOSネイティブ機能（AVFoundation等）のビルドに必要
- **macOS 12.3+**: ScreenCaptureKit APIを使用

### 技術スタック

- **フロントエンド**: React + TypeScript + Vite
- **バックエンド**: Rust + Tauri
- **録画**: Swift + AVFoundation + ScreenCaptureKit
- **動画処理**: ffmpeg
- **PowerPoint生成**: PptxGenJS

### セットアップ

```bash
# リポジトリをクローン
git clone https://github.com/ShotaroKataoka/FlowScriber.git
cd FlowScriber

# 依存関係のインストール
npm install

# 開発サーバー起動（ホットリロード有効）
npm run tauri dev
```

### ビルド

```bash
# リリースビルド
npm run tauri build

# ビルド成果物の場所
# - アプリケーション: src-tauri/target/release/bundle/macos/FlowScriber.app
# - DMG: src-tauri/target/release/bundle/dmg/FlowScriber_*.dmg
```

### プロジェクト構造

```
flowscriber/
├── src/                    # Reactフロントエンド
│   ├── components/         # UIコンポーネント
│   ├── hooks/              # カスタムフック
│   └── types/              # TypeScript型定義
├── src-tauri/              # Tauriバックエンド
│   ├── src/                # Rustコード
│   │   ├── core/           # ビジネスロジック
│   │   ├── commands/       # Tauriコマンド
│   │   └── models/         # データモデル
│   └── swift/              # Swift録画実装
└── .kiro/                  # SPEC管理ディレクトリ
```

### デバッグ

```bash
# Rustログを有効化
RUST_LOG=debug npm run tauri dev

# フロントエンドのDevToolsを開く
# アプリ起動後、右クリック → "Inspect Element"
```

### テスト

```bash
# Rustユニットテスト
cd src-tauri
cargo test

# フロントエンドテスト（未実装）
npm test
```

## 免責事項

本ソフトウェアは「現状のまま」提供されます。作者は、本ソフトウェアの使用によって生じたいかなる損害についても、一切の責任を負いません。

- 本ソフトウェアの使用は、ユーザー自身の責任において行ってください
- データの損失、システムの不具合、その他いかなる問題が発生しても、作者は責任を負いません
- 本ソフトウェアは無保証で提供されます

## ライセンス

MIT
