# Requirements: クリックカウントのEvent-driven実装

## Background & Context

### User Problems

**現在の問題**:
- 初回撮影: 正常
- 2回目撮影: クリックが2倍増える（1クリックで2増える）
- 3回目撮影: 3倍増える

**原因**:
- pollingのクリーンアップが不完全
- 複数のpollingが同時に動作している可能性
- `useEffect`の依存配列の問題

### Current Implementation

**RecordingScreen.tsx**:
```tsx
useEffect(() => {
  // Poll session status for click count every 500ms
  const statusPoller = setInterval(async () => {
    const status = await getStatus();
    if (status) {
      setClickCount(status.click_count);
    }
  }, 500);

  return () => {
    clearInterval(statusPoller);
  };
}, [getStatus]);
```

**問題点**:
- 500msごとにpolling → 非効率
- 遅延がある（最大500ms）
- クリーンアップが不完全
- バグの原因

### Related Issues

**前回のSPEC**: 20251112-0834_recording-screen-redesign
- Ambient UI実装は成功（及第点）
- クリックカウントのバグは未解決

## Objectives

クリックカウントを**Event-driven**で実装し、リアルタイム・効率的・バグのない仕組みにする。

**具体的な目標**:
1. pollingを廃止
2. Tauriイベントリスナーを使用
3. Rustバックエンドからクリックイベントを発火
4. フロントエンドでリアルタイムに受信
5. バグの根本解決

## Scope

### In Scope

**調査**:
- Rustバックエンドのクリック検知実装の確認
- Tauriイベントシステムの調査
- 既存のイベント発火の有無

**実装**:
- Rustバックエンドでクリックイベント発火
- フロントエンドでイベントリスナー実装
- pollingの削除

### Out of Scope

- 録画機能の変更
- UI/UXの変更
- 他の画面への影響

## Detailed Requirements

### R1: Rustバックエンドの調査

**背景**: 現在のクリック検知実装を理解する必要がある。

**要件**:
- クリック検知のコードを確認
- イベント発火の有無を確認
- Tauriイベントシステムの使用状況を確認

**成果物**:
- 現在の実装の理解
- 必要な変更の特定

### R2: Tauriイベント発火の実装

**背景**: Rustバックエンドからフロントエンドにクリックイベントを通知する。

**要件**:
- クリック検知時にTauriイベントを発火
- イベント名: `click-detected`
- ペイロード: `{ click_count: number }`

**理由**:
- リアルタイム通知
- pollingの廃止

### R3: フロントエンドのイベントリスナー実装

**背景**: Tauriイベントを受信してクリックカウントを更新する。

**要件**:
- `useEffect`でTauriイベントリスナーを登録
- `click-detected`イベントを受信
- クリックカウントを更新
- クリーンアップでリスナーを解除

**理由**:
- リアルタイム更新
- クリーンアップが確実

### R4: pollingの削除

**背景**: Event-drivenに移行したため、pollingは不要。

**要件**:
- `getStatus()`のpollingを削除
- 関連するコードをクリーンアップ

**理由**:
- 効率化
- バグの根本解決

## Success Criteria

- [ ] クリックカウントがリアルタイムに更新される
- [ ] 2回目以降の撮影でもクリックカウントが正常
- [ ] pollingが完全に削除されている
- [ ] パフォーマンスが向上している（polling廃止）

---
**Created**: 2025-11-12
