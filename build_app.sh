#!/bin/bash
# FlowScriber アプリビルドスクリプト

set -e

echo "🔨 Building FlowScriber.app..."

# クリーンアップ
echo "🧹 Cleaning previous build..."
rm -rf build dist

# PyInstallerをインストール
echo "📦 Installing PyInstaller..."
uv pip install pyinstaller

# アプリをビルド
echo "🏗️  Building app..."
uv run pyinstaller FlowScriber.spec

# 完了
echo "✅ Build complete!"
echo "📱 App location: dist/FlowScriber.app"
echo ""
echo "To run the app:"
echo "  open dist/FlowScriber.app"
echo ""
echo "To install:"
echo "  cp -r dist/FlowScriber.app /Applications/"
