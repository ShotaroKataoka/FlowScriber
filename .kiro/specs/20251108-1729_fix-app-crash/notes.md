# Notes: アプリクラッシュ問題の修正

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-08 17:29] SPEC作成

**背景**:
- アプリが予期せず終了する問題が発生
- 特に「Process Frames」ボタンをクリックした後にクラッシュ
- macOSのクラッシュダイアログが表示される

**目的**:
- クラッシュの原因を特定
- 安定した動作を実現

### [2025-11-08 17:30] クラッシュ原因特定

**クラッシュレポート確認**:
- ファイル: `~/Library/Logs/DiagnosticReports/app-2025-11-08-172600.ips`
- Faulting Thread: 27

**スタックトレース**:
```
Thread 27 (faultingThread):
rdev::macos::listen::raw_callback
rdev::macos::keyboard::Keyboard::string_from_code
TSMGetInputSourceProperty
islGetInputSourceListWithAdditions
_dispatch_assert_queue_fail  ← クラッシュ
```

**原因**:
- `rdev`がキーボードイベントを処理する際に問題が発生
- `rdev::macos::keyboard::Keyboard::string_from_code`が`TSMGetInputSourceProperty`を呼び出し
- `TSMGetInputSourceProperty`はメインスレッドから呼び出す必要があるが、rdevは別スレッドから呼び出している
- macOSのディスパッチキューのアサーション違反: `_dispatch_assert_queue_fail`
- エラー: `EXC_BREAKPOINT (SIGTRAP)`

**技術的詳細**:
- rdevは`rdev::listen()`でイベントループを開始
- イベントループは別スレッドで実行される
- キーボードイベント（ButtonPress）が発生すると、`string_from_code`を呼び出してキーコードを文字列に変換しようとする
- この変換処理がmacOSのText Services Manager (TSM) APIを使用
- TSM APIはメインスレッドからのみ呼び出し可能
- 別スレッドから呼び出すとディスパッチキューのアサーションに違反してクラッシュ

**rdevの既知のバグ**:
- これはrdevの既知の問題
- クリック検知だけでなく、キーボードイベントも監視しているため、キーボード入力があるとクラッシュ
- Issue: https://github.com/Narsil/rdev/issues (要確認)

**影響範囲**:
- クリック検知自体は問題ない
- キーボードイベントが発生した時にクラッシュ
- 「Process Frames」ボタンをクリックした後にキーボード入力があるとクラッシュ

**次のステップ**:
1. **回避策の検討**:
   - キーボードイベントを無視する
   - rdevのフォークを使用
   - 別のライブラリに移行
   
2. **短期的な解決策**:
   - キーボードイベントをフィルタリング
   - クリックイベントのみを処理
   
3. **長期的な解決策**:
   - macOS APIを直接使用
   - または、rdevの代替ライブラリを探す

---
**Created**: 2025-11-08
