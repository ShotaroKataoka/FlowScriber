# Tasks: GUI実装タスク

## Phase 1: 基本構造

- [x] main.py作成（エントリーポイント）
- [x] app.py作成（メインウィンドウ）
- [x] カラーパレット定義
- [x] フォント設定
- [x] ウィンドウ基本設定

## Phase 2: 録画画面

- [x] record_view.py作成
- [x] RecordButton実装
  - [x] 円形ボタン
  - [x] 録画開始/停止切り替え
  - [x] ホバーエフェクト
- [x] Timer実装
  - [x] 経過時間表示
  - [x] リアルタイム更新
- [x] ClickCounter実装
  - [x] クリック数表示
  - [x] カウンターアニメーション
- [x] StatusLabel実装
- [x] レイアウト調整

## Phase 3: 録画機能統合

- [x] 録画開始処理
  - [x] 権限チェック
  - [x] セッション作成
  - [x] 録画スレッド開始
  - [x] クリック検知開始
- [x] 録画停止処理
  - [x] 録画停止
  - [x] クリック検知停止
  - [x] フレーム抽出
  - [x] プログレスバー表示
- [x] 編集画面への遷移

## Phase 4: 編集画面

- [x] edit_view.py作成
- [x] StatsBar実装
  - [x] 選択数/総数表示
- [x] ImageCard実装
  - [x] サムネイル表示
  - [x] チェックボックス
  - [x] タイムスタンプ
  - [x] ホバーエフェクト
- [x] ImageGrid実装
  - [x] グリッドレイアウト
  - [x] スクロール対応
- [x] ActionBar実装
  - [x] PowerPoint生成ボタン
  - [x] 新規録画ボタン

## Phase 5: PowerPoint生成統合

- [x] PowerPoint生成処理
  - [x] 選択画像の取得
  - [x] PPTGenerator呼び出し
  - [x] ローディング表示
  - [x] 完了メッセージ
- [x] 保存先表示
- [x] エラーハンドリング

## Phase 6: Python 3.12対応

- [x] Python 3.13互換性問題解決
- [x] サムネイル表示修正
