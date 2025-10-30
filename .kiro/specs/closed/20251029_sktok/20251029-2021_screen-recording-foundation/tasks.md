# Tasks: 画面録画とクリック記録の基盤

## Setup
- [x] TypeScript設定ファイル作成
- [x] Vite設定ファイル作成
- [x] Electron設定ファイル作成
- [x] 必要な依存関係インストール

## 型定義
- [x] `src/shared/types/session.ts` 作成
- [x] `src/shared/types/event.ts` 作成
- [x] `src/shared/constants/config.ts` 作成

## Main Process
- [x] `src/main/index.ts` 作成（Electronメインプロセス）
- [x] `src/main/storage/sessionManager.ts` 実装
- [x] `src/main/recorder/screenRecorder.ts` 実装
- [x] `src/main/recorder/eventCapture.ts` 実装（簡易版）
- [x] IPC通信ハンドラー実装

## Preload
- [x] `src/preload/index.ts` 作成（IPCブリッジ）

## Renderer Process
- [x] `src/renderer/App.tsx` 作成
- [x] `src/renderer/pages/RecordPage.tsx` 実装
- [x] `src/renderer/pages/FloatingWindow.tsx` 実装

## Testing
- [x] 録画開始→停止の動作確認
- [ ] クリック検知の動作確認（Phase 2で実装）
- [x] データ保存の確認
- [ ] 権限エラーハンドリング確認

## Documentation
- [x] notes.mdに実装メモ記録
