# Requirements: タイムライン機能統合

**Related SPECs**: 
- 20251108-1404_migration-master-plan (Phase 3 - 小SPEC-13)
- 20251109-1706_frame-display-integration (前提)
- 20251109-1806_hotfix-file-path-support (前提)

## Background & Context

### Current Status
**完了**:
- ✅ フレーム表示（小SPEC-12）
- ✅ ファイルパス方式（Hotfix-1）
- ✅ サムネイル画像表示

**未実装**:
- ❌ 動画プレビュー（モック🎬）
- ❌ シークバー連動（モック）
- ❌ 再生/一時停止（モック）
- ❌ 再生速度調整

### User Problems
動画プレビューがないため、フレームの内容を確認しにくい。

## Objectives

動画プレビューとタイムライン機能を実装し、直感的なフレーム選択を可能にする。

## Scope

### In Scope
1. 動画パス取得
2. 動画プレビュー表示
3. シークバー連動
4. 再生/一時停止
5. 再生速度調整（0.25x, 0.5x, 1x, 1.5x, 2x）

### Out of Scope
- フレーム編集機能（小SPEC-14）
- Export機能（小SPEC-15）

## Detailed Requirements

### R1: 動画パス取得

**背景**: 現在はフレーム情報のみ返している

**要件**:
- process_session_framesで動画パスも返す
- または、別コマンドで動画パスを取得

**実装**:
```rust
pub struct SessionFramesResult {
    pub video_path: PathBuf,
    pub frames: Vec<FrameInfo>,
}
```

### R2: 動画プレビュー表示

**背景**: 現在は絵文字🎬のモック

**要件**:
- HTML5 `<video>`タグで動画表示
- `convertFileSrc(videoPath)`でパス変換
- アスペクト比維持

**実装**:
```tsx
<video 
  ref={videoRef}
  src={convertFileSrc(videoPath)}
  className="w-full h-full object-contain"
/>
```

### R3: シークバー連動

**背景**: シークバーは実装済み、動画と連動していない

**要件**:
- シークバー操作で動画の位置を変更
- 動画の位置変更でシークバーを更新
- 0.1秒精度

**実装**:
```tsx
const handleSeek = (time: number) => {
  if (videoRef.current) {
    videoRef.current.currentTime = time;
  }
  setCurrentTime(time);
};
```

### R4: 再生/一時停止

**背景**: ボタンは実装済み、動作していない

**要件**:
- 再生ボタンで動画を再生
- 一時停止ボタンで動画を停止
- 状態同期

**実装**:
```tsx
const handlePlayPause = () => {
  if (videoRef.current) {
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  }
};
```

### R5: 再生速度調整

**背景**: ユーザー要望

**要件**:
- 再生速度選択UI（0.25x, 0.5x, 1x, 1.5x, 2x）
- 動画の再生速度を変更

**実装**:
```tsx
const handleSpeedChange = (speed: number) => {
  if (videoRef.current) {
    videoRef.current.playbackRate = speed;
  }
  setPlaybackSpeed(speed);
};
```

## Success Criteria

- [ ] 動画が表示される
- [ ] シークバーで動画の位置を変更できる
- [ ] 再生/一時停止が動作する
- [ ] 再生速度を変更できる
- [ ] フレームクリックで動画がシークする

## Technical Constraints

### パフォーマンス
- 動画ファイルサイズ: 数MB〜数十MB
- ファイルパス方式で問題なし

---
**Created**: 2025-11-09
