# Report: Permissions Onboarding

**SPEC**: 20251111-1147_permissions-onboarding  
**Created**: 2025-11-11  
**Completed**: 2025-11-11  
**Duration**: 約5時間

---

## 概要

macOS権限（Screen Recording, Accessibility, Input Monitoring）のOnboardingフローを実装。
当初は自動検出を試みたが、複雑すぎるため、シンプルな手動設定フローに変更。

---

## 実装内容

### 最終実装

**5ステップOnboardingフロー**:
1. Welcome画面
2. Screen Recording権限設定
3. Accessibility権限設定
4. Input Monitoring権限設定
5. Completion画面

**各権限ステップ**:
- アイコン表示
- 説明文（なぜ必要か）
- "Open System Preferences" ボタン（紫グラデーション）
- 手動設定の説明
- "I've enabled the permission →" ボタン

### 技術スタック

**Frontend**:
- React + TypeScript
- Lucide React（アイコン）
- CSS（カスタムアニメーション）

**Backend**:
- Rust（Tauri）
- システム設定を開くコマンド（`open x-apple.systempreferences:...`）

---

## 技術的決断

### 試行錯誤の経緯

**Phase 1: 自動検出を試みる**
- `CGPreflightScreenCaptureAccess()` / `CGRequestScreenCaptureAccess()`
- Objective-Cコード（permissions_macos.m）
- ポーリングで権限変更を検知

**問題**:
- 開発ビルドで常に`true`を返す（コード署名なし）
- 本番ビルドで権限を許可しても`false`のまま
- アプリ再起動が必要（Apple DTS Engineer確認済み）
- 複雑すぎる

**Phase 2: シンプルな手動設定に回帰**
- 自動検出を完全削除
- システム設定を開くボタンのみ
- ユーザーの自己申告に頼る

**結果**: ✅ シンプル、確実、メンテナンス不要

---

## 学び

### 1. YAGNIの重要性
複雑な自動化より、シンプルな手動設定の方が良い場合がある。

### 2. macOS権限の複雑さ
- `CGPreflightScreenCaptureAccess()`は開発ビルドで信頼できない
- 権限変更はアプリ再起動まで反映されない
- コード署名が必要

### 3. ユーザー体験
自動検出が不完全なら、手動設定の方がユーザーにとって明確。

---

## 成果物

**ファイル**:
- `src/components/onboarding/Onboarding.tsx`
- `src/components/onboarding/WelcomeStep.tsx`
- `src/components/onboarding/PermissionStep.tsx`
- `src/components/onboarding/CompletionStep.tsx`
- `src/components/onboarding/Onboarding.css`
- `src-tauri/src/commands/permissions.rs`

**削除したファイル**:
- `src-tauri/src/core/permissions.rs`
- `src-tauri/src/core/permissions_macos.m`

**コミット数**: 12

---

## 今後の改善案

1. **スキップ機能**: 開発時にOnboardingをスキップ
2. **権限チェック**: 録画開始時に実際の権限をチェック
3. **エラーハンドリング**: 権限がない場合の明確なエラーメッセージ

---

## 結論

シンプルな手動設定フローで、確実に動作するOnboardingを実装。
複雑な自動化を避け、ユーザーが制御できる設計を選択。

**Status**: ✅ Completed
