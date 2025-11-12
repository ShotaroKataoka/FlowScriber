# Notes: クリックカウントのEvent-driven実装

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-12 09:12] SPEC作成

クリックカウントのpolling問題を解決するため、Event-driven実装のSPECを作成した。

**課題**:
- 初回撮影: 正常
- 2回目撮影: クリックが2倍増える
- 3回目撮影: 3倍増える

**原因推測**:
- pollingのクリーンアップが不完全
- 複数のpollingが同時に動作

**解決策**:
- Event-driven実装
- Tauriイベントリスナーを使用
- Rustバックエンドからクリックイベントを発火

**次のステップ**:
- Rustバックエンドの調査
- 既存のクリック検知実装の確認
- Tauriイベントシステムの実装

### [2025-11-12 09:30] バグ継続 - デバッグ中

**問題**:
- 反応性は向上した（Event-drivenの効果）
- しかし、2回目の録画で2ずつ増える問題は継続

**原因分析**:
- フロントエンドのイベントリスナーは正しくクリーンアップされている
- 問題はRust側にある
- `ClickDetector`は`SessionManager`で再利用される（同じインスタンス）
- `start_with_time()`が呼ばれるたびに新しいスレッドが起動
- `stop()`は`is_detecting`を`false`にするだけで、スレッドの終了を待たない
- 前のスレッドが完全に停止する前に新しいスレッドが起動すると、2つのスレッドが同時に動作

**試した解決策**:
1. `start_with_time()`で前のスレッドが停止するまで待つ（最大1秒）
2. `stop()`でスレッドの終了を待つ（150ms sleep）

**実装**:
- `start_with_time()`の最初で`is_detecting`が`false`になるまで待つループ追加
- `stop()`の最後に150ms sleepを追加してスレッドの完全な停止を保証

**次のステップ**:
- 再テスト
- 問題が継続する場合は、より根本的な解決策（スレッドハンドル保持）を検討



Rustバックエンドの実装を完了した。

**実装内容**:
1. `ClickDetector`に`AppHandle`を追加
   - `app_handle: Option<AppHandle>`フィールド
   - `set_app_handle()`メソッド

2. クリック検知時にイベント発火
   - `start_with_time()`のcallback内で`emit()`
   - イベント名: `"click-detected"`
   - ペイロード: `{ "click_count": number }`

3. `SessionManager`の統合
   - `new()`に`app_handle: AppHandle`パラメータ追加
   - `ClickDetector`に`app_handle`を設定

4. `lib.rs`の更新
   - `app.handle().clone()`で`AppHandle`取得
   - `SessionManager::new()`に渡す

**Frontend実装**:
1. pollingを削除
   - `getStatus()`のpolling `useEffect`を削除

2. イベントリスナー追加
   - `@tauri-apps/api/event`から`listen`をimport
   - `useEffect`で`click-detected`イベントを受信
   - `setClickCount()`で状態更新
   - cleanupで`unlisten()`

**ビルド結果**:
- TypeScriptエラー（未使用変数）を修正
- 開発モードで起動成功

**次のステップ**:
- 手動テスト
- 動作確認

---
**Created**: 2025-11-12
