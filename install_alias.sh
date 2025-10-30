#!/bin/bash
# FlowScriber エイリアス登録スクリプト

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ALIAS_NAME="flowscriber"
ALIAS_COMMAND="cd $SCRIPT_DIR && ./run.sh"

echo "🔧 FlowScriber エイリアスをインストールします..."
echo ""

# シェルを検出
SHELL_NAME=$(basename "$SHELL")
echo "検出されたシェル: $SHELL_NAME"

# シェル設定ファイルを決定
case "$SHELL_NAME" in
    bash)
        RC_FILE="$HOME/.bashrc"
        PROFILE_FILE="$HOME/.bash_profile"
        ;;
    zsh)
        RC_FILE="$HOME/.zshrc"
        PROFILE_FILE=""
        ;;
    fish)
        RC_FILE="$HOME/.config/fish/config.fish"
        PROFILE_FILE=""
        ;;
    *)
        echo "❌ サポートされていないシェル: $SHELL_NAME"
        echo "手動で以下のエイリアスを追加してください:"
        echo "  alias $ALIAS_NAME='$ALIAS_COMMAND'"
        exit 1
        ;;
esac

# エイリアスが既に存在するかチェック
if [ -f "$RC_FILE" ] && grep -q "alias $ALIAS_NAME=" "$RC_FILE"; then
    echo "⚠️  エイリアス '$ALIAS_NAME' は既に登録されています"
    echo ""
    read -p "上書きしますか？ (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "キャンセルしました"
        exit 0
    fi
    # 既存のエイリアスを削除
    sed -i.bak "/alias $ALIAS_NAME=/d" "$RC_FILE"
fi

# エイリアスを追加
echo "" >> "$RC_FILE"
echo "# FlowScriber" >> "$RC_FILE"
echo "alias $ALIAS_NAME='$ALIAS_COMMAND'" >> "$RC_FILE"

echo "✅ エイリアスを登録しました: $RC_FILE"
echo ""
echo "使い方:"
echo "  1. 新しいターミナルを開く、または以下を実行:"
echo "     source $RC_FILE"
echo ""
echo "  2. どこからでも起動:"
echo "     $ALIAS_NAME"
echo ""
