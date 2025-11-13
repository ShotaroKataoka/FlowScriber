# Tasks: マルチディスプレイ対応 - Visual Display Picker

## Backend Tasks

### Task 1: Display Manager 実装
- [x] `src-tauri/src/core/display_manager.rs` 作成
- [x] `Display` 構造体定義
- [x] `DisplayManager::list_displays()` 実装
  - [x] macOS NSScreen API 使用（ScreenCaptureKit の代わり）
  - [x] NSScreen.screens 取得
  - [x] Display 構造体に変換
  - [x] メインディスプレイ判定
- [x] `DisplayManager::capture_display_preview()` 実装
  - [x] screencapture コマンド使用（SCScreenshotManager の代わり）
  - [x] 160x90px にリサイズ
  - [x] PNG エンコード
- [x] エラーハンドリング（`DisplayError` 定義）
- [ ] ユニットテスト

### Task 2: Tauri Commands 実装
- [x] `src-tauri/src/commands/displays.rs` 作成
- [x] `get_displays()` コマンド実装
- [x] `get_display_preview(display_id)` コマンド実装
- [x] `lib.rs` にコマンド登録
- [x] エラーハンドリング（String 変換）

### Task 3: Recording Integration
- [x] `SessionManager::start_with_display()` 実装
  - [x] display_id パラメータ追加
  - [x] ScreenRecorder に display_id を渡す
- [x] `ScreenRecorder::start_with_display()` 実装
  - [x] Swift recorder に display_id を渡す
- [x] Swift 側の実装
  - [x] display_id を受け取る
  - [x] 指定されたディスプレイで録画開始
- [x] 既存の `start_recording` コマンドを拡張
  - [x] `start_session_with_settings(display_id)` に変更
  - [x] 後方互換性の確認

### Task 4: Settings Integration
- [x] `src/shared/utils/store.ts` 更新
  - [x] `Settings` interface に `selectedDisplayId` 追加
  - [x] `defaultSettings` に `selectedDisplayId: null` 追加
- [x] 型定義の確認

## Frontend Tasks

### Task 5: useDisplays Hook 実装
- [x] `src/features/display-selection/hooks/useDisplays.ts` 作成
- [x] `useDisplays()` hook 実装
  - [x] `loadDisplays()` 実装
  - [x] `selectDisplay()` 実装
  - [x] `validateDisplayId()` 実装
- [x] Tauri Store 統合
  - [x] `getSetting('selectedDisplayId')` 呼び出し
  - [x] `setSetting('selectedDisplayId', id)` 呼び出し
- [x] フォールバックロジック
  - [x] 保存ID → メインディスプレイ → 最初のディスプレイ

### Task 6: DisplayCard Component 実装
- [x] `src/features/display-selection/components/DisplayCard.tsx` 作成
- [x] プレビュー画像の読み込み
  - [x] `get_display_preview` 呼び出し
  - [x] Blob → URL 変換
  - [x] Loading state 表示
- [x] スタイリング
  - [x] 選択状態のボーダー（white vs white/20）
  - [x] Hover アニメーション（scale-105, shadow-xl）
  - [x] Stagger animation（delay prop）
- [x] ディスプレイ情報表示
  - [x] 名前、解像度、メインフラグ
  - [x] 選択インジケーター（●）

### Task 7: DisplayPickerModal Component 実装
- [x] `src/features/display-selection/components/DisplayPickerModal.tsx` 作成
- [x] Modal 構造
  - [x] Overlay（black/60, backdrop-blur-sm）
  - [x] Modal（center, backdrop-blur-xl）
  - [x] タイトル "Which display?"
- [x] DisplayCard のグリッド表示
  - [x] grid-cols-2, gap-4
  - [x] Stagger animation（各カード30ms遅延）
- [x] インタラクション
  - [x] カードクリック → onSelect
  - [x] 外側クリック → onClose
  - [x] Escape キー → onClose
- [x] アニメーション
  - [x] Overlay: fade-in (200ms)
  - [x] Modal: fade-in + scale-95→100 (300ms)
- [x] アクセシビリティ
  - [x] role="dialog"
  - [x] aria-label="Select display"
  - [ ] キーボードナビゲーション（↑↓←→, Enter, Escape）

### Task 8: DisplayButton Component 実装
- [x] `src/features/display-selection/components/DisplayButton.tsx` 作成
- [x] ボタンスタイリング
  - [x] padding: 12px 16px
  - [x] background: white/5
  - [x] border: 1px solid white/10
  - [x] hover: white/10, shadow-lg
- [x] 表示内容
  - [x] アイコン（Monitor）
  - [x] ディスプレイ名
  - [x] ドロップダウンアイコン（▼）
- [x] onClick → Modal 表示

### Task 9: DisplaySelector Component 実装
- [x] `src/features/display-selection/components/DisplaySelector.tsx` 作成
- [x] useDisplays() hook 統合
- [x] シングルディスプレイ時は非表示
  - [x] `if (displays.length <= 1) return null`
- [x] DisplayButton と DisplayPickerModal の統合
- [x] 選択時のコールバック（onDisplaySelected）

### Task 10: EmptyState Integration
- [x] `src/features/recording/components/EmptyState.tsx` 更新
- [x] DisplaySelector コンポーネント追加
- [x] レイアウト調整
  - [x] DisplaySelector を録画ボタンの上に配置
  - [x] 適切なスペーシング
- [x] 録画開始時に selectedDisplay.id を使用
  - [x] `start_session_with_settings` 呼び出し

### Task 11: EmptyState 表示時の再検出 ✅
- [x] EmptyState の useEffect で `reload()` 呼び出し
- [x] ディスプレイ一覧の再取得
- [x] ボタン表示/非表示の更新

## Performance Tasks

### Task 14: Preview Performance Optimization ✅
- [x] ScreenCaptureKit `SCScreenshotManager.captureImage` 使用
- [x] 直接160x90でキャプチャ（リサイズ不要）
- [x] Swift bridge 実装（DisplayManagerBridge.swift）
- [x] build.rs 更新
- [x] display_manager.rs 更新

**パフォーマンス改善結果**:
- プレビュー生成: 数秒 → 数百ミリ秒
- ボタン表示: 即座に表示
- Slack/Teamsと同等の品質とスピード

### Task 15: Display ID Format Fix ✅
- [x] NSScreen displayID と ScreenCaptureKit displayID の一致
- [x] "display-123" → "123" 形式に変更
- [x] capture_display_preview_macos のパース処理簡略化

### Task 16: Immediate Reflection Fix ✅
- [x] DisplayPickerModal: onSelect を await してから閉じる
- [x] EmptyState: 録画開始時に Store から直接読み込む
- [x] React state の更新タイミング問題を解決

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
- [x] シングルディスプレイ環境でテスト
  - [x] ボタンが非表示になることを確認
- [x] マルチディスプレイ環境でテスト
  - [x] ボタンが表示されることを確認
  - [x] Modal が正しく表示されることを確認
  - [x] プレビュー画像が表示されることを確認
  - [x] 選択が永続化されることを確認
- [ ] ディスプレイ接続/切断のテスト
  - [ ] 起動時のフォールバックを確認
  - [ ] EmptyState 表示時の再検出を確認
  - [ ] 録画中の変更が無視されることを確認
- [x] アニメーションのテスト
  - [x] Modal の開閉アニメーション
  - [x] Stagger animation
  - [x] Hover アニメーション
- [ ] アクセシビリティのテスト
  - [ ] Tab 順序
  - [ ] キーボードナビゲーション
  - [ ] ARIA labels

## Documentation Tasks

### Task 15: Documentation
- [ ] README 更新（マルチディスプレイ対応を追加）
- [ ] Glossary 更新（Display, DisplaySelector を追加）
- [x] notes.md に実装の気づきを記録

## Completion Checklist

- [ ] 全てのタスクが完了
- [x] マルチディスプレイ環境で正常に動作 ✅
- [x] シングルディスプレイ環境で正常に動作 ✅
- [ ] ディスプレイ接続/切断に対応
- [x] 選択が永続化される ✅
- [x] アニメーションが滑らか（60fps）✅
- [x] プレビュー表示が高速（ScreenCaptureKit）✅
- [x] 選択したディスプレイで録画開始 ✅
- [x] ディスプレイ選択が即時反映 ✅
- [ ] アクセシビリティ対応
- [ ] テストが全て通過
- [ ] ドキュメント更新完了

## 残タスク

### 優先度: 高
- [x] Task 3: Recording Integration（選択したディスプレイで録画開始）✅
- [x] プレビュー高速化（ScreenCaptureKit採用）✅
- [x] ディスプレイID形式の修正 ✅
- [x] 即時反映の修正 ✅
- [x] Task 11: EmptyState 表示時の再検出 ✅

### 優先度: 中
- [ ] キーボードナビゲーション（Modal内）
- [ ] ディスプレイ接続/切断のテスト

### 優先度: 低
- [ ] ユニットテスト
- [ ] ドキュメント更新

---
**Created**: 2025-11-13
**Updated**: 2025-11-13
