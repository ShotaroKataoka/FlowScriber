# Tasks: クリックオフセット自動調整機能

## Phase 1: CalibrationDialog作成

- [ ] CalibrationDialog基本構造
- [ ] ストップウォッチ表示
- [ ] 説明文
- [ ] Start Calibrationボタン

## Phase 2: ストップウォッチ動作実装

- [ ] start_calibration()
- [ ] update_stopwatch()（10ms間隔）
- [ ] on_stopwatch_click()
- [ ] クリック時刻記録

## Phase 3: オフセット計算と結果表示

- [ ] オフセット計算
- [ ] show_results()
- [ ] 結果フレーム表示
  - [ ] Target表示
  - [ ] Clicked表示
  - [ ] Offset表示

## Phase 4: アクションボタン実装

- [ ] Apply Offsetボタン
- [ ] apply_offset()
- [ ] Try Againボタン
- [ ] reset()

## Phase 5: SettingsDialog統合

- [ ] Auto Calibrateボタン追加
- [ ] show_calibration()
- [ ] on_calibration_complete()
- [ ] スライダーに反映

## Phase 6: UI調整

- [ ] ストップウォッチのフォントサイズ
- [ ] レイアウト調整
- [ ] 色調整

## Phase 7: エラーハンドリング

- [ ] タイムアウト処理
- [ ] 例外処理

## Phase 8: 統合テスト

- [ ] キャリブレーション動作確認
- [ ] オフセット計算確認
- [ ] Apply Offset確認
- [ ] Try Again確認
- [ ] Settings画面への反映確認
