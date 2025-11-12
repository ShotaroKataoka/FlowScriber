# Requirements: 権限管理とOnboarding

**Related SPECs**: 20251111-0830_macos-dmg-build

## Background & Context

### User Problems

現在、権限が必要な機能（画面録画、クリック検知、キーボードショートカット）を使用する際に、その場で権限エラーが発生する。ユーザーは何が必要かわからず、混乱する。

### 競合アプリの実装

**Loom**:
- 初回起動時にWelcome画面
- 権限を順番に要求（画面録画 → マイク → カメラ）
- 各権限の説明付き
- システム設定へのディープリンク

**ScreenFlow**:
- 初回起動時に権限チェック
- 不足している権限を一覧表示
- 「Open System Preferences」ボタン
- 権限取得後に自動的に次へ

**CleanShot X**:
- 初回起動時に権限ガイド
- 必要な権限を明示
- ステップバイステップで案内
- 権限取得完了まで機能を制限

### Related Issues

- 権限エラーが発生してから対処する（事後対応）
- ユーザーがシステム設定を手動で開く必要がある
- 何の権限が必要かわからない

---

## Objectives

1. **初回起動時の権限管理**
   - 必要な権限を事前に確認
   - 不足している権限を明示
   - システム設定へのスムーズな誘導

2. **世界最高のUX**
   - Loom, ScreenFlowと同等以上
   - なぜ必要かを明確に説明
   - ステップバイステップで案内

3. **権限状態の管理**
   - 権限取得状態を永続化
   - 2回目以降は表示しない
   - 権限が取り消された場合の対応

---

## Scope

### In Scope

**Phase 1: 権限チェック機能**
- macOS権限チェックAPI
- 必要な権限:
  - Screen Recording（画面録画）
  - Accessibility（クリック検知）
  - Input Monitoring（キーボードショートカット）
- Rust実装（Tauri command）

**Phase 2: Onboarding画面**
- Welcome画面
- 権限説明画面
- 権限要求フロー
- システム設定へのディープリンク
- 完了画面

**Phase 3: 権限状態管理**
- 初回起動フラグ（localStorage）
- 権限取得状態の永続化
- 2回目以降はスキップ
- 権限不足時の警告

**Phase 4: 統合**
- App.tsxでの権限チェック
- Onboarding表示制御
- メイン画面への遷移

### Out of Scope

- カメラ権限（将来対応）
- マイク権限（将来対応）
- 権限の自動再取得
- 権限エラーの詳細ログ

---

## Detailed Requirements

### Phase 1: 権限チェック機能

**必要な権限**:

1. **Screen Recording**
   - 目的: 画面録画
   - API: `CGPreflightScreenCaptureAccess()`
   - 要求: `CGRequestScreenCaptureAccess()`

2. **Accessibility**
   - 目的: クリック検知
   - API: `AXIsProcessTrusted()`
   - 要求: システム設定へ誘導

3. **Input Monitoring**
   - 目的: キーボードショートカット（Cmd+K等）
   - API: `IOHIDCheckAccess()`
   - 要求: システム設定へ誘導

**Rust実装**:
```rust
#[tauri::command]
fn check_permissions() -> PermissionsStatus {
    PermissionsStatus {
        screen_recording: check_screen_recording(),
        accessibility: check_accessibility(),
        input_monitoring: check_input_monitoring(),
    }
}

#[tauri::command]
fn request_permissions() -> Result<()> {
    request_screen_recording()?;
    open_accessibility_settings()?;
    open_input_monitoring_settings()?;
    Ok(())
}
```

### Phase 2: Onboarding画面

**画面構成**:

1. **Welcome画面**
   - タイトル: "Welcome to FlowScriber"
   - 説明: "Let's set up the permissions you need"
   - ボタン: "Get Started"

2. **権限説明画面**
   - 必要な権限を一覧表示
   - 各権限の説明:
     - 🎬 Screen Recording: "Record your screen to create tutorials"
     - 🖱️ Accessibility: "Detect clicks to capture key moments"
     - ⌨️ Input Monitoring: "Use keyboard shortcuts (Cmd+K)"
   - ボタン: "Grant Permissions"

3. **権限要求フロー**
   - システムダイアログ表示
   - 権限取得待機
   - 進捗表示（1/3, 2/3, 3/3）

4. **完了画面**
   - タイトル: "All Set!"
   - 説明: "You're ready to start recording"
   - ボタン: "Start Recording"

**デザイン**:
- Loomスタイル（シンプル、モダン）
- アニメーション（フェードイン/アウト）
- アイコン（絵文字 or Lucide icons）

### Phase 3: 権限状態管理

**永続化**:
```typescript
// localStorage
{
  "onboarding_completed": true,
  "permissions_granted_at": "2025-11-11T11:47:00Z"
}
```

**チェックロジック**:
```typescript
// App起動時
if (!onboardingCompleted) {
  showOnboarding();
} else {
  const status = await checkPermissions();
  if (!status.allGranted) {
    showPermissionWarning();
  }
}
```

### Phase 4: 統合

**App.tsx更新**:
```typescript
const [showOnboarding, setShowOnboarding] = useState(false);

useEffect(() => {
  const onboardingCompleted = localStorage.getItem('onboarding_completed');
  if (!onboardingCompleted) {
    setShowOnboarding(true);
  }
}, []);

if (showOnboarding) {
  return <Onboarding onComplete={() => {
    localStorage.setItem('onboarding_completed', 'true');
    setShowOnboarding(false);
  }} />;
}
```

---

## Success Criteria

1. ✅ 初回起動時にOnboarding表示
2. ✅ 権限チェックが正常動作
3. ✅ システム設定へのディープリンクが動作
4. ✅ 権限取得後にメイン画面へ遷移
5. ✅ 2回目以降はOnboardingをスキップ
6. ✅ 権限不足時に警告表示

---

**Created**: 2025-11-11
