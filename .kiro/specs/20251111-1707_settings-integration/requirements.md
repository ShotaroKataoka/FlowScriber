# Requirements: Settings Integration

**Related SPECs**: settings-integration

## Background & Context

### User Problems

Settings Modalで設定を変更できますが、実際の録画処理に反映されていません。
- Frame Rate設定 → ffmpegに未反映
- Quality設定 → ffmpegに未反映
- Save Location設定 → 録画ファイル保存先に未反映

### Related Issues

- ユーザーが設定を変更しても効果がない
- 設定UIが「飾り」になっている
- 世界水準のアプリとして不完全

## Objectives

設定値を実際の録画処理に反映させる。

## Scope

### In Scope

1. **Frame Rate統合**
   - Tauri Storeから設定を読み込み
   - ffmpegの`-r`オプションに反映

2. **Quality統合**
   - Tauri Storeから設定を読み込み
   - ffmpegの品質オプションに反映
   - High: `-crf 18 -preset slow`
   - Medium: `-crf 23 -preset medium`
   - Low: `-crf 28 -preset fast`

3. **Save Location統合**
   - Tauri Storeから設定を読み込み
   - 録画ファイルの保存先に反映
   - デフォルト: `~/Movies/FlowScriber`

### Out of Scope

- 新しい設定項目の追加
- 設定UIの変更
- リアルタイムプレビュー

## Detailed Requirements

### 1. Rust側でTauri Storeを読み込む

**課題**: 
- 現在、Rust側は固定値を使用
- Tauri Storeの値を読み込む必要がある

**解決策**:
- `start_recording`コマンドで設定を引数として受け取る
- または、Rust側でStoreを直接読み込む

### 2. Frame Rate反映

**現在のffmpegコマンド**:
```bash
ffmpeg -f avfoundation -i "1:0" -r 30 output.mp4
```

**変更後**:
```bash
ffmpeg -f avfoundation -i "1:0" -r {frameRate} output.mp4
```

### 3. Quality反映

**現在**: 品質オプションなし

**変更後**:
```bash
# High
ffmpeg ... -c:v libx264 -crf 18 -preset slow ...

# Medium
ffmpeg ... -c:v libx264 -crf 23 -preset medium ...

# Low
ffmpeg ... -c:v libx264 -crf 28 -preset fast ...
```

### 4. Save Location反映

**現在**: `~/Movies/FlowScriber/` 固定

**変更後**: 設定値を使用

**注意点**:
- パスの展開（`~` → 実際のホームディレクトリ）
- ディレクトリが存在しない場合は作成

## Design Principles

### シンプルな実装
- 過度な抽象化を避ける
- 設定値を直接ffmpegコマンドに反映

### エラーハンドリング
- 設定が読み込めない場合はデフォルト値を使用
- ユーザーにエラーを通知

---
**Created**: 2025-11-11
