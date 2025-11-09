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



### [2025-11-09 22:20] R2 & R3完了 ✅

**R2: Timestamp Adjustment**:
- ±0.1秒ボタンで調整
- 動画プレビューに即座に反映
- edits.jsonに保存
- 「was XX:XX」表示で元のタイムスタンプを記録

**R3: Frame Deletion**:
- Xボタンで削除
- edits.jsonに保存（deleted: true）
- Frame Listから削除

**トラブルシューティング**:
- AppState vs Mutex<SessionManager>: 他のコマンドと同じくAppStateを使用
- キャメルケース vs スネークケース: Tauriが自動変換
- videoRef.currentTime更新: adjustTimestamp内で追加

**次のステップ**: R4（Manual Frame Addition）



### [2025-11-09 23:26] R2 & R3完了、世界レベルUI改善前の状態

**完了した機能**:
- ✅ R1: edits.json管理（保存/読み込み）
- ✅ R2: Timestamp Adjustment（±0.1秒ボタン + edits.json保存）
- ✅ R3: Frame Deletion（Xボタン + edits.json保存）

**UI改善**:
- Lucide Icons使用（ChevronLeft, ChevronRight, Check）
- 世界レベルのボタンデザイン（backdrop-blur, shadow, rounded-lg）
- 確定ボタンの復活（モック、サムネイル再生成なし）
- レイアウトシフト防止（確定ボタンのスペースを常に確保）
- ホバー時のみ表示、調整後は常に表示

**残課題**:
- Frame Cardレイアウトの根本的な見直し
- キャンセルボタンの追加
- 世界を獲るレベルのデザイン

**次のステップ**: Frame Card世界レベルデザイン（新SPEC Branch）

