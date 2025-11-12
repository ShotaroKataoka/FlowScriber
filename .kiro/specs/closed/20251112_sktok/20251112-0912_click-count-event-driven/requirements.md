# Requirements: クリックカウントのEvent-driven実装（グローバルフック方式）

## Background & Context

### User Problems

**現在の問題**:
- 初回撮影: 正常
- 2回目撮影: クリックが2倍増える（1クリックで2増える）
- 3回目撮影: 3倍増える

**試行錯誤の経緯**:
1. 最初の実装: 録画ごとにマウスフック登録/解除
2. 問題発生: Tauriイベントリスナーの累積
3. 様々な修正を試みるも解決せず:
   - React Strict Mode無効化
   - シングルトンパターン
   - クリーンアップ待機
   - Promise処理の改善

**根本原因**:
- Tauriイベントリスナーが完全にクリーンアップされない
- マウスフックの登録/解除タイミングの問題
- React Strict Modeとの相性問題

### 最終的な解決策

**グローバルマウスフックを1つだけ保持し、録画状態で制御する**

**設計思想**:
- アプリ起動時に1つだけマウスフックを登録
- 録画中かどうかで保存/処理を制御
- アプリ終了時にクリーンアップ
- イベントリスナーの累積問題が完全に解消

**世界を獲るアプリのクオリティライン**:
- ✅ 確実性: バグがない方が重要
- ✅ シンプル: 保守しやすい
- ✅ パフォーマンス: クリック検知は軽量、問題なし
- ✅ ユーザー体験: 録画中のクリックカウントが正確に動作

## Objectives

クリックカウントを**Event-driven**で実装し、リアルタイム・効率的・バグのない仕組みにする。

**具体的な目標**:
1. グローバルマウスフックの実装
2. 録画状態による制御
3. イベントリスナー累積問題の完全解消
4. シンプルで確実な実装

## Scope

### In Scope

**実装**:
- アプリ起動時にグローバルマウスフック登録
- 録画状態による保存制御
- Rust側でクリック検知時にTauriイベントをemit
- フロントエンド側でイベントをlisten（1回だけ）
- ポーリングの削除

### Out of Scope

- クリック検知ロジックの変更
- UI表示の変更

## Design Decisions

### グローバルフック方式を選択した理由

1. **確実性**: イベントリスナー累積問題が完全に解消
2. **シンプル**: フックの登録/解除が1回だけ
3. **パフォーマンス**: クリック検知は軽量、常時動作でも問題なし
4. **保守性**: 理解しやすく、バグが入りにくい

### トレードオフ

**デメリット**:
- 常時マウスフックが動作（軽微なオーバーヘッド）

**メリット**:
- 確実な動作
- シンプルな実装
- バグのない体験

**結論**: メリットがデメリットを大きく上回る

## Detailed Requirements

### R1: グローバルClickDetectorの実装

**要件**:
- `AppState`にグローバルな`ClickDetector`を保持
- アプリ起動時に1回だけマウスフックを登録
- 録画状態を受け取り、録画中のみクリックを保存

**実装**:
```rust
pub struct ClickDetector {
    clicks: Arc<Mutex<Vec<ClickEvent>>>,
    is_recording: Arc<Mutex<bool>>,
    recording_start_time: Arc<Mutex<Option<f64>>>,
    app_handle: Option<AppHandle>,
}

impl ClickDetector {
    pub fn start_global_hook(&self) -> Result<()> {
        // 1回だけ呼ばれる
        // マウスフックを登録
        // is_recordingがtrueの時だけクリックを保存
    }
    
    pub fn start_recording(&self, start_time: f64) {
        *self.is_recording.lock().unwrap() = true;
        *self.recording_start_time.lock().unwrap() = Some(start_time);
        self.clicks.lock().unwrap().clear();
    }
    
    pub fn stop_recording(&self) -> Vec<ClickEvent> {
        *self.is_recording.lock().unwrap() = false;
        self.clicks.lock().unwrap().clone()
    }
}
```

### R2: SessionManagerの変更

**要件**:
- `start()`で`click_detector.start_recording()`を呼ぶ
- `stop()`で`click_detector.stop_recording()`を呼ぶ
- マウスフックの登録/解除は行わない

### R3: フロントエンドのイベントリスナー

**要件**:
- `App.tsx`でグローバルにイベントリスナーを1回だけ登録
- `RecordingScreen`では状態を受け取るだけ

## Success Criteria

- [ ] 1回目の録画: クリックカウントが正常
- [ ] 2回目の録画: クリックカウントが正常（2倍にならない）
- [ ] 3回目の録画: クリックカウントが正常
- [ ] パフォーマンスが向上している（polling廃止）
- [ ] コードがシンプルで理解しやすい

---
**Created**: 2025-11-12
**Updated**: 2025-11-12 (グローバルフック方式に変更)
