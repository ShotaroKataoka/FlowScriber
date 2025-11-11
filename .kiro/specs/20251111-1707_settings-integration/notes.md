# Notes: Settings Integration

## Log

### [2025-11-11 20:25] Frame Rate/Quality設定削除

**判断**:
FlowScriberのユースケースでは、FPSや画質調整は不要。
- 動画として見るわけではない
- クリック検出には30fpsで十分
- 高FPSは無駄にファイルサイズを増やすだけ

**実施**:
Frame Rate/Quality関連のコミットをrevert。
Save Location機能のみ保持。

**保持した機能**:
1. Save Location設定
2. Recent Projects即時反映
3. useCallback安定化

**結果**:
- シンプルなコード
- ユーザーが迷わない
- 十分な品質（デフォルト設定）

---
**Created**: 2025-11-11
