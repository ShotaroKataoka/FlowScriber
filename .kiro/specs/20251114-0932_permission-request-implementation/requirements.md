# Requirements: Permission Request Implementation
**Related SPECs**: permission-request-implementation

## Background & Context

### User Problems
- Onboarding画面で「Open Settings」ボタンを押しても、システム設定にFlowScriberが表示されない
- macOSでは、アプリが実際に権限を使おうとした時に初めてシステムダイアログが表示され、設定画面にアプリが登録される
- 現在の実装は設定画面を開くだけで、権限リクエストを実行していない

### Related Issues
- Screen Recording権限
- Accessibility権限（クリック検出用）
- Input Monitoring権限（キーボードショートカット用）

すべての権限で同じ問題が発生している。

## Objectives

Onboarding画面で各権限を実際にリクエストし、システムダイアログを表示させる。
ユーザーが権限を許可または拒否した後、設定画面を自動的に開いて確認できるようにする。

## Scope

### In Scope
- Screen Recording権限のリクエスト実装
- Accessibility権限のリクエスト実装
- Input Monitoring権限のリクエスト実装
- UIボタンテキストの変更（「Open Settings」→「Request Permission」）
- リクエスト後の設定画面自動オープン（0.5秒待機後）

### Out of Scope
- 権限の状態チェック機能
- 権限が既に許可されている場合の処理最適化
- エラーハンドリングの詳細化

## Detailed Requirements

### 権限リクエストの実装方針

各権限に対して、実際にその機能を使用することでシステムダイアログを表示させる：

**Screen Recording**
- 画面キャプチャを試行することで権限ダイアログを表示
- macOSのScreenCaptureKit APIを使用

**Accessibility**
- クリックイベント監視を試行することで権限ダイアログを表示
- CGEventTapを使用

**Input Monitoring**
- キーボードイベント監視を試行することで権限ダイアログを表示
- CGEventTapを使用

### UXフロー

1. ユーザーが「Request Permission」ボタンを押す
2. 権限リクエストを実行（システムダイアログ表示）
3. ユーザーがダイアログで「OK」または「Don't Allow」を選択
4. 0.5秒待機
5. システム設定画面を自動的に開く
6. ユーザーが「I've enabled the permission」ボタンで次へ進む

### 設計上の判断

**なぜリクエスト後に設定画面を開くのか**
- 初回ユーザーは設定画面の場所を知らない
- 許可した後の確認が自然（「本当に有効になった？」という不安を解消）
- 拒否した場合も「ここで後から変更できる」と理解できる
- Onboardingの「I've enabled the permission」ボタンとの整合性

---
**Created**: 2025-11-14
