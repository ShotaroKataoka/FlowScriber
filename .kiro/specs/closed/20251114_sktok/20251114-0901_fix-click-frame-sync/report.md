# Report: クリックタイミングと動画フレームの同期ズレ修正

## Summary

エクスポート時にクリックタイミングと動画フレームが約0.2秒ずれていた問題を修正。録画開始時のAVFoundation初期化遅延を測定・補正する仕組みを実装し、さらにエクスポート時のサムネイル選択ロジックも修正した。

## Completed Tasks

### Phase 1: Swift側の変更 ✅
- FFI関数に`startTime`パラメータを追加
- `ScreenRecorder`と`StreamOutput`で録画開始時刻を受け取る
- 最初のフレーム受信時に遅延を計算して`frameTimestamps[0]`に記録

### Phase 2: Rust側の変更 ✅
- FFI関数宣言を更新
- 録画開始時に`SystemTime::now()`をSwiftに渡す
- `SessionManager::stop()`で`frame_timestamps.json`を読み込んでクリックを補正
- エラーハンドリング（後方互換性対応）

### Phase 3: バグ修正 ✅
- エクスポート時に`adjusted_timestamp`のサムネイルを使用するように修正
- TimelineCanvasでの調整が正しくエクスポートに反映されるようになった

## Technical Details

### 問題の原因
```
タイムライン:
T=0.0s: Rust側で録画開始命令
T=0.2s: Swift側で実際に録画開始（AVFoundation初期化遅延）
T=1.0s: ユーザークリック → clicks.json に relative_time=1.0s
T=1.2s: 実際の動画フレーム（0.2s遅延）
```

### 解決方法
1. Rust側の録画開始時刻をSwift側に渡す
2. Swift側で最初のフレーム受信時に遅延を計算
3. `frame_timestamps.json[0]`に遅延を記録
4. Rust側で`clicks.json`の全`relative_time`を補正

### 追加修正
エクスポート時に`original_timestamp`ではなく`adjusted_timestamp`のサムネイルを使用するように修正。これにより、ユーザーがTimelineCanvasで調整したタイムスタンプが正しくエクスポートに反映される。

## Files Changed

### Swift
- `src-tauri/src/swift/ScreenRecorderBridge.swift`
- `src-tauri/src/swift/ScreenRecorder.swift`

### Rust
- `src-tauri/src/core/recorder_macos.rs`
- `src-tauri/src/core/session_manager.rs`
- `src-tauri/src/commands/export.rs`

## Testing Results

- ✅ 録画開始遅延が`frame_timestamps.json[0]`に記録される（約0.2〜0.8秒）
- ✅ `clicks.json`の`relative_time`が補正される
- ✅ TimelineCanvasでフレームが正しく表示される
- ✅ タイムスタンプ調整が動作する
- ✅ エクスポート時に調整後のサムネイルが反映される
- ✅ マーカー位置とスクショのマウス位置が一致する

## Backward Compatibility

- 既存のセッション（`frame_timestamps.json`がない）: 補正をスキップ、警告のみ
- データ形式: `clicks.json`の形式は変更なし
- エラーハンドリング: 補正失敗時は警告のみで処理を継続

## Lessons Learned

1. **録画開始遅延の測定**: AVFoundationの初期化遅延は約0.2〜0.8秒と予想以上に大きい
2. **タイムスタンプの基準統一**: Rust側とSwift側で異なる時刻基準を使っていたことが問題の根本原因
3. **エクスポートロジックの確認**: 初期実装では`original_timestamp`を使っていたが、`adjusted_timestamp`を使うべきだった

## Future Improvements

- デバッグログの削除（リリース前）
- 単体テストの追加（`adjust_click_timestamps`メソッド）
- 録画開始遅延の異常値検出の閾値調整

---
**Completed**: 2025-11-14
**Developer**: sktok
