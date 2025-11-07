# Design: フレームタイムスタンプマッピングの修正

## Architecture

### データフロー

```
録画開始
  ↓
screen_recorder._record()
  ├─ フレームキャプチャ
  ├─ time.time() 記録 → frame_timestamps[]
  └─ エンコード
  ↓
録画停止
  ↓
session_manager.save_frame_timestamps()
  → frame_timestamps.json 保存
  ↓
フレーム抽出
  ↓
frame_extractor.extract_frames()
  ├─ frame_timestamps.json 読み込み
  ├─ クリックタイムスタンプ → 最近傍フレーム検索
  └─ フレーム抽出
```

## Component Design

### 1. ScreenRecorder (src/recorder/screen_recorder.py)

#### 変更点

```python
class ScreenRecorder:
    def __init__(self):
        # 既存
        self.frame_timestamps = []  # 追加
    
    def _record(self):
        while self.is_recording_flag:
            frame_start = time.time()
            
            # フレームキャプチャ
            img = sct.grab(monitor)
            frame = np.array(img)
            
            # タイムスタンプ記録
            self.frame_timestamps.append(frame_start)
            
            # エンコード
            self.video_writer.write(frame)
    
    def get_frame_timestamps(self):
        """フレームタイムスタンプを取得"""
        return self.frame_timestamps
```

**設計判断**:
- タイムスタンプはフレームキャプチャ直後に記録（エンコード時間を含まない）
- リスト形式で保持（インデックス = フレーム番号）

### 2. SessionManager (src/storage/session_manager.py)

#### 追加メソッド

```python
def save_frame_timestamps(self, session_dir: str, timestamps: List[float]) -> None:
    """フレームタイムスタンプを保存"""
    path = os.path.join(session_dir, 'frame_timestamps.json')
    with open(path, 'w') as f:
        json.dump(timestamps, f)

def load_frame_timestamps(self, session_dir: str) -> Optional[List[float]]:
    """フレームタイムスタンプを読み込み"""
    path = os.path.join(session_dir, 'frame_timestamps.json')
    if not os.path.exists(path):
        return None
    with open(path, 'r') as f:
        return json.load(f)
```

**設計判断**:
- 別ファイルとして保存（`session.json`を肥大化させない）
- 存在しない場合は`None`を返す（後方互換性）

### 3. FrameExtractor (src/processor/frame_extractor.py)

#### 変更点

```python
def extract_frames(
    self,
    video_path: str,
    timestamps: List[float],  # クリックタイムスタンプ（実時間）
    output_dir: str,
    click_positions: List[tuple] = None,
    frame_timestamps: List[float] = None  # 追加
) -> List[dict]:
    
    if frame_timestamps:
        # 新ロジック: 最近傍フレーム検索
        for click_ts in timestamps:
            frame_number = self._find_nearest_frame(click_ts, frame_timestamps)
            # フレーム抽出
    else:
        # 旧ロジック: FPS計算（後方互換性）
        for click_ts in timestamps:
            frame_number = int(click_ts * fps)
            # フレーム抽出

def _find_nearest_frame(self, click_timestamp: float, frame_timestamps: List[float]) -> int:
    """クリックタイムスタンプに最も近いフレームを検索"""
    min_diff = float('inf')
    nearest_idx = 0
    
    for idx, frame_ts in enumerate(frame_timestamps):
        diff = abs(frame_ts - click_timestamp)
        if diff < min_diff:
            min_diff = diff
            nearest_idx = idx
    
    return nearest_idx
```

**設計判断**:
- `frame_timestamps`はオプショナル引数（後方互換性）
- 最近傍探索は線形探索（O(n)だが、数万フレーム程度なら十分高速）
- 二分探索は不要（タイムスタンプは単調増加だが、実装の複雑さに見合わない）

### 4. RecordView (src/gui/record_view.py)

#### 変更点

```python
def process_recording(self):
    # 録画停止
    video_path = self.recorder.stop_recording()
    events = self.event_capture.stop_capture()
    
    # フレームタイムスタンプ取得・保存
    frame_timestamps = self.recorder.get_frame_timestamps()
    session_dir = os.path.dirname(video_path)
    self.session_manager.save_frame_timestamps(session_dir, frame_timestamps)
    
    # フレーム抽出
    if events:
        extractor = FrameExtractor()
        
        # フレームタイムスタンプ読み込み
        frame_timestamps = self.session_manager.load_frame_timestamps(session_dir)
        
        extracted_frames = extractor.extract_frames(
            video_path,
            adjusted_timestamps,
            screenshots_dir,
            click_positions,
            frame_timestamps  # 追加
        )
```

## Data Format

### frame_timestamps.json

```json
[
  1762487642.026371,
  1762487642.059482,
  1762487642.092593,
  ...
]
```

- シンプルな配列
- インデックス = フレーム番号
- 値 = Unix timestamp（秒、小数点以下6桁）

## Performance Considerations

### メモリ使用量

- 30fps × 600秒 = 18,000フレーム
- 18,000 × 8byte (float64) = 144KB
- 長時間録画でも数MB程度（問題なし）

### 検索速度

- 線形探索: O(n)
- 18,000フレーム × 200クリック = 3,600,000回の比較
- 実測: 数ミリ秒程度（問題なし）

### ディスクI/O

- JSONファイル: 数百KB程度
- 読み込み: 数ミリ秒（問題なし）

## Error Handling

### ケース1: frame_timestamps.jsonが存在しない

```python
frame_timestamps = self.session_manager.load_frame_timestamps(session_dir)
if frame_timestamps is None:
    # 旧ロジックにフォールバック
    print('[INFO] frame_timestamps.json not found, using legacy FPS-based calculation')
```

### ケース2: タイムスタンプ配列が空

```python
if not frame_timestamps:
    # 旧ロジックにフォールバック
```

### ケース3: フレーム数とタイムスタンプ数の不一致

```python
if len(frame_timestamps) != total_frames:
    print(f'[WARNING] Frame count mismatch: {len(frame_timestamps)} timestamps vs {total_frames} frames')
    # 旧ロジックにフォールバック
```

## Testing Strategy

### 手動テスト

1. 新規録画 → フレームタイムスタンプが保存されることを確認
2. 長時間録画（5分以上） → 全クリックからスクリーンショット抽出成功を確認
3. 既存セッション → エラーなく動作することを確認

### 検証ログ

```
[DEBUG] FrameExtractor: Using frame timestamps (18,234 frames)
[DEBUG] FrameExtractor: Click at 415.17s → nearest frame 17,892 (415.15s)
[DEBUG] FrameExtractor: Summary - Success: 194/194, Failed: 0
[DEBUG] FrameExtractor: Success rate: 100.0%
```

---
**Created**: 2025-11-07
