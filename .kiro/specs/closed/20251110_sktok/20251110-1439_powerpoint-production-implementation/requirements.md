# Requirements: PowerPoint本実装

## Background & Context

### 現状
- ✅ PowerPoint生成のPoC完了（小SPEC-9）
- ✅ `PowerPointGenerator`の基本実装完了
- ⏳ テンプレートパス解決が未完了
- ⏳ 新しいファイル構造への対応が未完了

### 問題
1. **テンプレートパスが未解決**
   - `PowerPointGenerator::new(template_path)`でパスを受け取るが、実際のテンプレートファイルの配置場所が未定
   - アプリバンドルに含める必要がある

2. **ファイルパスが旧構造のまま**
   - 現在: `~/Movies/FlowScriber/{session_id}/flowscriber/thumbnails/thumb_frame_*.png`
   - コードは新構造に対応していない

3. **Export統合の準備不足**
   - `export_to_powerpoint`コマンドはあるが、実際のフレーム取得ロジックが不完全

## Objectives

PowerPoint生成機能を本番環境で使用可能な状態にする。

## Scope

### In Scope
1. テンプレートファイルの配置とパス解決
2. 新しいファイル構造への対応
3. `export_to_powerpoint`コマンドの完成
4. エラーハンドリングの強化
5. 動作確認

### Out of Scope
- UI統合（小SPEC-15で実施）
- 進行状況表示（小SPEC-15で実施）
- テンプレートのカスタマイズ機能

## Detailed Requirements

### 1. テンプレートファイル配置

**要件**:
- ダークテーマテンプレート（`template_dark.pptx`）をアプリバンドルに含める
- Tauriの`tauri.conf.json`で`resources`に追加
- 実行時にテンプレートパスを解決

**実装方針**:
```
poc-tauri/
├── src-tauri/
│   ├── resources/
│   │   └── template_dark.pptx  # ここに配置
│   └── tauri.conf.json         # resources設定追加
```

### 2. ファイルパス対応

**現在のファイル構造**:
```
~/Movies/FlowScriber/{session_id}/
├── recording.mp4
└── flowscriber/
    ├── clicks.json
    ├── edits.json
    └── thumbnails/
        └── thumb_frame_*.png
```

**必要な修正**:
- `export_to_powerpoint`コマンドでフレーム一覧を取得
- `edits.json`を読み込み、削除されていないフレームのみ使用
- サムネイルパスを正しく解決

### 3. Export コマンド完成

**現在の実装**:
```rust
#[tauri::command]
pub async fn export_to_powerpoint(
    session_id: String,
    output_path: String,
) -> Result<(), String> {
    // 未完成
}
```

**必要な実装**:
1. セッションディレクトリ取得
2. `edits.json`読み込み
3. 削除されていないフレームのサムネイルパス取得
4. `PowerPointGenerator`呼び出し
5. エラーハンドリング

### 4. エラーハンドリング

**対応すべきエラー**:
- テンプレートファイルが見つからない
- セッションディレクトリが存在しない
- `edits.json`が読み込めない
- サムネイルファイルが見つからない
- PowerPoint生成失敗

### 5. 動作確認

**テストシナリオ**:
1. セッション録画
2. フレーム編集（削除、タイムスタンプ調整）
3. Export実行
4. PowerPointファイルが正しく生成される
5. PowerPointを開いて内容確認

## Success Criteria

- ✅ テンプレートファイルがアプリバンドルに含まれる
- ✅ `export_to_powerpoint`コマンドが完全に動作する
- ✅ 新しいファイル構造に対応している
- ✅ エラーハンドリングが適切
- ✅ 実際のセッションからPowerPointが生成できる

---
**Created**: 2025-11-10
