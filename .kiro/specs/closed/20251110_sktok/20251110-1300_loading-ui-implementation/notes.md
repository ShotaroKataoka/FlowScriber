# Notes: 処理待ちUI実装

## Log

### [2025-11-10 13:00] SPEC作成

ユーザーから2つの処理待ちUIが必要との要望:
1. 録画終了後の待ちUI（RecordingScreen）
2. Edit画面のFrame List内での処理待ちUI（TimelineCanvas）

**確認事項**:
- 手動フレーム追加時のローディングは不要（処理時間が短い）
- Frame Listエリア内にローディング表示

**関連SPEC**:
- `20251110-1252_hotfix-recording-file-wait`: 録画ファイル待機処理の実装（Rust側完了、UI未実装）
- このSPECでUI部分を実装

**実装方針**:
- シンプルなスピナー + メッセージ
- 既存のデザインシステムに統一
- 最小限の実装（YAGNI原則）

**次のステップ**:
実装開始


### [2025-11-10 13:03] Phase 1 & 2 実装完了

**Phase 1: RecordingScreen修正**:
- ✅ `isStopping` stateを追加
- ✅ `handleStop`を修正（エラー時に`isStopping`を`false`に戻す）
- ✅ ローディングUI実装（スピナー + メッセージ）

**Phase 2: TimelineCanvas修正**:
- ✅ `isLoading`を`useFrames`から取得（既に実装済み）
- ✅ Frame Listエリアにローディング表示を追加
- ✅ 3つの状態を分岐:
  - ローディング中: スピナー + 「フレームを読み込んでいます...」
  - フレーム0件: 「フレームがありません」
  - フレームあり: 通常のリスト表示

**実装のポイント**:
- シンプルなインラインスピナー（共通コンポーネント化は不要と判断）
- 既存のデザインシステムに統一（glass-card、primary色）
- 最小限の実装（YAGNI原則）

**次のステップ**:
動作確認


### [2025-11-10 13:03] Phase 1 & 2 実装完了

**Phase 1: RecordingScreen修正**:
- ✅ `isStopping` stateを追加
- ✅ `handleStop`を修正（エラー時に`isStopping`を`false`に戻す）
- ✅ ローディングUI実装（スピナー + メッセージ）

**Phase 2: TimelineCanvas修正**:
- ✅ `isLoading`を`useFrames`から取得（既に実装済み）
- ✅ Frame Listエリアにローディング表示を追加
- ✅ 3つの状態を分岐:
  - ローディング中: スピナー + 「フレームを読み込んでいます...」
  - フレーム0件: 「フレームがありません」
  - フレームあり: 通常のリスト表示

**実装のポイント**:
- シンプルなインラインスピナー（共通コンポーネント化は不要と判断）
- 既存のデザインシステムに統一（glass-card、primary色）
- 最小限の実装（YAGNI原則）

**次のステップ**:
動作確認


### [2025-11-10 13:09] 世界を獲るレベルへの再実装

ユーザーから「世界を獲るレベルのUIクオリティに達しているか？」との指摘。
過去SPEC（`20251108-1902_ui-redesign-world-class`、`20251108-2257_microinteractions-enhancement`）を参考に再実装。

**RecordingScreen - 停止時の演出**:
- ❌ 削除: 単純なスピナー
- ✅ 追加: 円形プログレスリング（SVG）
  - 背景リング（白/10%）
  - アニメーションリング（accent色、回転）
  - 中央に脈動する点（pulse-glow）
- ✅ 段階的メッセージ
  - 「録画を保存しています」（メイン）
  - 「ファイルを処理中...」（サブ、200ms遅延）
- ✅ animate-scale-in で全体が拡大表示

**TimelineCanvas - スケルトンローディング**:
- ❌ 削除: 中央の単純なスピナー
- ✅ 追加: スケルトンカード（3枚）
  - フレームカードの形状を模倣
  - shimmerアニメーション（左から右へ光が流れる）
  - stagger animation（100msずつ遅延）
- ✅ 円形プログレス + メッセージ
  - 「フレームを生成中」
  - 「しばらくお待ちください...」
  - 300ms遅延で表示

**技術的実装**:
- SVG円形プログレス: `strokeDasharray`と`strokeDashoffset`で75%の円弧
- shimmerアニメーション: `translateX(-100%)`→`translateX(100%)`
- stagger: `style={{ animationDelay: '${index * 100}ms' }}`
- tailwind.config.jsに`shimmer`キーフレーム追加

**デザイン原則**:
- Delightful Efficiency（効率性と喜びの両立）
- GPU加速（transform、opacity使用）
- 既存のデザインシステムに統一（accent色、ease-out-expo）

**次のステップ**:
動作確認


### [2025-11-10 13:19] 動画パス即座設定 + スピナー修正

**問題**: Frame List処理完了まで動画プレイヤーが表示されない

**修正**:
- `useFrames`で`sessionId`から動画パスを即座に構築
- `process_session_frames`を待たずに`setVideoPath`
- これにより動画プレイヤーが即座に表示され、フレーム処理と並行して動画確認可能

**スピナー修正**:
- 意図不明な円形プログレス（SVG）を削除
- シンプルなスピナーに変更（RecordingScreenと統一）
- メッセージ: 「フレームを生成中」「動画は再生できます」

**既知の問題**:
ユーザーから「いまだにローディングUIはおかしい」との指摘。
具体的な問題点を確認する必要がある。


### [2025-11-10 13:21] スピナー回転問題の修正

**問題**: スピナーが回転しているのではなく、スピナー全体が大きく円運動している

**原因**: `animate-spin`がスピナーのコンテナに直接適用されていた

**修正**:
- TimelineCanvas: スピナーを`relative`コンテナで囲み、`animate-spin`を内側の`absolute`要素のみに適用
- RecordingScreen: SVG円形プログレスを削除し、シンプルなスピナーに統一

**結果**: 両画面でスピナーが正しく回転するようになった

---
**Created**: 2025-11-10
