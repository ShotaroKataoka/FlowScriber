# Notes: フレーム編集統合

## Log

### [2025-11-09 21:48] SPEC作成

**目的**: フレーム編集機能を実装し、編集内容を永続化

**実装内容**:
1. edits.json管理（保存/読み込み）
2. Timestamp Adjustment（±0.1秒ボタン）
3. Frame Deletion（Xボタン）
4. Manual Frame Addition（現在の時刻にフレーム追加）
5. Export統合（edits.jsonを適用）

**設計判断**:
- clicks.json: 不変（録画時の真実）
- edits.json: 可変（編集の記録）
- Frame選択機能は不要（削除で代替）

**用語集**: .kiro/steering/glossary.md作成

**次のステップ**: バックエンド実装（edits.json管理）

---
**Created**: 2025-11-09


### [2025-11-09 21:52] edits.json管理実装 ✅

**実装内容**:
- FrameEdit構造体作成（models/edit.rs）
- SessionEdits構造体作成
- SessionManager: save_edits/load_edits メソッド
- Tauriコマンド: save_session_edits/load_session_edits
- useEdits hook作成

**ファイル構造**:
```
session_dir/flowscriber/edits.json
```

**次のステップ**: Timestamp Adjustment UI実装

