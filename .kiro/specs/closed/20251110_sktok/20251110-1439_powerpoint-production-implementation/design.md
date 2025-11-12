# Design: PowerPoint本実装

## Architecture

### Component Overview

```
Commands Layer (export.rs)
    ↓
Core Layer (pptx_generator.rs)
    ↓
Models Layer (edit.rs, frame.rs)
```

## Implementation Plan

### 1. テンプレートファイル配置

**ファイル配置**:
```
poc-tauri/src-tauri/
├── resources/
│   └── template_dark.pptx
└── tauri.conf.json
```

**tauri.conf.json 修正**:
```json
{
  "bundle": {
    "resources": [
      "resources/template_dark.pptx"
    ]
  }
}
```

**パス解決**:
```rust
use tauri::Manager;

// 開発時: resources/template_dark.pptx
// 本番時: バンドル内のresources/template_dark.pptx
let template_path = app_handle
    .path_resolver()
    .resolve_resource("resources/template_dark.pptx")
    .expect("Failed to resolve template path");
```

### 2. Export コマンド実装

**フロー**:
```
1. セッションディレクトリ取得
   ↓
2. edits.json読み込み
   ↓
3. 削除されていないフレーム抽出
   ↓
4. サムネイルパス一覧作成
   ↓
5. PowerPointGenerator呼び出し
   ↓
6. 成功/失敗を返す
```

**実装**:
```rust
#[tauri::command]
pub async fn export_to_powerpoint(
    app_handle: tauri::AppHandle,
    session_id: String,
    output_path: String,
) -> Result<(), String> {
    // 1. セッションディレクトリ
    let session_dir = get_session_directory(&session_id)?;
    
    // 2. edits.json読み込み
    let edits_path = session_dir.join("flowscriber/edits.json");
    let edits: EditData = serde_json::from_str(&fs::read_to_string(edits_path)?)?;
    
    // 3. 削除されていないフレームのサムネイル取得
    let thumbnails: Vec<PathBuf> = edits.frames
        .iter()
        .filter(|f| !f.deleted)
        .map(|f| {
            session_dir.join(format!(
                "flowscriber/thumbnails/thumb_frame_{:.3}.png",
                f.adjusted_timestamp
            ))
        })
        .collect();
    
    // 4. テンプレートパス解決
    let template_path = app_handle
        .path_resolver()
        .resolve_resource("resources/template_dark.pptx")
        .ok_or("Template not found")?;
    
    // 5. PowerPoint生成
    let generator = PowerPointGenerator::new(template_path);
    generator.generate(&thumbnails, Path::new(&output_path))
        .map_err(|e| e.to_string())?;
    
    Ok(())
}
```

### 3. PowerPointGenerator 修正

**現状**: 既に実装済み、修正不要

**確認事項**:
- ✅ テンプレート展開
- ✅ スライド生成
- ✅ 画像コピー
- ✅ XML更新
- ✅ PPTX圧縮

### 4. エラーハンドリング

**エラー種別**:
```rust
#[derive(Debug)]
pub enum ExportError {
    SessionNotFound(String),
    EditsNotFound,
    ThumbnailNotFound(PathBuf),
    TemplateNotFound,
    GenerationFailed(String),
}

impl std::fmt::Display for ExportError {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        match self {
            Self::SessionNotFound(id) => write!(f, "Session not found: {}", id),
            Self::EditsNotFound => write!(f, "edits.json not found"),
            Self::ThumbnailNotFound(path) => write!(f, "Thumbnail not found: {:?}", path),
            Self::TemplateNotFound => write!(f, "Template file not found"),
            Self::GenerationFailed(msg) => write!(f, "PowerPoint generation failed: {}", msg),
        }
    }
}
```

## File Structure

```
poc-tauri/src-tauri/
├── resources/
│   └── template_dark.pptx          # テンプレート
├── src/
│   ├── commands/
│   │   └── export.rs               # 修正: export_to_powerpoint完成
│   ├── core/
│   │   └── pptx_generator.rs       # 修正不要
│   └── models/
│       └── edit.rs                 # 修正不要
└── tauri.conf.json                 # 修正: resources追加
```

## Testing Strategy

### 単体テスト
- `PowerPointGenerator`: 既にPoC完了

### 統合テスト
1. セッション作成
2. フレーム編集
3. Export実行
4. PowerPointファイル確認

---
**Created**: 2025-11-10
