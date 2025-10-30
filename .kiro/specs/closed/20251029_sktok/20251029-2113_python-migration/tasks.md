# Tasks: Python移行実装タスク

## Phase 1: 環境構築とクリーンアップ

- [x] Electronファイルの削除（src/, dist/, node_modules/）
- [x] package.json, package-lock.json削除
- [x] Pythonプロジェクト構造作成
- [x] requirements.txt作成
- [x] .gitignore更新（Python用）
- [x] 仮想環境セットアップ

## Phase 2: コア機能実装

### 録画機能
- [x] screen_recorder.py実装
- [x] 画面キャプチャ（mss使用）
- [x] 動画エンコード（cv2.VideoWriter）
- [x] 録画開始/停止機能
- [x] 経過時間計測

### クリック検知
- [x] event_capture.py実装
- [x] pynputでクリック検知
- [x] イベント記録（timestamp, x, y）
- [x] ダブルクリック判定

### データ管理
- [x] session_manager.py実装
- [x] セッションディレクトリ作成
- [x] session.json保存/読み込み
- [x] events.json保存/読み込み

## Phase 3: 処理機能実装

- [x] frame_extractor.py実装
- [x] 動画からフレーム抽出
- [x] タイムスタンプ指定抽出
- [x] PNG保存
- [ ] ppt_generator.py実装
- [ ] PowerPoint生成
- [ ] 16:9スライド設定
- [ ] 画像配置

## Phase 3.5: 権限チェック

- [x] permissions.py実装
- [x] 画面録画権限チェック
- [x] アクセシビリティ権限チェック
- [x] システム設定画面を開く機能
- [x] コア機能テスト成功

## Phase 4: GUI実装

### 基本構造
- [ ] main.py作成
- [ ] app.py（メインウィンドウ）
- [ ] CustomTkinterセットアップ
- [ ] ビュー切り替え機構

### 録画画面
- [ ] record_view.py実装
- [ ] 録画開始/停止ボタン
- [ ] 経過時間表示
- [ ] 状態インジケーター

### 編集画面
- [ ] edit_view.py実装
- [ ] 画像グリッド表示
- [ ] チェックボックス実装
- [ ] PowerPoint生成ボタン

## Phase 5: 統合とテスト

- [ ] 録画→抽出→編集→生成の一連フロー確認
- [ ] エラーハンドリング実装
- [ ] 権限チェック実装
- [ ] ディスク容量チェック
- [ ] 実機テスト

## Phase 6: ドキュメント

- [ ] README.md更新
- [ ] 使い方ドキュメント
- [ ] インストール手順
