# Tasks: クリックカウントのEvent-driven実装

## Phase 1: Backend Implementation

### Task 1.1: ClickDetectorにAppHandle追加
- [x] `ClickDetector`構造体に`app_handle: Option<AppHandle>`フィールド追加
- [x] `set_app_handle()`メソッド実装
- [x] `new()`で`app_handle: None`初期化

### Task 1.2: イベント発火実装
- [x] `start_with_time()`のcallback内でイベント発火
- [x] `app_handle.emit("click-detected", payload)`実装
- [x] payloadに`click_count`を含める

### Task 1.3: SessionManager統合
- [x] `SessionManager::new()`に`app_handle: AppHandle`パラメータ追加
- [x] `ClickDetector`に`app_handle`を設定
- [x] コマンドから`SessionManager`初期化時に`app_handle`を渡す

## Phase 2: Frontend Implementation

### Task 2.1: イベントリスナー追加
- [x] `@tauri-apps/api/event`から`listen`をimport
- [x] `useEffect`でイベントリスナー設定
- [x] `click-detected`イベントを受信
- [x] `setClickCount()`で状態更新

### Task 2.2: Cleanup実装
- [x] `unlisten`関数を保持
- [x] `useEffect`のcleanupで`unlisten()`呼び出し

### Task 2.3: Polling削除
- [x] `getStatus()`のpolling `useEffect`を削除
- [x] 関連するコードをクリーンアップ

## Phase 3: Testing

### Task 3.1: 動作確認
- [ ] 初回撮影: クリックカウントが正常に増える
- [ ] 2回目撮影: クリックが重複しない（1クリック = 1増加）
- [ ] 3回目撮影: クリックが重複しない

### Task 3.2: エラーチェック
- [ ] コンソールにエラーが出ないことを確認
- [ ] メモリリークがないことを確認

## Phase 4: Documentation

### Task 4.1: notes.md更新
- [x] 実装内容を記録
- [ ] 発見した問題と解決策を記録

### Task 4.2: report.md作成
- [ ] 実装結果をまとめる
- [ ] テスト結果を記録

---
**Created**: 2025-11-12
