# Requirements: PowerPoint Generation

**Related SPECs**: 20251108-1404_migration-master-plan (小SPEC-9)

## Background & Context

### User Problems
選択したフレームから手動でPowerPointを作成するのは時間がかかる。FlowScriberの最終目標は、録画→選択→PowerPoint生成を自動化すること。

### Python版の実装
Python版では`python-pptx`ライブラリを使用して実装済み。

### Rust版の課題
Rustには成熟したPowerPoint生成ライブラリがない。

## Objectives

選択したフレームから自動的にPowerPointを生成する機能を実装する。

## Scope

### In Scope

**1. PowerPoint生成機能**
- 選択したフレームを1スライド1画像で配置
- 画像サイズ: スライド全体に配置
- タイトル: なし（画像のみ）
- シンプルな構成

**2. 実装方式**
- Office Open XML形式を直接生成
- `zip` crateでPPTXファイル作成
- PanicPointのアプローチを参考

**3. UI統合**
- Exportページに「Export to PowerPoint」ボタン
- ファイル保存ダイアログ
- 進行状況表示

### Out of Scope
- 複雑なレイアウト（画像のみでシンプル）
- アニメーション
- テンプレート機能
- 楕円挿入（Phase 2で実装）

## Detailed Requirements

### R1: PowerPoint生成ロジック

**背景**: Office Open XML形式を理解する必要がある

**要件**:
1. **ディレクトリ構造作成**:
   ```
   temp_pptx/
   ├── _rels/
   │   └── .rels
   ├── ppt/
   │   ├── _rels/
   │   │   └── presentation.xml.rels
   │   ├── slides/
   │   │   ├── _rels/
   │   │   │   ├── slide1.xml.rels
   │   │   │   └── ...
   │   │   ├── slide1.xml
   │   │   └── ...
   │   ├── media/
   │   │   ├── image1.png
   │   │   └── ...
   │   ├── slideLayouts/
   │   │   └── slideLayout1.xml
   │   ├── slideMasters/
   │   │   └── slideMaster1.xml
   │   └── presentation.xml
   ├── docProps/
   │   ├── core.xml
   │   └── app.xml
   └── [Content_Types].xml
   ```

2. **スライド生成**:
   - 各フレームを1スライドに
   - 画像をスライド全体に配置
   - 画像サイズ: 10" x 7.5"（標準スライドサイズ）

3. **ZIP圧縮**:
   - `zip` crateで圧縮
   - `.pptx`拡張子

**例**:
```rust
pub struct PowerPointGenerator {
    frames: Vec<Frame>,
    output_path: PathBuf,
}

impl PowerPointGenerator {
    pub fn generate(&self) -> Result<()> {
        // 1. Create temp directory
        // 2. Generate XML files
        // 3. Copy images
        // 4. ZIP into .pptx
        // 5. Cleanup temp
    }
}
```

### R2: Tauriコマンド

**背景**: フロントエンドから呼び出す

**要件**:
1. **`export_to_powerpoint`コマンド**:
   - 入力: 選択されたフレームのリスト
   - 出力: 保存先パス
   - エラーハンドリング

**例**:
```rust
#[tauri::command]
pub async fn export_to_powerpoint(
    frames: Vec<Frame>,
    output_path: String,
) -> Result<String, String> {
    let generator = PowerPointGenerator::new(frames, output_path);
    generator.generate()
        .map(|_| "Success".to_string())
        .map_err(|e| e.to_string())
}
```

### R3: UI統合

**背景**: Exportページに統合

**要件**:
1. **「Export to PowerPoint」ボタン**:
   - 選択されたフレームがある場合のみ有効
   - クリックでファイル保存ダイアログ

2. **ファイル保存ダイアログ**:
   - Tauriの`save`ダイアログ
   - デフォルト名: `presentation.pptx`
   - フィルター: `.pptx`のみ

3. **進行状況表示**:
   - 生成中: ローディングスピナー
   - 完了: 成功トースト
   - エラー: エラートースト

**例**:
```tsx
const handleExport = async () => {
  const path = await save({
    defaultPath: 'presentation.pptx',
    filters: [{ name: 'PowerPoint', extensions: ['pptx'] }]
  });
  
  if (path) {
    setIsExporting(true);
    try {
      await invoke('export_to_powerpoint', { 
        frames: selectedFrames,
        outputPath: path 
      });
      toast.success('PowerPoint exported!');
    } catch (e) {
      toast.error(`Export failed: ${e}`);
    } finally {
      setIsExporting(false);
    }
  }
};
```

## Technical Approach

### Office Open XML構造
PPTXファイルは以下の構造：
1. **[Content_Types].xml**: ファイルタイプ定義
2. **_rels/.rels**: ルート関係
3. **ppt/presentation.xml**: プレゼンテーション定義
4. **ppt/slides/slideN.xml**: 各スライド
5. **ppt/media/**: 画像ファイル

### 最小限の実装
PanicPointを参考に、最小限のXMLファイルのみ生成：
- テキストなし（画像のみ）
- 1スライド1画像
- シンプルなレイアウト

### 依存関係
```toml
[dependencies]
zip = "0.6"
chrono = "0.4"
walkdir = "2.3"
```

## Success Criteria

- [ ] 選択したフレームからPowerPointを生成できる
- [ ] 生成されたPPTXファイルがPowerPointで開ける
- [ ] 各スライドに画像が正しく配置されている
- [ ] UIから簡単にエクスポートできる
- [ ] エラーハンドリングが適切

---
**Created**: 2025-11-09
