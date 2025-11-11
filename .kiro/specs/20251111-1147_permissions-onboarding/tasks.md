# Tasks: 権限管理とOnboarding

**SPEC**: 20251111-1147_permissions-onboarding

---

## Phase 1: 権限チェック機能 ⏳

**想定時間**: 1時間

### 1.1 Rust実装
- [ ] `src/core/permissions.rs` 作成
  - [ ] `PermissionsStatus` struct
  - [ ] `check_screen_recording()`
  - [ ] `check_accessibility()`
  - [ ] `check_input_monitoring()`
  - [ ] `open_system_preferences()`

### 1.2 Tauri Commands
- [ ] `src/commands/permissions.rs` 作成
  - [ ] `check_permissions` command
  - [ ] `request_screen_recording` command
  - [ ] `open_accessibility_settings` command
  - [ ] `open_input_monitoring_settings` command

### 1.3 統合
- [ ] `src/commands/mod.rs` 更新
- [ ] `src/main.rs` にcommand登録
- [ ] ビルドテスト

---

## Phase 2: Onboarding画面 ⏳

**想定時間**: 2時間

### 2.1 コンポーネント作成
- [ ] `src/components/onboarding/Onboarding.tsx`
  - [ ] ステップ管理
  - [ ] 権限チェック
  - [ ] 権限要求

- [ ] `src/components/onboarding/WelcomeStep.tsx`
  - [ ] タイトル
  - [ ] 説明
  - [ ] Get Startedボタン

- [ ] `src/components/onboarding/PermissionsStep.tsx`
  - [ ] 権限一覧
  - [ ] PermissionItemコンポーネント
  - [ ] Grant Permissionsボタン
  - [ ] 権限取得待機

- [ ] `src/components/onboarding/CompletionStep.tsx`
  - [ ] 完了メッセージ
  - [ ] Start Recordingボタン

### 2.2 スタイリング
- [ ] Onboardingスタイル
  - [ ] グラデーション背景
  - [ ] カード デザイン
  - [ ] アニメーション

- [ ] PermissionItemスタイル
  - [ ] アイコン
  - [ ] 説明
  - [ ] 状態表示（granted/pending）

---

## Phase 3: 権限状態管理 ✅

**想定時間**: 30分

### 3.1 永続化
- [x] localStorage実装
  - [x] `onboarding_completed` フラグ
  - [x] `permissions_granted_at` タイムスタンプ

### 3.2 チェックロジック
- [x] 初回起動判定
- [x] 権限状態チェック
- [ ] 権限不足時の警告

---

## Phase 4: 統合 ✅

**想定時間**: 30分

### 4.1 App.tsx更新
- [x] Onboarding表示制御
- [x] 初回起動チェック
- [x] 完了ハンドラー

### 4.2 テスト
- [ ] 初回起動テスト
- [ ] 権限要求テスト
- [ ] 2回目以降のスキップテスト
- [ ] 権限取り消し時のテスト

---

## Completion Checklist ✅

- [ ] Phase 1完了
- [ ] Phase 2完了
- [ ] Phase 3完了
- [ ] Phase 4完了
- [ ] notes.md記録
- [ ] report.md作成
- [ ] SPECクローズ

---

**想定総時間**: 4時間  
**Created**: 2025-11-11
