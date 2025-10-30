# FlowScriber - Technical Steering

## Technology Stack

### Core Framework
- **Python 3.11+**: メイン言語
  - 豊富なライブラリエコシステム
  - ネイティブモジュールのビルド問題が少ない
  - クロスプラットフォーム対応

### UI Framework
- **CustomTkinter**: モダンなGUIフレームワーク
  - Tkinterベースで学習コストが低い
  - ダークモード対応
  - 現代的な見た目

### Key Libraries

#### 画面録画・キャプチャ
- **mss**: 高速スクリーンキャプチャ
- **opencv-python (cv2)**: 動画エンコード・フレーム抽出
- **pynput**: システムレベルのマウス・キーボード検知
- **pyaudio**: 音声録音

#### PowerPoint生成
- **python-pptx**: PowerPoint生成ライブラリ

#### データ管理
- **Pillow (PIL)**: 画像処理
- **json**: データ永続化

#### AI機能（実験的）
- **boto3**: AWS SDK（Transcribe連携）

## Architecture

### Process Structure
```
Main Thread
├── GUI (CustomTkinter)
├── Recording Thread (screen capture + encoding)
├── Event Capture Thread (mouse/keyboard monitoring)
└── Processing Thread (frame extraction)
```

### Data Flow
```
1. 録画開始
   → Recording Thread: 画面キャプチャ + 動画エンコード
   → Audio Thread: 音声録音（オプション）
   → Event Capture Thread: 操作検知
   
2. ユーザー操作
   → Event Capture: 操作イベント記録
   
3. 録画停止
   → Recording Thread: 動画保存
   → Audio Thread: 音声保存
   → Event Capture: events.json保存
   → Processing Thread: フレーム抽出
   
4. 編集
   → GUI: 動画プレビュー + 画像一覧表示
   → User: 画像選択
   
5. PowerPoint生成
   → Processing Thread: PowerPoint生成
   
6. AI機能（実験的）
   → Transcribe: 音声文字起こし
   → 将来: 自動説明文生成
```

## System Requirements

### Development
- macOS 12.0+
- Python 3.11+
- pip

### Runtime
- macOS 12.0+
- アクセシビリティ権限（クリック検知用）
- 画面録画権限
- 空きディスク容量: 最低5GB推奨

## Security & Privacy

### Permissions
- **画面録画**: macOSシステム設定で許可必要
- **アクセシビリティ**: クリック検知に必要
- **ファイルシステム**: セッションデータ保存

### Data Storage
- すべてのデータはローカル保存
- ネットワーク通信なし（プライバシー保護）

## Performance Considerations

### 録画品質
- 解像度: システムネイティブ解像度
- フレームレート: 30fps（バランス重視）
- コーデック: H.264（互換性重視）

### ディスク使用量
- 1時間の録画: 約1-2GB
- スクリーンショット: 1枚あたり約500KB-2MB
- セッションデータ自動クリーンアップ機能（将来実装）

## Build & Distribution

### Development
```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python src/main.py
```

### Distribution (Phase 2)
- PyInstallerで単一実行ファイル化
- DMGファイル作成
- コード署名（将来的に）

## Code Quality

### Linting & Formatting
- **black**: コードフォーマット
- **flake8**: コード品質チェック
- **mypy**: 型チェック（将来実装）

### Testing (将来実装)
- **pytest**: ユニットテスト
- **pytest-qt**: GUI テスト

## Technical Constraints

### Known Limitations
- Mac専用（Pythonはクロスプラットフォームだが、権限周りがOS依存）
- 画面録画中はシステムリソース消費が大きい
- 長時間録画は動画ファイルサイズが肥大化

### Mitigation
- 録画時間の目安を表示
- ディスク容量チェック機能
- 録画品質設定（将来実装）

## Dependencies Management

### Update Policy
- セキュリティアップデートは即座に適用
- メジャーバージョンアップは慎重に検証
- 依存関係は最小限に保つ

## Development Workflow

### Branch Strategy
- `main`: 安定版
- `develop`: 開発版
- `feature/*`: 機能開発

### Commit Convention
- Conventional Commits準拠
- SPEC-driven development

## Migration from Electron

### 移行理由
- Electronでのネイティブモジュール（robotjs, iohook）のビルド問題
- Pythonエコシステムの方がクリック検知が確実に動作
- 配布も単一実行ファイル化が容易

### 移行方針
- Electronコードは完全に削除
- Pythonで一から実装
- .kiro/（SPEC管理）は維持
