# Tasks: フレームタイムスタンプマッピングの修正

## Implementation Checklist

### Phase 1: フレームタイムスタンプの記録

- [x] `screen_recorder.py`: `frame_timestamps`リストを初期化
- [x] `screen_recorder.py`: `_record()`内でフレームキャプチャ時にタイムスタンプ記録
- [x] `screen_recorder.py`: `get_frame_timestamps()`メソッド追加
- [x] `screen_recorder.py`: `start_recording()`で`frame_timestamps`をクリア

### Phase 2: タイムスタンプの保存・読み込み

- [x] `session_manager.py`: `save_frame_timestamps()`メソッド追加
- [x] `session_manager.py`: `load_frame_timestamps()`メソッド追加
- [x] `record_view.py`: 録画停止時に`save_frame_timestamps()`を呼び出し

### Phase 3: 最近傍フレーム検索

- [x] `frame_extractor.py`: `_find_nearest_frame()`メソッド追加
- [x] `frame_extractor.py`: `extract_frames()`に`frame_timestamps`引数追加
- [x] `frame_extractor.py`: タイムスタンプがある場合は最近傍検索を使用
- [x] `frame_extractor.py`: タイムスタンプがない場合は旧ロジック（FPS計算）を使用

### Phase 4: 統合

- [x] `record_view.py`: フレーム抽出時に`load_frame_timestamps()`を呼び出し
- [x] `record_view.py`: `extract_frames()`に`frame_timestamps`を渡す

### Phase 5: デバッグログ追加

- [x] `frame_extractor.py`: タイムスタンプ使用時のログ追加
- [x] `frame_extractor.py`: 最近傍フレーム検索のログ追加（サンプル）
- [x] `frame_extractor.py`: 成功率100%の確認ログ

### Phase 6: テスト

- [x] 新規録画テスト: `frame_timestamps.json`が生成されることを確認
- [x] 長時間録画テスト: 全クリックからスクリーンショット抽出成功を確認
- [x] 既存セッションテスト: エラーなく動作することを確認
- [x] ログ確認: 成功率100%を確認

---
**Created**: 2025-11-07
