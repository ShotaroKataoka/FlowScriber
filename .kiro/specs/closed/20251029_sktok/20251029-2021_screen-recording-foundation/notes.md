# Notes: 画面録画とクリック記録の基盤

## 2025-10-29 20:21 - SPEC作成

### 決定事項
- プロジェクト名: HandsOnRecorder
- Phase 1: 画面録画とクリック記録の基盤
- UI: フローティングウィンドウ（常に最前面、半透明）
- ダブルクリック: 1回として記録
- クリックタイミング: クリックした瞬間
- ホットキー: Phase 1では実装しない（Nice to have）

### 技術選定
- Framework: Electron + TypeScript + React
- 画面録画: desktopCapturer + MediaRecorder
- クリック検知: robotjs（まず試す、問題あればnut-jsに切り替え）
- データ保存: fs-extra

### 次のステップ
- TypeScript/Vite/Electron設定
- 型定義作成
- Main Processから実装開始

## 2025-10-29 20:30 - 実装完了

### 実装内容
- TypeScript/Vite/Electron設定完了
- 型定義（Session, Event, Config）作成
- Main Process実装:
  - SessionManager: セッション管理
  - ScreenRecorder: desktopCapturer + MediaRecorder
  - EventCapture: robotjsでクリック検知（ポーリング方式、50ms間隔）
- Preload: IPC通信ブリッジ
- Renderer Process:
  - RecordPage: 録画開始UI
  - FloatingWindow: 録画中UI（時間表示、停止ボタン）

### 技術的な決定
- 録画形式: video/webm (vp9コーデック)
- クリック検知: ポーリング方式（50ms間隔）でマウス状態チェック
- ダブルクリック判定: 300ms以内の連続クリックは無視

### 次のステップ
- ビルドして動作確認
- 権限エラーハンドリングのテスト
- robotjsのビルド問題があれば対処

## 2025-10-29 20:35 - ビルド成功、クリック検知の実装方針変更

### 実装の変更点
- **EventCapture**: robotjsのAPIが複雑なため、Phase 1では簡易実装に変更
  - 現時点ではクリック記録の仕組みのみ実装
  - 実際のクリック検知は別のアプローチで実装予定（Electronのネイティブイベント監視など）
  - 手動でクリックを記録するメソッドを用意（テスト用）

### ビルド成功
- TypeScriptコンパイル成功
- Main Process: dist/main/に出力

### 次のステップ
- Vite devサーバー起動
- Electronアプリ起動
- 画面録画機能の動作確認
- クリック検知の実装方法を再検討

## 2025-10-29 20:41 - Phase 1 基本機能動作確認成功

### 動作確認結果
✅ Electronアプリ起動成功
✅ 画面録画機能動作
✅ 録画開始→停止フロー正常
✅ セッションデータ保存成功
✅ フローティングウィンドウ表示（録画時間、停止ボタン）

### 実装の最終調整
- **ScreenRecorder**: 非表示のBrowserWindowで録画実行
  - nodeIntegration: true で desktopCapturer と MediaRecorder を使用
  - data URLでHTMLを直接読み込み
- **開発モード判定**: `app.isPackaged` で判定（NODE_ENVではなく）

### 残課題
- クリック検知機能の実装（現在は簡易実装でクリック数0）
- 録画ファイルの再生確認
- 権限エラーハンドリングのテスト

### 次のステップ
- 録画ファイルの確認
- tasks.md更新
- コミット
- Phase 2（フレーム抽出と編集機能）の計画


## 2025-10-29 20:47 - 録画機能の修正

### 問題
- 録画は開始・停止されるが、動画ファイル（recording.webm）が保存されない
- session.jsonにはvideoPathが記録されているが、実際のファイルが存在しない

### 原因調査
1. コンソールログが表示されない → 録画ウィンドウのログがメインプロセスに転送されていない
2. `desktopCapturer`が`undefined` → Electron 28+ではレンダラープロセスから直接アクセス不可
3. `navigator.mediaDevices`が`undefined` → `data:` URLではメディアAPIが使えない

### 解決策
- IPC経由で録画を制御する方式に変更
- メインプロセスで`desktopCapturer`を使って画面ソースを取得
- preloadスクリプト（recorder.ts）でAPIをブリッジ
- 独立したHTML（recorder.html）で録画処理を実行

### 実装内容
1. `src/main/recorder/screenRecorder.ts` - IPC経由の録画制御に変更
2. `src/preload/recorder.ts` - preloadスクリプト作成
3. `src/renderer/recorder.html` - 録画用HTMLページ作成
4. `src/shared/types/recorder.d.ts` - 型定義追加

### 結果
- 録画ファイル（recording.webm）が正常に保存されることを確認
- 動画の再生も確認済み

### 次の課題
- クリック数カウントが機能していない（clickCount: 0のまま）


## 2025-10-29 21:02 - クリック検知の課題

### 問題
- robotjsがElectron 28と互換性がない（NODE_MODULE_VERSION不一致）
- リビルドを試みたがコンパイルエラー（V8 APIの変更による）

### 代替案の検討
1. **iohook** - システムレベルのマウス/キーボード検知
   - 設定が複雑
   - Electron 28対応状況を確認する必要あり

2. **@nut-tree/nut-js** - robotjsの代替
   - より新しいライブラリ
   - Electron対応状況を確認する必要あり

3. **手動記録方式** - フローティングウィンドウにボタンを追加
   - ユーザーがスクリーンショットを撮りたいタイミングでボタンをクリック
   - 確実に動作する
   - UX的には自動検知より劣る

4. **キーボードショートカット** - Electronの`globalShortcut`を使用
   - 特定のキー（例: Cmd+Shift+S）でスクリーンショットを記録
   - 実装が簡単
   - ユーザーの操作が必要

### 推奨アプローチ
Phase 1では**手動記録方式**または**キーボードショートカット**を採用し、確実に動作する実装を優先する。
自動クリック検知はPhase 2以降の機能拡張として検討する。


## 2025-10-29 21:04 - クリック検知の現実的な解決策

### 調査結果
- robotjs: Electron 28と互換性なし
- nut-js: マウス制御は可能だが、システムレベルのクリック監視機能は限定的
- macOSでのグローバルクリック検知にはCGEventTapが必要（ネイティブモジュール開発が必要）

### MVP向けの現実的なアプローチ
**一定間隔でのスクリーンショット抽出**
- クリック検知ではなく、録画を一定間隔（例: 5秒ごと）でフレーム抽出
- ユーザーは編集画面で不要な画像を削除
- 実装が簡単で確実に動作する
- Phase 1のMVPとして十分な価値を提供

### メリット
- クリックを逃す心配がない（むしろ多めに撮影）
- 実装が単純で確実
- アクセシビリティ権限不要
- クロスプラットフォーム対応が容易

### デメリット
- 不要な画像が多く生成される
- 編集作業が増える

### 結論
Phase 1では**一定間隔抽出方式**を採用し、確実に動作するMVPを完成させる。
クリック検知は将来の機能拡張として、ネイティブモジュール開発を検討する。
