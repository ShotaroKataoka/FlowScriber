# Notes: GUI実装開発ログ

## 2025-10-29 21:29 - SPEC作成

### デザインコンセプト
ユーザーが使っていてテンションが上がる、モダンでおしゃれなUIを目指す。

### 参考
- macOS Big Sur以降のシステムUI
- Figma、Notion、Linearのモダンアプリ
- iOS/iPadOSのデザイン言語

### 技術選定
- CustomTkinter: ダークモード対応、モダンなウィジェット
- SF Pro フォント: macOS標準、美しい
- アニメーション: after()で実装

### 実装方針
1. まず基本構造を作る
2. 録画画面から実装
3. 編集画面を実装
4. アニメーションで仕上げ


## 2025-10-29 22:16 - Python 3.13互換性問題

### 問題
Python 3.13でPillow/Tkinterの画像表示が動作しない。
エラー: `TypeError: bad argument type for built-in operation`

### 原因
Python 3.13とPillow/ImageTkの互換性問題。
CustomTkinterが内部でImageTk.PhotoImageを使用しているが、Python 3.13では動作しない。

### 解決策
Python 3.12にダウングレードする。

### 参考
- https://github.com/python-pillow/Pillow/issues/8296
- Python 3.13はまだ新しすぎて、多くのライブラリが対応していない
