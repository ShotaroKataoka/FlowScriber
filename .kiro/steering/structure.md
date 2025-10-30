# FlowScriber - Project Structure

## Directory Structure

```
FlowScriber/
├── .kiro/                          # SPEC管理
│   ├── steering/                   # プロジェクトステアリング
│   │   ├── product.md
│   │   ├── tech.md
│   │   └── structure.md
│   └── specs/                      # アクティブSPEC
│       └── YYYYMMDD-HHMM_spec-name/
│           ├── requirements.md
│           ├── design.md
│           ├── tasks.md
│           └── notes.md
│
├── src/                            # ソースコード
│   ├── main.py                     # エントリーポイント
│   │
│   ├── gui/                        # GUI層
│   │   ├── app.py                  # メインアプリケーション
│   │   ├── record_view.py          # 録画画面
│   │   ├── edit_view.py            # 編集画面
│   │   └── components/             # 共通コンポーネント
│   │       ├── image_grid.py       # 画像グリッド
│   │       └── image_card.py       # 画像カード
│   │
│   ├── recorder/                   # 録画機能
│   │   ├── screen_recorder.py      # 画面録画
│   │   ├── audio_recorder.py       # 音声録画
│   │   └── event_capture.py        # 操作検知
│   │
│   ├── processor/                  # データ処理
│   │   ├── frame_extractor.py      # 動画フレーム抽出
│   │   ├── audio_extractor.py      # 音声抽出
│   │   ├── video_audio_merger.py   # 動画音声結合
│   │   └── ppt_generator.py        # PowerPoint生成
│   │
│   ├── storage/                    # データ保存
│   │   └── session_manager.py      # セッション管理
│   │
│   ├── services/                   # 外部サービス
│   │   └── transcribe_service.py   # AWS Transcribe（実験的）
│   │
│   ├── config/                     # 設定管理
│   │   └── config_manager.py       # 設定マネージャー
│   │
│   └── models/                     # データモデル
│       ├── session.py              # セッション型
│       └── event.py                # イベント型
│
├── data/                           # ローカルデータ（gitignore）
│   └── sessions/                   # セッションデータ
│       └── YYYYMMDD-HHMMSS/
│           ├── recording.mp4       # 録画動画
│           ├── events.json         # イベント記録
│           ├── screenshots/        # 抽出画像
│           │   ├── 0001.png
│           │   └── 0002.png
│           └── session.json        # セッションメタデータ
│
├── output/                         # 生成ファイル（gitignore）
│   └── flowscriber_YYYYMMDD-HHMMSS.pptx
│
├── tests/                          # テストコード（将来実装）
│   ├── test_recorder.py
│   ├── test_processor.py
│   └── test_storage.py
│
├── requirements.txt                # 依存関係
├── .gitignore
└── README.md
```

## Module Responsibilities

### GUI層

#### app.py - メインアプリケーション
- ウィンドウ管理
- ビュー切り替え
- グローバル状態管理
- イベントループ

#### record_view.py - 録画画面
- 録画開始/停止ボタン
- 経過時間表示
- 録画状態インジケーター
- 録画制御

#### edit_view.py - 編集画面
- 画像グリッド表示
- チェックボックスで選択切り替え
- PowerPoint生成ボタン
- プレビュー表示

### 録画層

#### screen_recorder.py
```python
class ScreenRecorder:
    def start_recording(self, output_path: str) -> None
    def stop_recording(self) -> str
    def is_recording(self) -> bool
    def get_duration(self) -> float
```

**責務：**
- 画面キャプチャ（mss使用）
- 動画エンコード（cv2.VideoWriter）
- 録画ファイル保存
- 録画状態管理

#### event_capture.py
```python
class EventCapture:
    def start_capture(self) -> None
    def stop_capture(self) -> List[ClickEvent]
    def get_events(self) -> List[ClickEvent]
```

**責務：**
- マウスクリックの検知と記録
- キーボード入力の検知と記録（将来）
- タイムスタンプ付きイベントログ生成

### 処理層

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

**責務：**
- 動画からクリックタイミングのフレーム抽出
- 画像ファイルとして保存
- 抽出進捗の通知

#### ppt_generator.py
```python
class PPTGenerator:
    def generate(
        self, 
        image_paths: List[str], 
        output_path: str
    ) -> None
```

**責務：**
- 選択された画像からPowerPoint生成
- スライドレイアウト設定
- ファイル出力

### ストレージ層

#### session_manager.py
```python
class SessionManager:
    def create_session(self) -> Session
    def save_session(self, session: Session) -> None
    def load_session(self, session_id: str) -> Session
    def list_sessions(self) -> List[Session]
```

**責務：**
- セッションデータの作成・読み込み・保存
- ディレクトリ管理
- メタデータ管理

### モデル層

#### session.py
```python
@dataclass
class Session:
    id: str
    start_time: datetime
    end_time: Optional[datetime]
    video_path: str
    events_path: str
    screenshots: List[Screenshot]
    
@dataclass
class Screenshot:
    id: str
    path: str
    timestamp: float
    selected: bool
```

#### event.py
```python
@dataclass
class ClickEvent:
    type: str = 'click'
    timestamp: float
    x: int
    y: int

@dataclass
class KeyEvent:
    type: str = 'keypress'
    timestamp: float
    key: str
    modifiers: List[str]
```

## Data Flow Architecture

```
User Action → GUI → Recorder/Processor → Storage → File System
                ↑                            ↓
                └──────── Callback ──────────┘
```

## Configuration Management

### Environment Variables
- `DATA_DIR`: データ保存ディレクトリ（デフォルト: ./data）
- `OUTPUT_DIR`: 出力ディレクトリ（デフォルト: ./output）

### User Settings (将来実装)
- 録画品質設定
- デフォルト保存先
- PowerPointテンプレート

## Naming Conventions

### Files
- モジュール: snake_case (例: `screen_recorder.py`)
- クラス: PascalCase (例: `ScreenRecorder`)

### Variables & Functions
- snake_case (例: `start_recording`, `session_data`)
- 定数: UPPER_SNAKE_CASE (例: `MAX_RECORDING_TIME`)

### Classes
- PascalCase (例: `Session`, `ClickEvent`)

## Scalability Considerations

### 将来の拡張ポイント
- プラグインシステム（カスタム処理追加）
- テンプレートシステム（PowerPointレイアウト選択）
- クラウド同期（セッションデータ共有）
- AI機能（自動説明文生成）

### モジュール分離
- 各機能は独立したモジュールとして実装
- 依存関係は最小限に
- インターフェースを明確に定義
