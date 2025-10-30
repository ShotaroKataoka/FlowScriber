#!/bin/bash

# FlowScriber起動スクリプト

# スクリプトのディレクトリに移動
cd "$(dirname "$0")"

# uvがインストールされているか確認
if ! command -v uv &> /dev/null; then
    echo "Error: uv is not installed."
    echo "Please install uv: curl -LsSf https://astral.sh/uv/install.sh | sh"
    exit 1
fi

# Python 3.12が使用されているか確認
PYTHON_VERSION=$(uv run python --version 2>&1 | grep -oE '[0-9]+\.[0-9]+')
if [[ "$PYTHON_VERSION" != "3.12" ]]; then
    echo "Warning: Python 3.12 is recommended. Current version: $PYTHON_VERSION"
fi

# アプリケーション起動
echo "Starting FlowScriber..."
uv run python src/main.py
