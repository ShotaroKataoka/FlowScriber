# Notes: 録画・検知・録音の統合

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-08 16:47] SPEC作成

**背景**:
- 3つの機能（録画・検知・録音）が個別に実装済み
- 統一的なセッション管理が必要
- 将来的な実装変更（特にクリック検知）に対応できる構造が必要

**設計判断**:
- **SessionManagerパターンを採用**
- 理由: メンテナンス性が最も高い
  - 各機能が疎結合
  - 実装の差し替えが容易
  - テストしやすい
  - 将来的な機能追加が容易

**Simplicity-First哲学との兼ね合い**:
- 既に3つの機能が存在 → 統合は避けられない
- 方式変更の可能性が明確 → 疎結合が必須
- 実装コストは低い → 各機能は既に完成、ラッパーを作るだけ

**データ保存構造**:
```
recordings/
└── session_YYYYMMDD_HHMMSS/
    ├── video.mp4
    ├── clicks.json
    └── audio.wav (TODO)
```

**次のステップ**:
Phase 1から順に実装開始

---
**Created**: 2025-11-08


### [2025-11-08 16:52] 実装完了

**実装内容**:
- ✅ Models Layer: `SessionId`, `SessionResult`
- ✅ Core Layer: `SessionManager`（start/stop/is_active/get_session_id）
- ✅ Commands Layer: `start_session`, `stop_session`, `get_session_status`
- ✅ UI更新: セッションコマンドを使用

**SessionManagerの設計**:
```rust
SessionManager
  ├─ ScreenRecorder (疎結合)
  ├─ ClickDetector (疎結合)
  └─ AudioRecorder (TODO)
```

**疎結合の実現**:
- 各機能（録画/検知/録音）が独立
- SessionManagerは各機能のインターフェースのみに依存
- 実装の差し替えが容易（例: rdev → 別ライブラリ）

**データ保存構造**:
```
recordings/
└── session_20251108_165116/
    ├── video.mp4 (4.6MB)
    └── clicks.json (7 clicks)
```

**動作確認結果**:
- ✅ セッション開始/停止が正常に動作
- ✅ セッションディレクトリが作成される
- ✅ 動画とクリックデータが同じディレクトリに保存
- ✅ JSONの内容が正しい

**設計の利点**:
1. **メンテナンス性**: クリック検知の実装を変更しても、SessionManagerは変更不要
2. **テスタビリティ**: 各機能を個別にテスト可能
3. **拡張性**: 将来的な機能追加（キーボード検知など）が容易
4. **後方互換性**: 既存コマンド（start_recording等）は残している

**Simplicity-First哲学との兼ね合い**:
- 必要最小限のレイヤー分離
- 過度な抽象化を避ける
- 各機能は既に完成、ラッパーを作るだけ

**所要時間**: 約20分

**次のステップ**:
- コミット
- SPECクローズ
- 小SPEC-7（動画処理実装）へ進む
