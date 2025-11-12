# Report: フレーム表示統合

**SPEC**: 20251109-1706_frame-display-integration  
**Related**: 20251108-1404_migration-master-plan (Phase 3 - 小SPEC-12)  
**Status**: ✅ Completed  
**Completed**: 2025-11-09

---

## 概要

バックエンド（Rust/Tauri）とフロントエンド（React/TypeScript）を統合し、録画後のフレーム表示を実現。

---

## 実装内容

### 1. sessionId受け渡し修正
**問題**: TimelineCanvasがsessionIdを受け取れていなかった

**修正**:
- App.tsxでsessionId状態管理
- RecordingScreen → App.tsx（onStop経由）
- App.tsx → TimelineCanvas（props経由）

### 2. stopSession戻り値修正
**問題**: `stop_session`は`SessionResult`オブジェクトを返すが、TypeScriptでは`string`として扱っていた

**修正**:
```typescript
const result = await invoke<{ session_id: string }>('stop_session');
const id = result.session_id;
```

### 3. useFrames型修正
**問題**: Rustは`Vec<FrameInfo>`を直接返すが、TypeScriptでは`{ frames: [...] }`を期待

**修正**:
```typescript
const result = await invoke<FrameInfo[]>('process_session_frames', {
  sessionId: sessionId,
});
```

### 4. Base64サムネイル実装
**問題**: Tauriの`asset://`プロトコルで画像が表示されない

**試行錯誤**:
1. `assetProtocol`スコープ追加 → 失敗
2. Base64エンコード方式 → **成功**

**実装**:
- VideoProcessor: サムネイルをbase64エンコード
- FrameInfo: `thumbnail_path` → `thumbnail_base64`
- useFrames: `convertFileSrc`削除、base64を直接使用
- 依存関係: `base64 = "0.22"` 追加

### 5. 画像表示実装
**修正**: TimelineCanvasで絵文字📸を実画像に置き換え

```tsx
<img 
  src={frame.thumbnail} 
  alt={`Frame ${index + 1}`}
  className="w-full h-full object-cover"
/>
```

---

## 成果

### 動作確認
- ✅ 録画開始→停止が動作
- ✅ フレーム一覧が表示される
- ✅ サムネイル画像が表示される（base64）
- ✅ 最近傍フレームハイライトが動作（オレンジ枠）

### コード品質
- ✅ 型安全性確保
- ✅ エラーハンドリング実装
- ✅ 3-Layer Architecture準拠

---

## 技術的判断

### Base64方式の採用

**理由**:
- Tauriの`asset://`プロトコルで`.flowscriber`ディレクトリがブロック
- ファイルシステムパーミッション設定が複雑
- Base64は実装がシンプル

**トレードオフ**:
- ✅ 実装が簡単
- ✅ パーミッション不要
- ❌ メモリ使用量増加
- ❌ 転送サイズ増加
- ❌ スケーラビリティ懸念

**スケーラビリティ**:
- 100枚: 1-1.3MB（問題なし）
- 1000枚: 10-13MB（懸念あり）

---

## 既知の問題

### 1. 画質が低い
- サムネイルサイズ: 160x90
- 原因: VideoProcessorの設定
- 対応: 小SPEC-14で改善可能

### 2. Base64方式のスケーラビリティ
- 1000枚以上で問題の可能性
- 対応: 小SPEC-18（PoC）で代替方式検討
  - Option 1: Asset Protocol修正
  - Option 2: HTTP Server
  - Option 3: Custom Protocol

### 3. クリックカウントが2倍
- 原因: 未調査
- 対応: 別途調査が必要

---

## 次のステップ

Phase 3の次の小SPEC:
- **小SPEC-13**: タイムライン機能統合（動画プレビュー、シークバー連動）

---

## 所要時間

**想定**: 2-3時間  
**実績**: 約2時間

---
**Created**: 2025-11-09
