# Design: Export画質・アスペクト比改善

## Architecture

### 改善対象

```
VideoProcessor (video_processor.rs)
  ↓
extract_frame() - ffmpeg画質設定追加
  ↓
PowerPointGenerator (pptx_generator.rs)
  ↓
generate_slides() - スライドサイズ設定
  ↓
Template (template_dark.pptx)
  ↓
presentation.xml - アスペクト比設定
```

## Implementation Plan

### 1. ffmpeg画質設定

**現在**:
```rust
.args(&[
    "-i", video_path.to_str().unwrap(),
    "-ss", &clamped_time.to_string(),
    "-vframes", "1",
    "-y",
    output_path.to_str().unwrap(),
])
```

**改善後**:
```rust
.args(&[
    "-i", video_path.to_str().unwrap(),
    "-ss", &clamped_time.to_string(),
    "-vframes", "1",
    "-q:v", "1",              // 最高品質（1-31, 1が最高）
    "-compression_level", "0", // PNG無圧縮
    "-y",
    output_path.to_str().unwrap(),
])
```

**オプション説明**:
- `-q:v 1`: JPEG品質スケール（1が最高、31が最低）
- `-compression_level 0`: PNG圧縮レベル（0が無圧縮、9が最高圧縮）

### 2. PowerPointスライドサイズ

**EMU単位**:
- 1 inch = 914400 EMU
- 16:9 (10 x 5.625 inches) = 9144000 x 5143500 EMU

**presentation.xml**:
```xml
<p:sldSz cx="9144000" cy="5143500" type="screen16x9"/>
```

### 3. スライド生成の改善

**slideN.xml テンプレート**:
```xml
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
       xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
       xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr>
        <p:cNvPr id="1" name=""/>
        <p:cNvGrpSpPr/>
        <p:nvPr/>
      </p:nvGrpSpPr>
      <p:grpSpPr>
        <a:xfrm>
          <a:off x="0" y="0"/>
          <a:ext cx="0" cy="0"/>
          <a:chOff x="0" y="0"/>
          <a:chExt cx="0" cy="0"/>
        </a:xfrm>
      </p:grpSpPr>
      
      <!-- Image -->
      <p:pic>
        <p:nvPicPr>
          <p:cNvPr id="2" name="Image 1"/>
          <p:cNvPicPr>
            <a:picLocks noChangeAspect="1"/>
          </p:cNvPicPr>
          <p:nvPr/>
        </p:nvPicPr>
        <p:blipFill>
          <a:blip r:embed="rId1"/>
          <a:stretch>
            <a:fillRect/>
          </a:stretch>
        </p:blipFill>
        <p:spPr>
          <a:xfrm>
            <a:off x="0" y="0"/>
            <a:ext cx="9144000" cy="5143500"/>
          </a:xfrm>
          <a:prstGeom prst="rect">
            <a:avLst/>
          </a:prstGeom>
        </p:spPr>
      </p:pic>
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr>
    <a:masterClrMapping/>
  </p:clrMapOvr>
</p:sld>
```

**ポイント**:
- `<a:ext cx="9144000" cy="5143500"/>`: 画像サイズ（スライド全体）
- `<a:picLocks noChangeAspect="1"/>`: アスペクト比固定
- `<a:stretch>`: 画像を引き伸ばし

### 4. テンプレート更新

**presentation.xml 修正箇所**:
```xml
<!-- Before -->
<p:sldSz cx="9144000" cy="6858000" type="screen4x3"/>

<!-- After -->
<p:sldSz cx="9144000" cy="5143500" type="screen16x9"/>
```

## Testing Strategy

### 画質確認
1. 高解像度動画で録画
2. フレーム抽出
3. PNG画像を直接確認
4. PowerPointで確認

### アスペクト比確認
1. 16:9動画で録画
2. Export
3. PowerPointで開く
4. 歪みがないか確認

### ファイルサイズ確認
1. 複数フレームでExport
2. ファイルサイズを確認
3. 適切なサイズか判断（目安: 1MB/スライド以下）

## Performance Considerations

### ファイルサイズ
- PNG無圧縮: 大きくなる可能性
- 対策: 必要に応じて圧縮レベル調整

### 処理時間
- 画質設定による影響: 微小（1-3秒 → 1-3秒）
- 問題なし

---
**Created**: 2025-11-10
