# Tasks: Select画面での手動スクリーンショット追加

## Phase 1: FrameExtractor拡張

- [x] extract_frame()メソッド追加
  - [x] 指定タイムスタンプのフレーム抽出
  - [x] 画像ファイルとして保存

## Phase 2: VideoPlayer拡張

- [x] get_current_time()メソッド追加
  - [x] 現在の再生位置を返す
- [x] Add Screenshotボタン追加
  - [x] 再生ボタンの隣に配置
  - [x] コールバック対応

## Phase 3: SelectView改修

- [x] add_screenshot()メソッド実装
  - [x] 現在の再生位置取得
  - [x] 別スレッドでフレーム抽出
- [x] _extract_and_add()メソッド実装
  - [x] フレーム抽出
  - [x] Screenshotオブジェクト作成
  - [x] session.screenshotsに追加
  - [x] タイムスタンプ順にソート
  - [x] SessionManagerで保存
  - [x] UI更新
- [x] _get_next_screenshot_id()メソッド実装
  - [x] 次のスクリーンショットID取得
- [x] refresh_screenshot_list()メソッド実装
  - [x] 一覧を再作成

## Phase 4: エラーハンドリング

- [x] フレーム抽出失敗時の処理
- [x] ファイル保存失敗時の処理

## Phase 5: 統合テスト

- [x] Select画面でスクリーンショット追加
- [x] 一覧に即座に表示
- [x] Export画面で表示確認
- [x] PowerPoint生成で確認
- [x] 再度開いて表示確認
