# Design: Python実装設計

## アーキテクチャ

### プロジェクト構造
```
HandsOnRecorder/
├── .kiro/                      # SPEC管理（既存維持）
├── src/
│   ├── main.py                 # エントリーポイント
│   ├── gui/
│   │   ├── app.py              # メインウィンドウ
│   │   ├── record_view.py      # 録画画面
│   │   ├── edit_view.py        # 編集画面
│   │   └── components/         # 共通コンポーネント
│   ├── recorder/
│   │   ├── screen_recorder.py  # 画面録画
│   │   └── event_capture.py    # クリック検知
│   ├── processor/
│   │   ├── frame_extractor.py  # フレーム抽出
│   │   └── ppt_generator.py    # PowerPoint生成
│   └── storage/
│       └── session_manager.py  # セッション管理
├── data/                       # ローカルデータ
│   └── sessions/
├── output/                     # 生成ファイル
├── requirements.txt            # 依存関係
└── README.md
```

## モジュール設計

### 1. GUI層（CustomTkinter）

#### app.py - メインアプリケーション
- ウィンドウ管理
- ビュー切り替え
- グローバル状態管理

#### record_view.py - 録画画面
- 録画開始/停止ボタン
- 経過時間表示
- 録画状態インジケーター

#### edit_view.py - 編集画面
- 画像グリッド表示
- チェックボックスで選択切り替え
- PowerPoint生成ボタン

### 2. 録画層

#### screen_recorder.py
```python
class ScreenRecorder:
    def start_recording(self, output_path: str) -> None
    def stop_recording(self) -> str
    def is_recording(self) -> bool
    def get_duration(self) -> float
```

**実装方針：**
- `opencv-python`の`VideoWriter`を使用
- `pyautogui`または`mss`でスクリーンキャプチャ
- 別スレッドで録画処理

#### event_capture.py
```python
class EventCapture:
    def start_capture(self) -> None
    def stop_capture(self) -> List[ClickEvent]
    def get_events(self) -> List[ClickEvent]
```

**実装方針：**
- `pynput.mouse.Listener`でクリック検知
- 別スレッドでイベント監視
- ダブルクリック判定（500ms以内は無視）

### 3. 処理層

#### frame_extractor.py
```python
class FrameExtractor:
    def extract_frames(
        self, 
        video_path: str, 
        timestamps: List[float], 
        output_dir: str
    ) -> List[str]
```

**実装方針：**
- `cv2.VideoCapture`で動画読み込み
- タイムスタンプに対応するフレームを抽出
- PNG形式で保存

#### ppt_generator.py
```python
class PPTGenerator:
    def generate(
        self, 
        image_paths: List[str], 
        output_path: str
    ) -> None
```

**実装方針：**
- `python-pptx`でPowerPoint生成
- 16:9スライド
- 画像を中央配置

### 4. ストレージ層

#### session_manager.py
```python
class SessionManager:
    def create_session(self) -> Session
    def save_session(self, session: Session) -> None
    def load_session(self, session_id: str) -> Session
    def list_sessions(self) -> List[Session]
```

## データフロー

```
1. 録画開始
   ↓
   ScreenRecorder.start_recording()
   EventCapture.start_capture()
   ↓
2. ユーザー操作（クリック）
   ↓
   EventCapture がクリックを記録
   ↓
3. 録画停止
   ↓
   ScreenRecorder.stop_recording()
   EventCapture.stop_capture()
   ↓
4. フレーム抽出
   ↓
   FrameExtractor.extract_frames()
   ↓
5. 編集画面表示
   ↓
   ユーザーが画像を選択
   ↓
6. PowerPoint生成
   ↓
   PPTGenerator.generate()
```

## UI設計

### 録画画面
```
┌─────────────────────────────────┐
│  HandsOnRecorder                │
├─────────────────────────────────┤
│                                 │
│     ⏺  録画開始                  │
│                                 │
│     経過時間: 00:00:00           │
│                                 │
└─────────────────────────────────┘
```

### 編集画面
```
┌─────────────────────────────────┐
│  HandsOnRecorder - 編集          │
├─────────────────────────────────┤
│  ┌───┐ ┌───┐ ┌───┐             │
│  │☑ 1│ │☑ 2│ │☐ 3│             │
│  └───┘ └───┘ └───┘             │
│  ┌───┐ ┌───┐                   │
│  │☑ 4│ │☑ 5│                   │
│  └───┘ └───┘                   │
│                                 │
│  [PowerPoint生成]               │
└─────────────────────────────────┘
```

## エラーハンドリング

### 権限エラー
- アクセシビリティ権限がない場合、設定画面へ誘導
- 画面録画権限がない場合、設定画面へ誘導

### ディスク容量エラー
- 録画開始前に空き容量チェック
- 5GB未満の場合は警告表示

### 録画エラー
- 録画失敗時はエラーメッセージ表示
- 部分的に保存されたファイルは削除

## パフォーマンス最適化

### 録画
- フレームレート: 30fps
- 解像度: システムネイティブ
- コーデック: H.264

### フレーム抽出
- マルチスレッド処理
- 進捗バー表示

### メモリ管理
- 画像はサムネイル表示（元画像は必要時のみ読み込み）
- 大量の画像でもメモリ使用量を抑制
