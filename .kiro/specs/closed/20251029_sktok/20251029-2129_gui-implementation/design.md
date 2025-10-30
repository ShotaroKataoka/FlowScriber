# Design: モダンGUI実装設計

## アーキテクチャ

### コンポーネント構成
```
App (メインウィンドウ)
├── RecordView (録画画面)
│   ├── RecordButton (録画ボタン)
│   ├── Timer (経過時間)
│   ├── ClickCounter (クリック数)
│   └── StatusLabel (ステータス)
└── EditView (編集画面)
    ├── StatsBar (統計情報)
    ├── ImageGrid (画像グリッド)
    │   └── ImageCard (画像カード) × N
    └── ActionBar (アクションバー)
```

## カラーパレット

```python
COLORS = {
    'bg_primary': '#1a1a1a',      # メイン背景
    'bg_secondary': '#2a2a2a',    # カード背景
    'bg_tertiary': '#3a3a3a',     # ホバー背景
    
    'text_primary': '#ffffff',     # メインテキスト
    'text_secondary': '#a0a0a0',   # サブテキスト
    
    'accent_blue': '#007aff',      # アクションボタン
    'accent_red': '#ff3b30',       # 録画ボタン
    'accent_green': '#34c759',     # 選択状態
    
    'border': '#404040',           # 境界線
    'shadow': 'rgba(0,0,0,0.3)',   # シャドウ
}
```

## コンポーネント設計

### 1. RecordView（録画画面）

```python
class RecordView(ctk.CTkFrame):
    def __init__(self):
        # 中央配置レイアウト
        # - RecordButton: 200x200px円形
        # - Timer: 48px フォント
        # - ClickCounter: 24px フォント
        # - StatusLabel: 18px フォント
        
    def start_recording(self):
        # 録画開始
        # - ボタンアニメーション開始
        # - タイマー更新開始
        
    def stop_recording(self):
        # 録画停止
        # - プログレスバー表示
        # - フレーム抽出
        # - 編集画面に遷移
```

#### RecordButton
```python
class RecordButton(ctk.CTkButton):
    # 円形ボタン
    # 通常: 赤色、"●"アイコン
    # 録画中: 脈打つアニメーション
    # ホバー: 明るくなる
    
    def pulse_animation(self):
        # 0.8秒周期で拡大縮小
```

### 2. EditView（編集画面）

```python
class EditView(ctk.CTkFrame):
    def __init__(self, session):
        # レイアウト
        # - StatsBar: 上部固定
        # - ImageGrid: スクロール可能
        # - ActionBar: 下部固定
        
    def toggle_selection(self, screenshot_id):
        # 選択状態切り替え
        # - カードの枠線変更
        # - 統計情報更新
        
    def generate_ppt(self):
        # PowerPoint生成
        # - ローディング表示
        # - 生成処理
        # - 完了メッセージ
```

#### ImageCard
```python
class ImageCard(ctk.CTkFrame):
    # カード型レイアウト
    # - サムネイル画像
    # - チェックボックス（左上）
    # - タイムスタンプ（下部）
    
    # サイズ: 250x200px
    # 角丸: 12px
    # シャドウ: あり
    
    def on_hover(self):
        # ホバー時: scale(1.05)
        
    def on_click(self):
        # クリック時: 選択切り替え
```

## アニメーション実装

### 脈打つアニメーション（録画ボタン）
```python
def pulse_animation(self):
    # 0.8秒周期
    # scale: 1.0 → 1.1 → 1.0
    # opacity: 1.0 → 0.8 → 1.0
```

### フェードイン/アウト（画面遷移）
```python
def fade_transition(from_view, to_view):
    # 300ms
    # from_view: opacity 1.0 → 0.0
    # to_view: opacity 0.0 → 1.0
```

### カウンターアニメーション
```python
def counter_update(old_value, new_value):
    # 数字がポップアップ
    # scale: 1.0 → 1.3 → 1.0
    # duration: 200ms
```

## レイアウト設計

### 録画画面
```
┌────────────────────────────────────┐
│                                    │
│          HandsOnRecorder           │
│                                    │
│                                    │
│              ┌─────┐               │
│              │  ●  │               │
│              │ REC │               │
│              └─────┘               │
│                                    │
│             00:00:00               │
│                                    │
│          📍 Clicks: 0              │
│                                    │
│            ⚫ Ready                │
│                                    │
└────────────────────────────────────┘
```

### 編集画面
```
┌────────────────────────────────────┐
│  Selected: 9 / 9                   │
├────────────────────────────────────┤
│  ┌───────┐ ┌───────┐ ┌───────┐   │
│  │ ✓     │ │ ✓     │ │       │   │
│  │ [IMG] │ │ [IMG] │ │ [IMG] │   │
│  │ 00:05 │ │ 00:12 │ │ 00:18 │   │
│  └───────┘ └───────┘ └───────┘   │
│  ┌───────┐ ┌───────┐              │
│  │ ✓     │ │ ✓     │              │
│  │ [IMG] │ │ [IMG] │              │
│  │ 00:25 │ │ 00:32 │              │
│  └───────┘ └───────┘              │
├────────────────────────────────────┤
│  [Generate PowerPoint] [New]       │
└────────────────────────────────────┘
```

## 技術実装

### CustomTkinter設定
```python
ctk.set_appearance_mode("dark")
ctk.set_default_color_theme("blue")
```

### フォント設定
```python
FONTS = {
    'title': ('SF Pro Display', 32, 'bold'),
    'timer': ('SF Mono', 48, 'bold'),
    'body': ('SF Pro Text', 16),
    'small': ('SF Pro Text', 14),
}
```

### スレッド管理
- 録画処理: 別スレッド
- タイマー更新: after()で定期実行
- フレーム抽出: 別スレッド + プログレスバー

## エラーハンドリング

### エラーダイアログ
```python
def show_error(title, message):
    # モーダルダイアログ
    # - タイトル
    # - メッセージ
    # - OKボタン
```

### 権限エラー
```python
if not permissions_ok:
    show_error(
        "権限が必要です",
        "システム設定でアクセシビリティ権限を付与してください"
    )
```

## パフォーマンス最適化

### サムネイル生成
- PIL.Imageでリサイズ（250x200px）
- キャッシュして再利用

### 遅延読み込み
- 画面に表示される画像のみ読み込み
- スクロール時に追加読み込み

### メモリ管理
- 大きな画像は即座に解放
- サムネイルのみメモリ保持
