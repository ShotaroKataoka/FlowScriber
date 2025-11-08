# Notes: Tauri PoC実装

**Parent SPEC**: 20251108-1404_migration-master-plan

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-08 14:17] 小SPEC-2作成

Tauri PoCの実装SPECを作成。

**実装範囲**:
- 画面録画（基本機能）
- クリック検知（rdev）
- マイク録音（公式プラグイン）
- 簡易UI

**検証項目**:
- 実現可能性
- パフォーマンス
- 実装の複雑さ

**次のステップ**:
環境セットアップから開始

---
**Created**: 2025-11-08


### [2025-11-08 14:47] Phase 1完了: 環境セットアップ

**完了した作業**:
- ✅ Rust環境確認（rustc 1.88.0）
- ✅ Tauri CLI インストール（v2.9.3）
- ✅ Tauri 2.0プロジェクト作成（poc-tauri/）
- ✅ React + TypeScript + Viteセットアップ
- ✅ @tauri-apps/cli, @tauri-apps/apiインストール
- ✅ tauri.conf.json設定
- ✅ 簡易UI実装（録画開始/停止ボタン、状態表示）
- ✅ Node.js 22.21.1インストール（mise）

**作成したファイル**:
- `poc-tauri/src-tauri/tauri.conf.json`: Tauri設定
- `poc-tauri/src/App.tsx`: 簡易UI
- `poc-tauri/src/App.css`: スタイル
- `poc-tauri/.tool-versions`: Node.js 22.21.1指定

**次のステップ**:
1. シェル再起動してNode.js 22.21.1を有効化
2. `cd /Users/sktok/work/hobby/flowscriber/poc-tauri`
3. `node --version` で22.21.1確認
4. `npm run tauri:dev` でアプリ起動確認
5. Phase 2: 画面録画実装に進む

**Phase 2の実装予定**:
- Rust側: 画面録画Command実装
- Capの`scap-*` cratesを参考
- または独自実装（Mac: ScreenCaptureKit）
