# Tasks: Tauri PoC実装

**Parent SPEC**: 20251108-1404_migration-master-plan

## Implementation Checklist

### Phase 1: 環境セットアップ
- [x] Rust環境確認・インストール
- [x] Node.js環境確認・インストール（22.21.1）
- [x] Tauri CLI インストール
- [x] Tauri 2.0プロジェクト作成
- [x] Frontend選定（React + TypeScript）
- [x] 依存関係インストール
- [x] 開発サーバー起動確認（次回シェル再起動後）

### Phase 2: 画面録画実装
- [ ] 画面録画ライブラリ調査（scap-* or 独自）
- [ ] Rust側: 録画開始Command実装
- [ ] Rust側: 録画停止Command実装
- [ ] Rust側: 動画ファイル保存
- [x] Frontend: 録画開始ボタン
- [x] Frontend: 録画停止ボタン
- [x] Frontend: 録画状態表示
- [ ] Mac動作確認
- [ ] Windows動作確認（可能なら）

**Note**: scap crateはXcode必要。実装方針を再検討中。

### Phase 3: クリック検知実装
- [x] rdev crateインストール
- [x] Rust側: グローバルイベント監視
- [x] Rust側: クリックイベント記録
- [x] Rust側: タイムスタンプ付きJSON保存
- [x] Frontend: 検知イベント数表示（オプション）
- [x] Mac動作確認
- [ ] Windows動作確認（可能なら）

### Phase 4: マイク録音実装
- [x] tauri-plugin-mic-recorderインストール
- [x] Rust側: 録音開始Command実装
- [x] Rust側: 録音停止Command実装
- [x] Rust側: 音声ファイル保存
- [x] Frontend: 録音ON/OFFトグル
- [x] Mac動作確認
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
**Updated**: 2025-11-08 14:47
