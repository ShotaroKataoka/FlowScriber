# Requirements: クリックタイミングと動画フレームの同期ズレ修正
**Related SPECs**: fix-click-frame-sync

## Background & Context

### User Problems

エクスポート時にクリックタイミングと動画フレームが約0.2秒ずれている。具体的には、クリックした瞬間より約0.2秒後のフレームが抽出されている。これはマーカー位置とスクショのマウス位置のズレで判明した。

### 根本原因

録画開始時のAVFoundation初期化遅延が原因：

```
タイムライン:
T=0.0s: SessionManager::start_with_settings()
  ├─ recording_start_time = SystemTime::now() ← クリック基準時刻
  ├─ recorder.start_with_settings_and_display()
  │   └─ Swift: stream?.startCapture() ← 非同期で開始
  └─ click_detector.start_recording(start_time) ← すぐに開始

T=0.2s: Swift側で実際に録画開始（AVFoundation初期化遅延）
T=1.0s: ユーザークリック → clicks.json に relative_time=1.0s
T=1.2s: 実際の動画フレーム（0.2s遅延）
```

**問題の本質**:
- クリックの`relative_time`基準: Rust側の`SystemTime::now()`（録画開始命令時）
- 動画フレームの基準: Swift側の最初のフレーム受信時刻
- この2つに約0.2秒の差がある

### 現在の実装の問題

Swift側の`frame_timestamps.json`は最初のフレームを基準0としているため、録画開始遅延を測定できない：

```swift
// ScreenRecorder.swift - StreamOutput
let currentTime = Date().timeIntervalSince1970
if recordingStartTime == 0.0 {
    recordingStartTime = currentTime  // 最初のフレーム受信時
}
let relativeTimestamp = currentTime - recordingStartTime
frameTimestamps.append(relativeTimestamp)  // 最初は常に0
```

### Related Issues

- フレーム抽出は`relative_time`を直接使用: `self.processor.extract_frame(video_path, click.relative_time, &output_path)`
- `relative_time`が0.2秒ずれていると、動画から抽出するフレームが0.2秒後のものになる

## Objectives

クリックタイミングと動画フレームを正確に同期させ、エクスポートしたPowerPointでマーカー位置とスクショのマウス位置が一致するようにする。

## Scope

### In Scope

- Swift側で録画開始命令時刻を受け取り、最初のフレーム受信時に遅延を計算
- `frame_timestamps.json`の最初の値に録画開始遅延を記録
- Rust側で`frame_timestamps.json`を読み込み、全クリックの`relative_time`を補正
- 補正後のclicks.jsonを保存

### Out of Scope

- クリック検出ロジックの変更
- フレーム抽出ロジックの変更
- UI表示の変更

## Detailed Requirements

### 1. Swift側の修正

**目的**: 録画開始命令時刻を受け取り、実際の録画開始遅延を測定

**変更箇所**:
- `ScreenRecorderBridge.swift`: FFI関数に`start_time`パラメータを追加
- `ScreenRecorder.swift`: 
  - `init`で`rustStartTime`を受け取る
  - `StreamOutput`で最初のフレーム受信時に遅延を計算
  - `frameTimestamps`の最初の値が遅延時刻になる

**実装の背景**:
- Rust側の`recording_start_time`（録画開始命令時）とSwift側の最初のフレーム受信時刻の差分が録画開始遅延
- この遅延を`frame_timestamps.json`に記録することで、後から検証可能

### 2. Rust側の修正

**目的**: `frame_timestamps.json`を読み込み、クリックタイムスタンプを補正

**変更箇所**:
- `session_manager.rs::stop()`: 
  - `frame_timestamps.json`を読み込み
  - 最初のフレーム時刻（録画開始遅延）を取得
  - 全クリックの`relative_time`から遅延分を引く
  - 補正済みclicks.jsonを保存

**実装の背景**:
- クリックの`relative_time`は録画開始命令時を基準0としている
- 動画フレームは実際の録画開始時を基準0としている
- この差分を補正することで同期を実現

### 3. エラーハンドリング

**ケース1**: `frame_timestamps.json`が存在しない
- 警告ログを出力し、補正をスキップ（後方互換性）

**ケース2**: `frame_timestamps.json`が空
- エラーとして扱い、録画失敗として処理

**ケース3**: 遅延が異常値（例: 1秒以上）
- 警告ログを出力するが、補正は実行

## Completion Criteria

- クリックタイミングと抽出フレームが正確に同期する
- エクスポートしたPowerPointでマーカー位置とスクショのマウス位置が一致する
- `frame_timestamps.json`の最初の値に録画開始遅延が記録される
- 既存のセッション（`frame_timestamps.json`がない）でもエラーにならない

---
**Created**: 2025-11-14
