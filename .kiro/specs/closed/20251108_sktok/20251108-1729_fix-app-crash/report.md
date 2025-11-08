# Report: アプリクラッシュ問題の修正

**SPEC**: 20251108-1729_fix-app-crash  
**Status**: ✅ Completed  
**Date**: 2025-11-08

## Summary

macOSでキーボード入力時にアプリがクラッシュする問題を、rdevからmouceへの移行により完全に解決しました。

## Problem

- セッション録画中にキーボード入力するとアプリがクラッシュ
- クラッシュ原因: rdevがキーボードイベント処理時に`TSMGetInputSourceProperty`（メインスレッド専用API）を別スレッドから呼び出し

## Solution Attempts

### 1. rdev 0.5.3へのアップデート
- **結果**: 失敗
- **理由**: PR #147の修正では不十分

### 2. キーボードイベントのフィルタリング
- **結果**: 失敗
- **理由**: rdev内部で既にAPIが呼び出されている

### 3. mouceへの移行（最終解決策）
- **結果**: 成功 ✅
- **理由**: マウス専用ライブラリでキーボードイベント処理なし

## Implementation

### Changes

**Cargo.toml**:
```toml
# Before
rdev = "0.5.3"

# After
mouce = "0.3.0"
```

**click_detector.rs**:
- 完全書き換え
- mouceのAPIに移行
- `Mouse::new()`, `mouse.hook()`, `mouse.get_position()`

### Benefits

- ✅ クラッシュ完全解決
- ✅ クロスプラットフォーム対応維持（Windows, macOS, Linux）
- ✅ シンプルなAPI
- ✅ キーボードイベント処理なし = 安定性向上

## Test Results

### Session: session_20251108_175259

- **Video**: 474KB ✅
- **Clicks**: 3クリック記録 ✅
- **Thumbnails**: 6ファイル（フレーム3 + サムネイル3）✅
- **Crash**: なし ✅

### Verified

- [x] キーボード入力中もクラッシュなし
- [x] セッション録画正常動作
- [x] クリック検知正常動作
- [x] 動画録画正常動作
- [x] サムネイル生成正常動作

## Lessons Learned

1. **根本原因の理解が重要**: rdevの内部実装を理解することで、フィルタリングでは解決できないと判断
2. **ライブラリ選択の重要性**: マウス専用ライブラリを選択することで、不要な機能（キーボード処理）を排除
3. **段階的なアプローチ**: 複数の解決策を試し、最適な方法を見つけた

## Commits

1. `04ea1d5` - rdev 0.5.3へのアップデート
2. `bd1921e` - キーボードイベントフィルタリング
3. `b12f689` - mouceへの移行（最終解決）

## Conclusion

rdevからmouceへの移行により、macOSでのクラッシュ問題を完全に解決しました。クロスプラットフォーム対応を維持しながら、より安定した実装を実現しました。

---
**Completed**: 2025-11-08 17:53
