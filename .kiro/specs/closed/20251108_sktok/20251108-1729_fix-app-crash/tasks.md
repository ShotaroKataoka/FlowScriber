# Tasks: アプリクラッシュ問題の修正

**Related SPECs**: 20251108-1729_fix-app-crash

## Implementation Checklist

### Phase 1: rdev 0.5.3へのアップデート

- [x] Cargo.tomlのrdevバージョンを0.5.3に更新
- [x] `cargo update`を実行してCargo.lockを更新
- [x] ビルドが成功することを確認
- [x] テスト実行 → **失敗: キーボード入力でクラッシュ**

### Phase 2: Fallback Plan - キーボードイベントのフィルタリング

- [x] `click_detector.rs`でキーボードイベントを無視
- [x] ビルド成功
- [x] テスト実行 → **失敗: 依然としてクラッシュ**

### Phase 3: mouceへの移行（最終解決策）

- [x] Cargo.tomlでrdevをmouceに置き換え
- [x] `click_detector.rs`をmouceのAPIに書き換え
- [x] ビルド成功
- [x] テスト実行 → **成功: クラッシュなし**
- [x] セッション録画確認 → **成功: 動画、クリック、サムネイル全て正常**

### Phase 2: テストと検証

- [ ] セッション録画開始/停止の動作確認
- [ ] キーボード入力中の動作確認（クラッシュしないこと）
- [ ] 「Process Frames」ボタンクリック後の動作確認
- [ ] 複数回のセッション録画が可能なことを確認

### Phase 3: ドキュメント更新

- [ ] notes.mdに結果を記録
- [ ] 成功した場合、report.mdを作成
- [ ] 失敗した場合、Fallback Planを実行

## Fallback Plan (rdev 0.5.3で解決しない場合)

### Option A: mouceへの移行

- [ ] mouceをCargo.tomlに追加
- [ ] `src/core/detector.rs`をmouceのAPIに書き換え
- [ ] テスト実行

### Option B: クリックイベントのみをフィルタリング

- [ ] `detector.rs`でキーボードイベントを無視
- [ ] クリックイベントのみを処理
- [ ] テスト実行

---
**Created**: 2025-11-08
