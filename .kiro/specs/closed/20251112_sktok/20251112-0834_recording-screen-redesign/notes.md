# Notes: 録画画面の大胆なデザイン改善

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-12 08:34] SPEC作成完了

Q-SPEC Frameworkに従って、推論ベースインタビューを実施し、録画画面の大胆なデザイン改善のSPECを作成した。

**インタビューの流れ**:
1. **Scope**: 現在の録画画面の評価（70/100点、驚き30点）
2. **Pathfinding**: 改善対象の特定（RecordingScreen、トランジション）
3. **Elicit**: デザイン方向性の具体化（フローティング vs メインウィンドウ）
4. **Constrain**: 制約の明確化（映り込みOK、高級感重視、チープ回避）

**重要な発見**:
- RecordingPrepは使用されていない（不要コード）
- スクショのみを手順書に使うため、動画への映り込みは問題ない
- デザインテーマは「Minimalism」ではなく「Modern Gradient Mesh」
- 高級感 = 控えめ + 洗練 + 滑らか + 60fps

**最終決定**:
- メインウィンドウをそのまま使用（実装がシンプル）
- 巨大タイマー + クリック祝福 + カウントダウン
- 紙吹雪などのチープな演出は避ける
- 60fps維持、控えめな動き（1-15%スケール）

**SPEC内容**:
- requirements.md: 7つの要件（R1-R7）
- design.md: コンポーネント設計、アニメーション仕様
- tasks.md: 11フェーズ、50+タスク

次は実装フェーズ。Phase 1（準備・削除）から開始する。

### [2025-11-12 08:51] Ambient UI実装完了

前回の失敗を踏まえ、**Ambient UI + 階層的な形**のアプローチで実装した。

**実装内容**:
- Phase 1: Card.tsx 修正（透明度、ぼかし、角丸、glow）
- Phase 2: Button.tsx 修正（グラデーション、pill形状、glow）
- Phase 3: RecordingScreen.tsx 修正（階層的な角丸）
- Phase 4: RecordingPrep.tsx 削除

**主要な変更**:
1. **Card**: `bg-white/5` → `bg-white/3`、`blur(24px)` → `blur(32px)`、`rounded-lg` → `rounded-3xl`
2. **Button**: 単色 → グラデーション（`#ff9900` → `#ff3b30`）、`rounded-lg` → `rounded-full`
3. **クリック数エリア**: `rounded-lg` → `rounded-2xl`、内側glow追加
4. **Shine effect**: 削除（古い、安っぽい）

**デザインの特徴**:
- **Ambient UI**: 背景と一体化（透明度、Orbsが透ける）
- **階層的な形**: カード（1.5rem）→ インナー（1rem）→ ボタン（pill）
- **テーマの統一**: ボタンの色が背景のOrbsの色と調和
- **高級感**: 控えめなglow、微妙な変化

**前回との違い**:
- 巨大な変更なし（タイマーサイズ、レイアウトは維持）
- 派手なアニメーションなし（カウントダウン、弾けなし）
- 既存デザインを尊重（カード、まとまり）
- 微妙な改善に集中

### [2025-11-12 08:54] 右上コーナーステータス修正

ユーザー評価: **及第点**

**問題点**:
- 右上に「REC」と「session_XXXXXXXX」が表示されている
- 録画中はsession名が決まっていないため、表示が不適切

**修正内容**:
- session ID表示を削除
- 「REC」のみ表示

**評価**:
- Ambient UI + 階層的な形 → 及第点
- 背景と一体化、テーマの統一 → 成功
- 前回の失敗（派手すぎる）を回避 → 成功

次は他の画面（EmptyState、TimelineCanvas）にも同じデザイン言語を適用するか検討。




### [2025-11-12 09:10] 課題: クリックカウントのpolling問題

**バグ発見**:
- 初回撮影: 正常
- 2回目撮影: クリックが2倍増える（1クリックで2増える）
- 3回目撮影: 3倍増える

**原因推測**:
- pollingのクリーンアップが不完全
- 複数のpollingが同時に動作している可能性
- `useEffect`の依存配列の問題

**現在の実装**:
- 500msごとに`getStatus()`をpolling
- 非効率、遅延がある

**最適な解決策**:
- **Event-driven**: Tauriのイベントリスナーを使う
- Rustバックエンドからクリックイベントを発火
- フロントエンドでリアルタイムに受信

**メリット**:
- リアルタイム（遅延なし）
- 効率的（不要なpollingなし）
- クリーンアップが確実
- バグの根本解決

**TODO**:
- 別SPECで対応（Event-driven実装）
- Rustバックエンドの調査
- Tauriイベントシステムの実装
