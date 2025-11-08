# Report: 技術選定調査

**Parent SPEC**: 20251108-1404_migration-master-plan  
**Created**: 2025-11-08  
**Closed**: 2025-11-08  
**Status**: 完了

## 目的

FlowScriberの技術スタック移行のため、候補技術（Tauri、Flutter、Electron）の実現可能性を調査し、最有力候補を選定する。

## 調査結果

### Tauri ⭐⭐⭐⭐⭐
- **画面録画**: ✅ Cap（14.5k stars）で実証済み
- **クリック検知**: ✅ rdevでMac/Windows対応
- **マイク録音**: ✅ 公式プラグイン
- **総合評価**: 全ての必須機能が実現可能、実績あり

### Flutter ⭐⭐
- **画面録画**: ⚠️ パッケージが未成熟（0.0.1）
- **クリック検知**: ❌ Macで実現不可能（致命的）
- **マイク録音**: ✅ パッケージあり
- **総合評価**: 要件を満たさない

### Electron ⭐⭐⭐
- **画面録画**: ✅ 公式API
- **クリック検知**: ⚠️ ネイティブモジュール問題が継続
- **マイク録音**: ✅ Web API
- **総合評価**: 以前の移行理由が未解決

## 最有力候補: Tauri

### 選定理由
1. 全ての必須機能が確実に実現可能
2. 実績あり（Cap等の大規模プロジェクト）
3. 軽量・高速（Rustベース）
4. モダンなUI（Web技術）
5. CustomTkinterの制限を完全に回避

### 実装方針

**アーキテクチャ**:
- Frontend: React/SolidJS + TypeScript
- Backend: Rust + Tauri 2.0
- 通信: Command/Event/Channel

**技術スタック**:
- 画面録画: Capの`scap-*` crates参考
- クリック検知: `rdev`
- マイク録音: `tauri-plugin-mic-recorder`
- 動画処理: `ffmpeg-next` or `opencv`
- PowerPoint生成: Python sidecar（`python-pptx`）

**懸念点と対策**:
- PowerPoint生成: Rustライブラリ未成熟 → Python sidecar使用
- 動画処理: FFmpeg依存 → Capの実装参考
- クロスプラットフォーム: 条件付きコンパイル

## 次のステップ

小SPEC-2でTauriのPoC実装を推奨。
- 画面録画の基本機能
- クリック検知（rdev）
- マイク録音（公式プラグイン）
- 簡易UI

## 成果物

1. 技術調査レポート（Tauri/Flutter/Electron）
2. 技術比較表
3. 最有力候補選定書（本レポート）
4. Tauri実装方針の詳細

---
**Completed**: 2025-11-08
