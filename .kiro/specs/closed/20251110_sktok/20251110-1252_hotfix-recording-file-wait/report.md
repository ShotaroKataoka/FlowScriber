# Report: 録画ファイル待機処理の追加

**SPEC**: 20251110-1252_hotfix-recording-file-wait  
**Status**: ✅ Completed  
**Created**: 2025-11-10  
**Closed**: 2025-11-10

---

## Summary

録画停止直後に`recording.mp4`が見つからないエラーを修正。ffmpeg停止後にファイル作成を待機する処理を追加し、確実にファイルが作成されてから次の処理に進むようにした。

---

## Objectives Achievement

### 目標
録画停止後、確実に`recording.mp4`が作成されてから処理を進めるようにする。

### 達成状況
✅ **完全達成**

- Rust側: ファイル作成待機処理を実装（100ms × 30回ポーリング）
- Rust側: デバッグログを追加（停止プロセスの各ステップ）
- フロントエンド: 処理待ちUIを実装（別SPEC: 20251110-1300_loading-ui-implementation）

---

## Implementation Details

### Phase 1: Rust側修正

**ファイル**: `poc-tauri/src-tauri/src/core/recorder.rs`

**変更内容**:
1. ファイル作成待機ループ追加
   - 最大3秒間（100ms × 30回）ポーリング
   - ファイル存在 + サイズ > 0 を確認
   - タイムアウト時はエラー返却

2. デバッグログ追加
   - ffmpeg停止プロセスの各ステップをログ出力
   - stdin送信の成否
   - プロセス終了ステータス
   - ファイル作成確認結果

3. 終了確認の改善
   - `terminated` フラグで正常終了を確認
   - 正常終了時は`kill()`をスキップ

### Phase 2: フロントエンド修正

**別SPECとして実装**: `.kiro/specs/closed/20251110_sktok/20251110-1300_loading-ui-implementation/`

**実装内容**:
- RecordingScreen: 処理待ちUI（ローディングスピナー + メッセージ）
- TimelineCanvas: Frame Listローディング表示

---

## Results

### Before
- 録画停止直後に`Video file not found`エラーが発生
- ユーザーは混乱し、再度録画が必要

### After
- 録画停止後、確実にファイルが作成されてから処理が進む
- ユーザーにローディング表示で処理中であることを通知
- エラーが発生しなくなった

---

## Lessons Learned

### 発見
- ffmpegプロセス終了とファイル書き込み完了のタイミングにはズレがある
- OSのファイルシステムバッファリングにより、ファイル作成に時間がかかる場合がある
- ポーリング方式（100ms間隔）で十分に対応可能

### 改善点
- デバッグログの追加により、問題発生時の原因特定が容易になった
- `terminated`フラグで正常終了を明示的に管理することで、不要な`kill()`を回避

### 今後の課題
- タイムアウト時のエラーメッセージをユーザーフレンドリーに改善
- ファイル作成待機の最大時間（3秒）が適切かどうか、実運用で検証

---

## Related SPECs

- **Parent SPEC**: 20251108-1404_migration-master-plan
- **Follow-up SPEC**: 20251110-1300_loading-ui-implementation（クローズ済み）

---

**Closed by**: sktok  
**Closed at**: 2025-11-10 14:33
