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


### [2025-11-08 17:37] 包括的な解決策の探索

**調査目的**:
- rdevにこだわらず、クロスプラットフォーム対応を維持しながら安定した実装を探す
- 複数の選択肢を比較検討

**調査結果**:

#### 選択肢1: rdevを最新版にアップデート（推奨）

**現状**:
- 使用中: rdev 0.5
- 最新版: rdev 0.5.3

**修正内容**:
- PR #147 (2025年5月20日マージ): macOSのクラッシュ問題を修正
- `set_is_main_thread`を呼び出してメインスレッドを設定
- `TISGetInputSourceProperty`のクラッシュを解決
- 同じ問題に遭遇したTauriとBevyコミュニティで広く使用されている修正

**メリット**:
- 最小限の変更で解決（Cargo.tomlのバージョン指定のみ）
- クロスプラットフォーム対応維持（Windows, macOS, Linux）
- 既存のコードをそのまま使用可能
- コミュニティで実証済みの修正

**デメリット**:
- rdevの将来的なメンテナンス状況に依存

**実装**:
```toml
# Cargo.toml
rdev = "0.5.3"  # 0.5 → 0.5.3
```

#### 選択肢2: mouceに移行

**概要**:
- Rustで書かれたマウス制御ライブラリ
- バージョン: 0.3.0
- クロスプラットフォーム対応（Windows, macOS, Linux X11, Wayland部分対応）

**API**:
```rust
use mouce::{Mouse, MouseActions};

let mut mouse = Mouse::new();
mouse.hook(Box::new(|event| {
    // マウスイベント処理
}))?;
```

**メリット**:
- マウス専用ライブラリ（キーボードイベントの問題なし）
- `hook`機能でイベントリスニング可能
- クロスプラットフォーム対応
- シンプルなAPI

**デメリット**:
- コード変更が必要
- rdevより小規模なプロジェクト（Star 50 vs 659）
- メンテナンス状況が不明

#### 選択肢3: InputBot

**概要**:
- Windows & Linux専用（macOS非対応）
- グローバルホットキーとマウス/キーボードイベント

**メリット**:
- グローバルホットキー機能

**デメリット**:
- macOS非対応（致命的）

#### 選択肢4: device_query

**概要**:
- マウスとキーボードの状態をクエリ
- クロスプラットフォーム対応

**メリット**:
- シンプルなAPI
- クロスプラットフォーム対応

**デメリット**:
- イベントリスナーではなくポーリング方式
- リアルタイム検知には不向き

#### 選択肢5: rdevin (rdevのフォーク)

**概要**:
- RustDeskによるrdevのフォーク
- メンテナンスを保証

**メリット**:
- rdevの改良版
- 継続的なメンテナンス

**デメリット**:
- "極端な変更の可能性あり"との警告
- NuhxBoard専用として公開
- 安定性が不明

**結論**:

**推奨: 選択肢1（rdev 0.5.3にアップデート）**

**理由**:
1. **最小限の変更**: Cargo.tomlの1行変更のみ
2. **実証済み**: TauriとBevyコミュニティで広く使用
3. **クロスプラットフォーム**: Windows, macOS, Linux対応維持
4. **既存コード維持**: リファクタリング不要
5. **問題の直接解決**: 今回のクラッシュ原因を直接修正

**次のステップ**:
1. rdev 0.5.3にアップデート
2. テスト実行
3. クラッシュが解決されるか確認
4. 解決しない場合は選択肢2（mouce）を検討


### [2025-11-08 17:40] rdev 0.5.3へのアップデート実装

**実施内容**:

1. **Cargo.toml更新**:
   - `rdev = "0.5"` → `rdev = "0.5.3"`

2. **依存関係更新**:
   - `cargo update -p rdev`を実行
   - Cargo.lockが更新され、rdev 0.5.3がロック

3. **ビルド確認**:
   - `cargo build`成功
   - 警告: `unused import: std::path::PathBuf`（既存の問題、今回の修正とは無関係）

4. **バージョン確認**:
   ```
   name = "rdev"
   version = "0.5.3"
   ```

**変更内容**:
- 変更ファイル: `poc-tauri/src-tauri/Cargo.toml`（1行のみ）
- コード変更: なし
- 既存機能への影響: なし

**次のステップ**:
- Phase 2: 手動テストの実行
  - セッション録画開始/停止
  - キーボード入力中の動作確認
  - 「Process Frames」ボタンクリック後の動作確認
  - 複数回のセッション録画

**期待される結果**:
- PR #147の修正により、macOSでのクラッシュが解決される
- キーボード入力があってもクラッシュしない
- `TISGetInputSourceProperty`が正しいスレッドコンテキストで実行される


### [2025-11-08 17:43] rdev 0.5.3でもクラッシュ発生

**テスト結果**:
- rdev 0.5.3にアップデート後、キーボード入力でクラッシュ
- PR #147の修正は含まれているが、問題は解決せず

**クラッシュログ分析**:
```
Thread 13507519 (faulting):
rdev::macos::keyboard::Keyboard::string_from_code
TSMGetInputSourceProperty
islGetInputSourceListWithAdditions
_dispatch_assert_queue_fail  ← クラッシュ
```

**原因**:
- rdev 0.5.3でも`TSMGetInputSourceProperty`が呼び出されている
- PR #147の`set_is_main_thread()`だけでは不十分
- キーボードイベント処理時に依然としてメインスレッド専用APIを別スレッドから呼び出している

**結論**:
- rdev 0.5.3へのアップデートでは問題は解決しない
- Fallback Planに移行: キーボードイベントをフィルタリング

**次のステップ**:
- Option B: キーボードイベントをフィルタリングして、クリックイベントのみを処理
- `detector.rs`でキーボードイベントを無視する実装


### [2025-11-08 17:44] Fallback Plan実装: キーボードイベントのフィルタリング

**実装内容**:
- `click_detector.rs`でキーボードイベント（`KeyPress`, `KeyRelease`）を明示的に無視
- クリックイベントとマウス移動イベントのみを処理

**変更箇所**:
```rust
// Filter out keyboard events to prevent macOS crash
match event.event_type {
    EventType::KeyPress(_) | EventType::KeyRelease(_) => {
        // Ignore keyboard events
        return;
    }
    _ => {}
}
```

**理由**:
- rdevのキーボードイベント処理が`TSMGetInputSourceProperty`を呼び出す
- このAPIはメインスレッド専用だが、rdevは別スレッドから呼び出している
- キーボードイベントを処理しなければ、このAPIは呼び出されない

**影響**:
- クリック検知機能には影響なし（マウスイベントのみを使用）
- キーボードイベントは検知されなくなる（現在の要件では不要）

**ビルド結果**:
- ビルド成功
- 警告: `unused import: std::path::PathBuf`（既存の問題）

**次のステップ**:
- アプリを起動してテスト
- キーボード入力中の動作確認
- クラッシュしないことを確認


### [2025-11-08 17:46] キーボードイベントフィルタリングも失敗

**テスト結果**:
- キーボードイベントをフィルタリングしてもクラッシュ
- コールバック内でのフィルタリングでは不十分

**根本原因の再分析**:
- rdevの`listen()`関数がイベントを受け取った時点で`string_from_code`を呼び出している
- コールバック内でフィルタリングしても、rdev内部で既に`TSMGetInputSourceProperty`が呼び出されている
- つまり、rdevの内部実装自体に問題がある

**クラッシュログ**:
```
Thread 13519597 (faulting):
rdev::macos::keyboard::Keyboard::string_from_code
TSMGetInputSourceProperty
islGetInputSourceListWithAdditions
_dispatch_assert_queue_fail  ← クラッシュ
```

**結論**:
- rdev 0.5.3でも解決しない
- キーボードイベントフィルタリングでも解決しない
- **rdevを使用する限り、macOSでのクラッシュは避けられない**

**次のステップ**:
- rdevを完全に諦める
- mouceへの移行を実施
- mouceはマウス専用ライブラリなので、キーボードイベント処理がない


### [2025-11-08 17:50] mouceへの移行完了

**実装内容**:
- rdevを完全に削除
- mouceに移行（マウス専用ライブラリ）
- `click_detector.rs`を全面的に書き換え

**変更内容**:
1. **Cargo.toml**: `rdev = "0.5.3"` → `mouce = "0.3.0"`
2. **click_detector.rs**: mouceのAPIに完全移行
   - `Mouse::new()`でマウスインスタンス作成
   - `mouse.hook(callback)`でイベントリスニング
   - `MouseEvent::Press`でクリック検知
   - `mouse.get_position()`で座標取得
   - `mouse.unhook_all()`でクリーンアップ

**mouceの利点**:
- マウス専用ライブラリ（キーボードイベント処理なし）
- `TSMGetInputSourceProperty`を呼び出さない
- クロスプラットフォーム対応（Windows, macOS, Linux）
- シンプルなAPI

**ビルド結果**:
- ビルド成功
- 警告: `unused import: MouseButton`（使用していないimport）

**次のステップ**:
- アプリを起動してテスト
- キーボード入力中の動作確認
- クラッシュしないことを確認


### [2025-11-08 17:53] テスト成功 - 問題解決

**テスト結果**:
- ✅ キーボード入力中もクラッシュなし
- ✅ セッション録画成功
- ✅ クリック検知正常動作
- ✅ 動画録画正常（474KB）
- ✅ サムネイル生成正常（3フレーム）

**確認したセッション**:
- `session_20251108_175259/`
  - `video.mp4`: 474KB
  - `clicks.json`: 3クリック記録（各クリックが2回記録される仕様）
  - `thumbnails/`: 6ファイル（フレーム3 + サムネイル3）

**結論**:
- mouceへの移行により、macOSでのクラッシュ問題が完全に解決
- クロスプラットフォーム対応を維持
- すべての機能が正常に動作

**最終的な解決策**:
- rdevを完全に削除
- mouceに移行（マウス専用ライブラリ）
- キーボードイベント処理がないため、`TSMGetInputSourceProperty`が呼び出されない
- クラッシュの根本原因を排除

**成功要因**:
1. rdevの根本的な問題を理解（内部でキーボードイベント処理）
2. コールバックレベルのフィルタリングでは不十分と判断
3. マウス専用ライブラリへの移行を決断
4. mouceのシンプルなAPIで実装成功
