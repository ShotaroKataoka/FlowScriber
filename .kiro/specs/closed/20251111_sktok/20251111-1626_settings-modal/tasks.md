# Tasks: Settings Modal

**Related SPECs**: settings-modal

## Implementation Checklist

### Phase 1: 基本構造

- [ ] SettingsModal.tsxコンポーネント作成
- [ ] モーダルコンテナ実装
- [ ] ヘッダー実装（タイトル + 閉じるボタン）
- [ ] スクロール可能なコンテンツエリア

### Phase 2: 設定項目実装

- [ ] Recording Section
  - [ ] Frame Rate ラジオボタン
  - [ ] Quality ラジオボタン
  - [ ] 説明文

- [ ] Storage Section
  - [ ] Save Location表示
  - [ ] Changeボタン
  - [ ] Tauriのdialog.open統合

- [ ] General Section
  - [ ] Launch at startup トグル

- [ ] About Section
  - [ ] バージョン情報表示

### Phase 3: State Management

- [ ] Settings型定義
- [ ] loadSettings関数
- [ ] saveSettings関数
- [ ] localStorage統合

### Phase 4: フィードバック

- [ ] 保存時のチェックマークアニメーション
- [ ] "Saved"トースト実装
- [ ] 自動消去（2秒後）

### Phase 5: App.tsx統合

- [ ] showSettings state追加
- [ ] SettingsModal呼び出し
- [ ] アラート削除

### Phase 6: Polish & Testing

- [ ] アニメーション確認
- [ ] 全設定項目の動作確認
- [ ] localStorage永続化確認
- [ ] レスポンシブ確認

---
**Created**: 2025-11-11
