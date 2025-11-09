# Tasks: フレーム編集統合

## 1. edits.json管理

### 1.1 バックエンド実装
- [ ] FrameEdit構造体作成（models/edit.rs）
- [ ] SessionEdits構造体作成
- [ ] save_edits関数実装
- [ ] load_edits関数実装
- [ ] ビルド確認

### 1.2 Tauriコマンド実装
- [ ] save_session_edits コマンド
- [ ] load_session_edits コマンド
- [ ] ビルド確認

### 1.3 フロントエンド実装
- [ ] SessionEdits型定義
- [ ] useEdits hook作成
- [ ] edits保存/読み込み関数

### 1.4 テスト
- [ ] edits.json保存確認
- [ ] edits.json読み込み確認

---

## 2. Timestamp Adjustment

### 2.1 UI実装
- [ ] Frame Cardに±0.1秒ボタン追加
- [ ] 調整後のタイムスタンプ表示

### 2.2 ロジック実装
- [ ] adjustTimestamp関数実装
- [ ] edits.json保存呼び出し
- [ ] 境界チェック（0秒〜動画の長さ）

### 2.3 テスト
- [ ] ±ボタン動作確認
- [ ] edits.json保存確認
- [ ] 境界値テスト

---

## 3. Frame Deletion

### 3.1 UI実装
- [ ] Frame CardにXボタン追加

### 3.2 ロジック実装
- [ ] deleteFrame関数実装
- [ ] edits.json保存呼び出し
- [ ] 最低1フレーム制約

### 3.3 テスト
- [ ] Xボタン動作確認
- [ ] edits.json保存確認
- [ ] 最低1フレーム制約確認

---

## 4. Manual Frame Addition

### 4.1 バックエンド実装
- [ ] add_manual_frame コマンド実装
- [ ] サムネイル生成
- [ ] edits.json更新

### 4.2 UI実装
- [ ] "Add Frame"ボタン追加（Playback Controls）
- [ ] 現在の時刻表示

### 4.3 ロジック実装
- [ ] addFrame関数実装
- [ ] バックエンド呼び出し
- [ ] Frame List更新
- [ ] 重複チェック（0.1秒以内）

### 4.4 テスト
- [ ] "Add Frame"ボタン動作確認
- [ ] サムネイル生成確認
- [ ] edits.json保存確認
- [ ] 重複チェック確認

---

## 5. Export統合

### 5.1 Export修正
- [ ] edits.json読み込み
- [ ] deletedフラグチェック
- [ ] adjusted_timestamp使用

### 5.2 テスト
- [ ] 編集後のExport確認
- [ ] 削除フレームが除外されることを確認
- [ ] 調整後のタイムスタンプが使用されることを確認

---

## 6. セッション再読み込み

### 6.1 初期ロード修正
- [ ] process_session_framesでedits.json読み込み
- [ ] edits適用ロジック

### 6.2 テスト
- [ ] セッション再読み込み確認
- [ ] 編集内容が復元されることを確認

---

## 完了基準

- [ ] edits.jsonが保存/読み込みできる
- [ ] Timestamp Adjustmentが動作する
- [ ] Frame Deletionが動作する
- [ ] Manual Frame Additionが動作する
- [ ] Export時にedits.jsonが適用される
- [ ] セッション再読み込み時に編集内容が復元される

---

**Created**: 2025-11-09
