# Tasks: マルチディスプレイ対応 - Visual Display Picker

## Backend Tasks

### Task 1: Display Manager 実装
- [ ] `src-tauri/src/core/display_manager.rs` 作成
- [ ] `Display` 構造体定義
- [ ] `DisplayManager::list_displays()` 実装
  - [ ] macOS ScreenCaptureKit API 調査
  - [ ] SCShareableContent.displays 取得
  - [ ] Display 構造体に変換
  - [ ] メインディスプレイ判定
- [ ] `DisplayManager::capture_display_preview()` 実装
  - [ ] SCScreenshotManager でスクリーンショット取得
  - [ ] 160x90px にリサイズ
  - [ ] PNG エンコード
- [ ] エラーハンドリング（`DisplayError` 定義）
- [ ] ユニットテスト

### Task 2: Tauri Commands 実装
- [ ] `src-tauri/src/commands/displays.rs` 作成
- [ ] `get_displays()` コマンド実装
- [ ] `get_display_preview(display_id)` コマンド実装
- [ ] `main.rs` にコマンド登録
- [ ] エラーハンドリング（String 変換）

### Task 3: Recording Integration
- [ ] `SessionManager::start_with_display()` 実装
  - [ ] display_id パラメータ追加
  - [ ] ScreenRecorder に display_id を渡す
- [ ] `ScreenRecorder::start_with_display()` 実装
  - [ ] Swift recorder に display_id を渡す
- [ ] Swift 側の実装
  - [ ] display_id を受け取る
  - [ ] 指定されたディスプレイで録画開始
- [ ] 既存の `start_recording` コマンドを拡張
  - [ ] `start_recording_with_display(display_id)` に変更
  - [ ] 後方互換性の確認

### Task 4: Settings Integration
- [ ] `src/shared/utils/store.ts` 更新
  - [ ] `Settings` interface に `selectedDisplayId` 追加
  - [ ] `defaultSettings` に `selectedDisplayId: null` 追加
- [ ] 型定義の確認

## Frontend Tasks

### Task 5: useDisplays Hook 実装
- [ ] `src/features/display-selection/hooks/useDisplays.ts` 作成
- [ ] `useDisplays()` hook 実装
  - [ ] `loadDisplays()` 実装
  - [ ] `selectDisplay()` 実装
  - [ ] `validateDisplayId()` 実装
- [ ] Tauri Store 統合
  - [ ] `getSetting('selectedDisplayId')` 呼び出し
  - [ ] `setSetting('selectedDisplayId', id)` 呼び出し
- [ ] フォールバックロジック
  - [ ] 保存ID → メインディスプレイ → 最初のディスプレイ

### Task 6: DisplayCard Component 実装
- [ ] `src/features/display-selection/components/DisplayCard.tsx` 作成
- [ ] プレビュー画像の読み込み
  - [ ] `get_display_preview` 呼び出し
  - [ ] Blob → URL 変換
  - [ ] Loading state 表示
- [ ] スタイリング
  - [ ] 選択状態のボーダー（white vs white/20）
  - [ ] Hover アニメーション（scale-105, shadow-xl）
  - [ ] Stagger animation（delay prop）
- [ ] ディスプレイ情報表示
  - [ ] 名前、解像度、メインフラグ
  - [ ] 選択インジケーター（●）

### Task 7: DisplayPickerModal Component 実装
- [ ] `src/features/display-selection/components/DisplayPickerModal.tsx` 作成
- [ ] Modal 構造
  - [ ] Overlay（black/60, backdrop-blur-sm）
  - [ ] Modal（center, backdrop-blur-xl）
  - [ ] タイトル "Which display?"
- [ ] DisplayCard のグリッド表示
  - [ ] grid-cols-2, gap-4
  - [ ] Stagger animation（各カード30ms遅延）
- [ ] インタラクション
  - [ ] カードクリック → onSelect
  - [ ] 外側クリック → onClose
  - [ ] Escape キー → onClose
- [ ] アニメーション
  - [ ] Overlay: fade-in (200ms)
  - [ ] Modal: fade-in + scale-95→100 (300ms)
- [ ] アクセシビリティ
  - [ ] role="dialog"
  - [ ] aria-label="Select display"
  - [ ] キーボードナビゲーション（↑↓←→, Enter, Escape）

### Task 8: DisplayButton Component 実装
- [ ] `src/features/display-selection/components/DisplayButton.tsx` 作成
- [ ] ボタンスタイリング
  - [ ] padding: 12px 16px
  - [ ] background: white/5
  - [ ] border: 1px solid white/10
  - [ ] hover: white/10, shadow-lg
- [ ] 表示内容
  - [ ] アイコン（📺）
  - [ ] ディスプレイ名
  - [ ] ドロップダウンアイコン（▼）
- [ ] onClick → Modal 表示

### Task 9: DisplaySelector Component 実装
- [ ] `src/features/display-selection/components/DisplaySelector.tsx` 作成
- [ ] useDisplays() hook 統合
- [ ] シングルディスプレイ時は非表示
  - [ ] `if (displays.length <= 1) return null`
- [ ] DisplayButton と DisplayPickerModal の統合
- [ ] 選択時のコールバック（onDisplaySelected）

### Task 10: EmptyState Integration
- [ ] `src/features/empty-state/components/EmptyState.tsx` 更新
- [ ] DisplaySelector コンポーネント追加
- [ ] レイアウト調整
  - [ ] DisplaySelector を録画ボタンの上に配置
  - [ ] 適切なスペーシング
- [ ] 録画開始時に selectedDisplay.id を使用
  - [ ] `start_recording_with_display` 呼び出し

### Task 11: EmptyState 表示時の再検出
- [ ] EmptyState の useEffect で `reload()` 呼び出し
- [ ] ディスプレイ一覧の再取得
- [ ] ボタン表示/非表示の更新

## Testing Tasks

### Task 12: Backend Testing
- [ ] DisplayManager のユニットテスト
  - [ ] list_displays() のテスト
  - [ ] capture_display_preview() のテスト
- [ ] Tauri Commands の統合テスト
  - [ ] get_displays のテスト
  - [ ] get_display_preview のテスト

### Task 13: Frontend Testing
- [ ] useDisplays hook のテスト
  - [ ] フォールバックロジックのテスト
  - [ ] 永続化のテスト
- [ ] DisplayCard のテスト
  - [ ] プレビュー読み込みのテスト
  - [ ] 選択状態のテスト
- [ ] DisplayPickerModal のテスト
  - [ ] インタラクションのテスト
  - [ ] キーボードナビゲーションのテスト

### Task 14: Manual Testing
- [ ] シングルディスプレイ環境でテスト
  - [ ] ボタンが非表示になることを確認
- [ ] マルチディスプレイ環境でテスト
  - [ ] ボタンが表示されることを確認
  - [ ] Modal が正しく表示されることを確認
  - [ ] プレビュー画像が表示されることを確認
  - [ ] 選択が永続化されることを確認
- [ ] ディスプレイ接続/切断のテスト
  - [ ] 起動時のフォールバックを確認
  - [ ] EmptyState 表示時の再検出を確認
  - [ ] 録画中の変更が無視されることを確認
- [ ] アニメーションのテスト
  - [ ] Modal の開閉アニメーション
  - [ ] Stagger animation
  - [ ] Hover アニメーション
- [ ] アクセシビリティのテスト
  - [ ] Tab 順序
  - [ ] キーボードナビゲーション
  - [ ] ARIA labels

## Documentation Tasks

### Task 15: Documentation
- [ ] README 更新（マルチディスプレイ対応を追加）
- [ ] Glossary 更新（Display, DisplaySelector を追加）
- [ ] notes.md に実装の気づきを記録

## Completion Checklist

- [ ] 全てのタスクが完了
- [ ] マルチディスプレイ環境で正常に動作
- [ ] シングルディスプレイ環境で正常に動作
- [ ] ディスプレイ接続/切断に対応
- [ ] 選択が永続化される
- [ ] アニメーションが滑らか（60fps）
- [ ] アクセシビリティ対応
- [ ] テストが全て通過
- [ ] ドキュメント更新完了

---
**Created**: 2025-11-13
