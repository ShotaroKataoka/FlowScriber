# Tasks: Dynamic Display Resolution for Marker Calculation

## Implementation Checklist

### Core Implementation
- [x] `load_clicks()`の戻り値を変更して解像度も返すようにする
- [x] session.jsonから`recording_display_width`と`recording_display_height`を読み込む
- [x] `generate()`で解像度を取得し、マーカー計算に使用
- [x] `generate_marker_xml()`のシグネチャを更新（解像度パラメータ追加）
- [x] マーカー位置計算ロジックを解像度ベースに変更

### Testing
- [ ] 異なる解像度のディスプレイで録画してテスト
- [ ] 解像度情報がないセッションでのフォールバック動作を確認
- [ ] マーカー位置が正確に配置されることを確認

### Documentation
- [ ] notes.mdに実装内容を記録

---
**Created**: 2025-11-14
