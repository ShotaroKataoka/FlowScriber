# Requirements: Open Exported PowerPoint
**Related SPECs**: open-exported-pptx

## Background & Context

### User Problems

**現在の動作**:
- PowerPoint exportが成功しても、ファイルの場所がわからない
- ユーザーはFinderで探す必要がある
- すぐに確認したいのに手間がかかる

### Related Issues

- Export成功のToast通知は表示される
- しかし、ファイルを開く手段がない

## Objectives

1. **Export後にすぐ開ける**
   - Toast通知に「Open」ボタンを追加
   - クリックでPowerPointを開く

2. **邪魔にならない**
   - 常時表示ではなく、Export成功時のみ
   - Toast通知の拡張で実現

## Scope

### In Scope

- Tauri: `open_file`コマンドの追加
- React: Toast通知にボタンを追加
- `useExport.ts`の修正

### Out of Scope

- 自動で開く機能（ユーザーの選択を尊重）
- 常時表示のボタン（邪魔になる）

## Detailed Requirements

### R1: Tauriコマンド追加

**要件**:
- `open_file(path: String)`コマンドを追加
- `open`クレートを使用してファイルを開く

### R2: Toast通知にボタン追加

**要件**:
- Export成功時のToastにボタンを追加
- ボタンクリックで`open_file`を呼び出す

---
**Created**: 2025-11-12
