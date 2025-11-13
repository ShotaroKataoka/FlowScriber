# FlowScriber 環境構築ガイド

このガイドでは、FlowScriberをビルドするために必要な開発環境のセットアップ手順を説明します。

## 対象OS

- **macOS 12.3以降**（ScreenCaptureKit APIを使用するため）
- **推奨**: macOS 13 (Ventura) 以降
- **注意**: macOS 10.15 (Catalina) 以前は2026年9月以降、Homebrewがサポート終了予定

## 必要なツール

1. Homebrew 5.0+
2. Xcode Command Line Tools
3. Rust (最新安定版)
4. Node.js 24+ (LTS)

---

## 1. Homebrewのインストール

Homebrewは、macOS用のパッケージマネージャーです。

**最新バージョン**: 5.0.0 (2025年11月リリース)

### インストール確認

```bash
brew --version
```

バージョンが表示されればインストール済みです。次のステップへ進んでください。

### インストール手順

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

インストール後、指示に従ってPATHを設定してください：

**Apple Silicon Mac (M1/M2/M3等)**:
```bash
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zshrc
source ~/.zshrc
```

**Intel Mac**:
```bash
echo 'eval "$(/usr/local/bin/brew shellenv)"' >> ~/.zshrc
source ~/.zshrc
```

### 動作確認

```bash
brew --version
# Homebrew 5.x.x と表示されればOK
```

---

## 2. Xcode Command Line Toolsのインストール

macOSネイティブ機能（AVFoundation、ScreenCaptureKit等）のビルドに必要です。

### インストール確認

```bash
xcode-select -p
```

パスが表示されればインストール済みです。次のステップへ進んでください。

### インストール手順

```bash
xcode-select --install
```

ダイアログが表示されるので、「インストール」をクリックしてください。

### ライセンス同意

```bash
sudo xcodebuild -license accept
```

### 動作確認

```bash
xcode-select -p
# /Library/Developer/CommandLineTools と表示されればOK

clang --version
# Apple clang version ... と表示されればOK
```

---

## 3. Rustのインストール

Tauriバックエンドのビルドに必要です。

### インストール確認

```bash
rustc --version
```

バージョンが表示されればインストール済みです。次のステップへ進んでください。

### インストール手順

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

インストール中に表示されるオプションは、デフォルト（1）を選択してください。

### 環境変数の設定

インストール後、以下のコマンドを実行するか、ターミナルを再起動してください：

```bash
source $HOME/.cargo/env
```

### 動作確認

```bash
rustc --version
# rustc 1.x.x と表示されればOK

cargo --version
# cargo 1.x.x と表示されればOK
```

---

## 4. Node.jsのインストール

フロントエンド（React + TypeScript）のビルドに必要です。

**推奨バージョン**: v24 (LTS: Krypton)

### インストール確認

```bash
node --version
```

`v24.x.x` 以上が表示されればインストール済みです。次のステップへ進んでください。

### インストール手順

```bash
brew install node
```

### 動作確認

```bash
node --version
# v24.x.x 以上と表示されればOK

npm --version
# 11.x.x 以上と表示されればOK
```

---

## 5. 環境構築の完了確認

すべてのツールが正しくインストールされているか確認します。

```bash
# Homebrew
brew --version

# Xcode Command Line Tools
xcode-select -p
clang --version

# Rust
rustc --version
cargo --version

# Node.js
node --version
npm --version
```

すべてのコマンドでバージョンが表示されれば、環境構築は完了です！

---

## 次のステップ

環境構築が完了したら、[README.md](../README.md)の「インストール」→「ソースコードからビルド」セクションに従って、FlowScriberをビルドしてください。

---

## トラブルシューティング

### Homebrewのコマンドが見つからない

**症状**: `brew: command not found`

**解決方法**:

```bash
# Intel Mac
echo 'eval "$(/usr/local/bin/brew shellenv)"' >> ~/.zshrc

# Apple Silicon Mac
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zshrc

# 設定を反映
source ~/.zshrc
```

### Rustのコマンドが見つからない

**症状**: `cargo: command not found`

**解決方法**:

```bash
source $HOME/.cargo/env

# または、ターミナルを再起動
```

### Xcode Command Line Toolsのインストールに失敗する

**症状**: `xcode-select --install` が失敗する

**解決方法**:

1. App StoreからXcodeをインストール
2. Xcodeを起動して初期設定を完了
3. 以下のコマンドを実行:
   ```bash
   sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
   sudo xcodebuild -license accept
   ```

### Node.jsのバージョンが古い

**症状**: `node --version` が v24未満

**解決方法**:

```bash
# 既存のNode.jsをアンインストール
brew uninstall node

# 最新版をインストール
brew install node

# 確認
node --version
```

### macOSバージョンが古い

**症状**: macOS 12.3未満でビルドに失敗する

**解決方法**:

FlowScriberはScreenCaptureKit APIを使用するため、macOS 12.3以降が必須です。
- システム設定 → 一般 → ソフトウェアアップデート でmacOSを更新してください
- macOS 10.15 (Catalina) 以前の場合、2026年9月以降はHomebrewもサポート終了となります

---

## 参考リンク

- [Homebrew公式サイト](https://brew.sh/)
- [Rust公式サイト](https://www.rust-lang.org/)
- [Node.js公式サイト](https://nodejs.org/)
- [Tauri公式ドキュメント](https://tauri.app/)
