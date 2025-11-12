# Tasks: クリックカウントのEvent-driven実装（グローバルフック方式）

## Phase 1: Backend Implementation

### Task 1.1: ClickDetectorをグローバルフック対応に変更
- [x] `is_recording`フラグを追加
- [x] `hook_started`フラグを追加
- [x] `start_global_hook()`メソッドを実装
- [x] `start_recording()`メソッドを実装
- [x] `stop_recording()`メソッドを実装

### Task 1.2: SessionManager統合
- [x] `SessionManager::new()`で`start_global_hook()`を呼ぶ
- [x] `start_with_settings()`で`start_recording()`を呼ぶ
- [x] `stop()`で`stop_recording()`を呼ぶ

## Phase 2: Frontend Implementation

### Task 2.1: グローバルイベントリスナー実装
- [x] `App.tsx`に`clickCount`状態を追加
- [x] `useEffect`でグローバルイベントリスナー登録
- [x] `click-detected`イベントを受信
- [x] クリーンアップ処理を実装

### Task 2.2: RecordingScreen更新
- [x] `clickCount`をpropsで受け取る
- [x] ローカルのイベントリスナーを削除

### Task 2.3: 録画開始時のリセット
- [x] `handleRecordingStarted()`で`setClickCount(0)`

## Phase 3: Testing

### Task 3.1: 動作確認
- [x] 初回撮影: クリックカウントが正常に増える
- [x] 2回目撮影: クリックが重複しない（1クリック = 1増加）
- [x] 3回目撮影: クリックが重複しない
- [x] クリックカウントが0から始まる

### Task 3.2: エラーチェック
- [x] コンパイルエラーの修正
- [x] 動作確認

## Phase 4: Documentation

### Task 4.1: notes.md更新
- [x] 実装内容を記録
- [x] 試行錯誤の経緯を記録

### Task 4.2: report.md作成
- [x] 実装結果をまとめる
- [x] 設計判断を記録

---
**Created**: 2025-11-12
**Completed**: 2025-11-12 10:57
