# Requirements: Export画質・アスペクト比改善

## Background & Context

### 現状
- ✅ Export機能動作（小SPEC-15完了）
- ✅ 世界トップクラスのExport UX
- ⚠️ アスペクト比が変
- ⚠️ 画質が極めて悪い

### 問題
1. **アスペクト比が変**
   - 原因: PowerPointスライドのアスペクト比設定なし
   - 影響: 画像が歪んで表示される

2. **画質が極めて悪い**
   - 原因: フレーム抽出時の画質設定なし
   - 影響: ぼやけた画像、文字が読めない

### 参考: 標準的なPowerPoint設定

**アスペクト比**:
- 16:9（ワイドスクリーン）: 1920x1080
- 16:10（標準）: 1920x1200
- 4:3（旧標準）: 1024x768

**画質**:
- PNG: ロスレス圧縮
- 解像度: 元の動画解像度を維持
- ffmpeg: `-q:v 1`（最高品質）

## Objectives

Export画像の品質を改善し、正しいアスペクト比で表示する。

## Scope

### In Scope
1. **フレーム抽出の画質改善**
   - ffmpegの画質設定追加
   - PNG品質設定
   - 元の動画解像度を維持

2. **PowerPointアスペクト比設定**
   - 16:9（ワイドスクリーン）対応
   - スライドサイズ設定
   - 画像配置の最適化

3. **テンプレート更新**
   - presentation.xmlのスライドサイズ設定
   - 画像配置の調整

### Out of Scope
- 動画解像度の変更（録画時の設定）
- 複数アスペクト比対応（16:9のみ）
- カスタムテンプレート機能

## Detailed Requirements

### 1. フレーム抽出の画質改善

**要件**:
- ffmpegの画質設定追加: `-q:v 1`（最高品質）
- PNG圧縮レベル: `-compression_level 0`（無圧縮）
- 元の動画解像度を維持

**実装**:
```rust
let output = std::process::Command::new("ffmpeg")
    .args(&[
        "-i", video_path.to_str().unwrap(),
        "-ss", &clamped_time.to_string(),
        "-vframes", "1",
        "-q:v", "1",  // 最高品質
        "-compression_level", "0",  // 無圧縮
        "-y",
        output_path.to_str().unwrap(),
    ])
    .output()?;
```

### 2. PowerPointアスペクト比設定

**要件**:
- スライドサイズ: 16:9（1920x1080相当）
- EMU単位: 9144000 x 5143500（PowerPoint内部単位）
- 画像を中央配置

**実装**:
```xml
<!-- presentation.xml -->
<p:sldSz cx="9144000" cy="5143500" type="screen16x9"/>
```

### 3. 画像配置の最適化

**要件**:
- 画像をスライド全体に配置
- アスペクト比を維持
- 中央配置

**実装**:
```xml
<!-- slideN.xml -->
<p:pic>
  <p:spPr>
    <a:xfrm>
      <a:off x="0" y="0"/>
      <a:ext cx="9144000" cy="5143500"/>
    </a:xfrm>
  </p:spPr>
</p:pic>
```

## Success Criteria

- ✅ フレーム画像が高品質（文字が読める）
- ✅ アスペクト比が正しい（歪みなし）
- ✅ PowerPointで正しく表示
- ✅ ファイルサイズが適切（過度に大きくない）

---
**Created**: 2025-11-10
