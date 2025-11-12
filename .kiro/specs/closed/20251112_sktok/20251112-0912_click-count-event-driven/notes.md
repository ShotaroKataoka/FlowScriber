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

### [2025-11-12 10:15] フロントエンドのリスナー累積を発見

**Rustログ分析**:
- 1クリックにつき「Click detected in callback」が1回のみ
- Rust側は正常に動作

**フロントエンドログ分析**:
- 1回目：「Listener registered」x2（2回登録）
- 2回目：「Listener registered」x2（さらに2回、合計4回？）
- 1回目のクリック：「Received click event」x2
- 2回目のクリック：「Received click event」x3

**真の原因**:
- フロントエンドのイベントリスナーが累積
- `setupListener()`が非同期なため、`unlisten`が設定される前にクリーンアップが実行される
- 結果：`unlisten()`が呼ばれても、リスナーが残る

**解決策**:
- `mounted`フラグを追加
- リスナー登録後に`mounted`をチェック
- アンマウント済みなら即座に`unlisten()`を呼ぶ
- これで非同期のレースコンディションを回避



**ログ分析**:
1回目：
- 新しいインスタンス作成 ✓
- フック登録 ✓
- クリック正常 ✓
- **「Unhooking mouse」「Thread exiting」が出力されていない**

2回目：
- 新しいインスタンス作成 ✓
- フック登録 ✓
- **1回目のスレッドがまだ動いている**

**真の原因**:
- `stop()`は`is_detecting = false`にするだけ
- スレッドは100msごとにチェックして終了する
- しかし、`stop()`はスレッドの終了を**待たない**
- 2回目の録画が素早く始まると、1回目のスレッドがまだ動いている
- 結果：2つのマウスフックが同時に動作

**解決策**:
- `stop()`でスレッドの終了を待つ（200ms sleep）
- これで確実に前のスレッドが終了してから次の録画が始まる



**冷静な分析**:
- 問題：初回正常、2回目2ずつ、3回目3ずつ増える
- これは**イベントリスナー累積**の典型的パターン

**根本原因**:
- `SessionManager`が同じ`ClickDetector`インスタンスを再利用
- `start_with_time()`が呼ばれるたびに新しいスレッドが起動
- 各スレッドが`mouse.hook(callback)`で新しいマウスフックを登録
- `unhook_all()`はスレッド終了時にしか呼ばれない
- 前のスレッドが完全に終了する前に新しいスレッドが起動
- 結果：複数のマウスフックが同時に動作し、同じクリックに複数回反応

**解決策**:
- 毎回新しい`ClickDetector`インスタンスを作成
- `SessionManager`に`app_handle`を保持
- `click_detector`を`Option<ClickDetector>`に変更
- `start_with_settings()`で新しい`ClickDetector`を作成
- `stop()`で`take()`して古いインスタンスを破棄

**実装**:
1. `SessionManager`構造体を変更
   - `click_detector: Option<ClickDetector>`
   - `app_handle: AppHandle`追加

2. `start_with_settings()`
   - 新しい`ClickDetector`を作成
   - `set_app_handle()`で設定
   - `start_with_time()`を呼び出し

3. `stop()`
   - `take()`で`ClickDetector`を取り出し
   - `stop()`を呼び出し
   - インスタンスは自動的に破棄される

4. 不要なコードを削除
   - `start_with_time()`の待機ロジック
   - `stop()`のsleep

**期待される結果**:
- 毎回新しいマウスフックが登録される
- 古いフックは自動的にクリーンアップされる
- 2回目以降も1クリック = 1増加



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

### [2025-11-12 10:57] SPEC完了

**最終実装**: グローバルフック方式

**成果**:
- ✅ 1回目の録画: 正常
- ✅ 2回目の録画: 正常（1クリック = 1増加）
- ✅ 3回目の録画: 正常
- ✅ クリックカウントが0から始まる

**実装内容**:
- Backend: グローバルマウスフックを1回だけ登録、録画状態で制御
- Frontend: グローバルイベントリスナーを1回だけ登録
- シンプルで確実な実装

**学び**:
- 複雑な解決策より、シンプルな解決策を選ぶ
- グローバルリソースは1回だけ登録する方が確実
- トレードオフを明確にして判断する

**関連コミット**:
- f85f7aa: ✨ feat: implement global hook approach
- cdba751: 🐛 fix: fix compilation errors
- 136af5d: 🐛 fix: reset click count on recording start
