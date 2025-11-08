# Tasks: Tauri PoC実装

**Parent SPEC**: 20251108-1404_migration-master-plan

## Implementation Checklist

### Phase 1: 環境セットアップ
- [ ] Rust環境確認・インストール
- [ ] Node.js環境確認・インストール
- [ ] Tauri CLI インストール
- [ ] Tauri 2.0プロジェクト作成
- [ ] Frontend選定（React or SolidJS）
- [ ] 依存関係インストール
- [ ] 開発サーバー起動確認

### Phase 2: 画面録画実装
- [ ] 画面録画ライブラリ調査（scap-* or 独自）
- [ ] Rust側: 録画開始Command実装
- [ ] Rust側: 録画停止Command実装
- [ ] Rust側: 動画ファイル保存
- [ ] Frontend: 録画開始ボタン
- [ ] Frontend: 録画停止ボタン
- [ ] Frontend: 録画状態表示
- [ ] Mac動作確認
- [ ] Windows動作確認（可能なら）

### Phase 3: クリック検知実装
- [ ] rdev crateインストール
- [ ] Rust側: グローバルイベント監視
- [ ] Rust側: クリックイベント記録
- [ ] Rust側: タイムスタンプ付きJSON保存
- [ ] Frontend: 検知イベント数表示（オプション）
- [ ] Mac動作確認
- [ ] Windows動作確認（可能なら）

### Phase 4: マイク録音実装
- [ ] tauri-plugin-mic-recorderインストール
- [ ] Rust側: 録音開始Command実装
- [ ] Rust側: 録音停止Command実装
- [ ] Rust側: 音声ファイル保存
- [ ] Frontend: 録音ON/OFFトグル
- [ ] Mac動作確認
- [ ] Windows動作確認（可能なら）

### Phase 5: UI改善
- [ ] TailwindCSSセットアップ
- [ ] 経過時間表示
- [ ] 録画状態インジケーター
- [ ] エラーハンドリング

### Phase 6: パフォーマンス測定
- [ ] CPU使用率測定（録画中）
- [ ] メモリ使用量測定（録画中）
- [ ] バイナリサイズ測定
- [ ] 起動速度測定
- [ ] Python版と比較

### Phase 7: 評価・ドキュメント
- [ ] 実装時の課題リスト作成
- [ ] パフォーマンス測定結果まとめ
- [ ] 実現可能性評価レポート作成
- [ ] SPECクローズ

---
**Created**: 2025-11-08
