# Design: PowerPoint Generation

## Architecture

### Component Structure
```
src-tauri/src/
├── core/
│   └── pptx_generator.rs  # PowerPoint生成ロジック
├── commands/
│   └── export.rs          # Tauriコマンド
└── models/
    └── frame.rs           # Frame定義（既存）
```

## PowerPoint Generator Design

### Core Module

```rust
// src-tauri/src/core/pptx_generator.rs

use std::fs;
use std::path::{Path, PathBuf};
use zip::write::{FileOptions, ZipWriter};
use zip::CompressionMethod;
use anyhow::{Context, Result};

pub struct PowerPointGenerator {
    frames: Vec<Frame>,
    output_path: PathBuf,
    temp_dir: PathBuf,
}

impl PowerPointGenerator {
    pub fn new(frames: Vec<Frame>, output_path: PathBuf) -> Self {
        let temp_dir = std::env::temp_dir().join("flowscriber_pptx");
        Self {
            frames,
            output_path,
            temp_dir,
        }
    }
    
    pub fn generate(&self) -> Result<()> {
        // 1. Create temp directory structure
        self.create_directory_structure()?;
        
        // 2. Generate XML files
        self.generate_content_types()?;
        self.generate_rels()?;
        self.generate_presentation()?;
        self.generate_slides()?;
        
        // 3. Copy images
        self.copy_images()?;
        
        // 4. ZIP into .pptx
        self.create_pptx()?;
        
        // 5. Cleanup
        self.cleanup()?;
        
        Ok(())
    }
    
    fn create_directory_structure(&self) -> Result<()> {
        fs::create_dir_all(&self.temp_dir)?;
        fs::create_dir_all(self.temp_dir.join("_rels"))?;
        fs::create_dir_all(self.temp_dir.join("ppt/_rels"))?;
        fs::create_dir_all(self.temp_dir.join("ppt/slides/_rels"))?;
        fs::create_dir_all(self.temp_dir.join("ppt/media"))?;
        fs::create_dir_all(self.temp_dir.join("ppt/slideLayouts"))?;
        fs::create_dir_all(self.temp_dir.join("ppt/slideMasters"))?;
        fs::create_dir_all(self.temp_dir.join("docProps"))?;
        Ok(())
    }
    
    fn generate_content_types(&self) -> Result<()> {
        let xml = format!(
            r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  {}
  <Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>
  <Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>"#,
            self.frames.iter().enumerate()
                .map(|(i, _)| format!(r#"  <Override PartName="/ppt/slides/slide{}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>"#, i + 1))
                .collect::<Vec<_>>()
                .join("\n")
        );
        
        fs::write(self.temp_dir.join("[Content_Types].xml"), xml)?;
        Ok(())
    }
    
    fn generate_rels(&self) -> Result<()> {
        // Root .rels
        let root_rels = r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>"#;
        fs::write(self.temp_dir.join("_rels/.rels"), root_rels)?;
        
        // Presentation .rels
        let pres_rels = format!(
            r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  {}
  <Relationship Id="rId{}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>
</Relationships>"#,
            self.frames.iter().enumerate()
                .map(|(i, _)| format!(r#"  <Relationship Id="rId{}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide{}.xml"/>"#, i + 1, i + 1))
                .collect::<Vec<_>>()
                .join("\n"),
            self.frames.len() + 1
        );
        fs::write(self.temp_dir.join("ppt/_rels/presentation.xml.rels"), pres_rels)?;
        
        // Slide .rels (for each slide)
        for (i, _) in self.frames.iter().enumerate() {
            let slide_rels = format!(
                r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image{}.png"/>
</Relationships>"#,
                i + 1
            );
            fs::write(
                self.temp_dir.join(format!("ppt/slides/_rels/slide{}.xml.rels", i + 1)),
                slide_rels
            )?;
        }
        
        Ok(())
    }
    
    fn generate_presentation(&self) -> Result<()> {
        let xml = format!(
            r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldMasterIdLst>
    <p:sldMasterId id="2147483648" r:id="rId{}"/>
  </p:sldMasterIdLst>
  <p:sldIdLst>
    {}
  </p:sldIdLst>
  <p:sldSz cx="9144000" cy="6858000"/>
</p:presentation>"#,
            self.frames.len() + 1,
            self.frames.iter().enumerate()
                .map(|(i, _)| format!(r#"    <p:sldId id="{}" r:id="rId{}"/>"#, 256 + i, i + 1))
                .collect::<Vec<_>>()
                .join("\n")
        );
        
        fs::write(self.temp_dir.join("ppt/presentation.xml"), xml)?;
        Ok(())
    }
    
    fn generate_slides(&self) -> Result<()> {
        for (i, _) in self.frames.iter().enumerate() {
            let slide_xml = format!(
                r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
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
      <p:pic>
        <p:nvPicPr>
          <p:cNvPr id="2" name="Image {}"/>
          <p:cNvPicPr>
            <a:picLocks noChangeAspect="1"/>
          </p:cNvPicPr>
          <p:nvPr/>
        </p:nvPicPr>
        <p:blipFill>
          <a:blip r:embed="rId2"/>
          <a:stretch>
            <a:fillRect/>
          </a:stretch>
        </p:blipFill>
        <p:spPr>
          <a:xfrm>
            <a:off x="0" y="0"/>
            <a:ext cx="9144000" cy="6858000"/>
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
</p:sld>"#,
                i + 1
            );
            
            fs::write(
                self.temp_dir.join(format!("ppt/slides/slide{}.xml", i + 1)),
                slide_xml
            )?;
        }
        
        Ok(())
    }
    
    fn copy_images(&self) -> Result<()> {
        for (i, frame) in self.frames.iter().enumerate() {
            let src = &frame.thumbnail_path;
            let dst = self.temp_dir.join(format!("ppt/media/image{}.png", i + 1));
            fs::copy(src, dst)?;
        }
        Ok(())
    }
    
    fn create_pptx(&self) -> Result<()> {
        let file = fs::File::create(&self.output_path)?;
        let mut zip = ZipWriter::new(file);
        let options = FileOptions::default()
            .compression_method(CompressionMethod::Deflated);
        
        // Walk through temp directory and add all files
        for entry in walkdir::WalkDir::new(&self.temp_dir) {
            let entry = entry?;
            let path = entry.path();
            
            if path.is_file() {
                let relative_path = path.strip_prefix(&self.temp_dir)?;
                let zip_path = relative_path.to_str().unwrap();
                
                zip.start_file(zip_path, options)?;
                let content = fs::read(path)?;
                zip.write_all(&content)?;
            }
        }
        
        zip.finish()?;
        Ok(())
    }
    
    fn cleanup(&self) -> Result<()> {
        fs::remove_dir_all(&self.temp_dir)?;
        Ok(())
    }
}
```

### Minimal XML Files

**slideMaster1.xml** (minimal):
```xml
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr>
        <p:cNvPr id="1" name=""/>
        <p:cNvGrpSpPr/>
        <p:nvPr/>
      </p:nvGrpSpPr>
      <p:grpSpPr/>
    </p:spTree>
  </p:cSld>
  <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
  <p:sldLayoutIdLst>
    <p:sldLayoutId id="2147483649" r:id="rId1"/>
  </p:sldLayoutIdLst>
</p:sldMaster>
```

**slideLayout1.xml** (minimal):
```xml
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank">
  <p:cSld name="Blank">
    <p:spTree>
      <p:nvGrpSpPr>
        <p:cNvPr id="1" name=""/>
        <p:cNvGrpSpPr/>
        <p:nvPr/>
      </p:nvGrpSpPr>
      <p:grpSpPr/>
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr>
    <a:masterClrMapping/>
  </p:clrMapOvr>
</p:sldLayout>
```

**core.xml**:
```xml
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>FlowScriber Presentation</dc:title>
  <dc:creator>FlowScriber</dc:creator>
  <dcterms:created xsi:type="dcterms:W3CDTF">2025-01-01T00:00:00Z</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">2025-01-01T00:00:00Z</dcterms:modified>
</cp:coreProperties>
```

**app.xml**:
```xml
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>FlowScriber</Application>
</Properties>
```

## Tauri Command

```rust
// src-tauri/src/commands/export.rs

use crate::core::pptx_generator::PowerPointGenerator;
use crate::models::frame::Frame;
use std::path::PathBuf;

#[tauri::command]
pub async fn export_to_powerpoint(
    frames: Vec<Frame>,
    output_path: String,
) -> Result<String, String> {
    let generator = PowerPointGenerator::new(
        frames,
        PathBuf::from(output_path)
    );
    
    generator.generate()
        .map(|_| "PowerPoint exported successfully".to_string())
        .map_err(|e| format!("Export failed: {}", e))
}
```

## UI Integration

```tsx
// poc-tauri/src/components/pages/TimelineCanvas.tsx

import { save } from '@tauri-apps/plugin-dialog';
import { invoke } from '@tauri-apps/api/core';

const handleExportPowerPoint = async () => {
  const path = await save({
    defaultPath: 'presentation.pptx',
    filters: [{ name: 'PowerPoint', extensions: ['pptx'] }]
  });
  
  if (!path) return;
  
  setIsExporting(true);
  try {
    await invoke('export_to_powerpoint', {
      frames: selectedFrames,
      outputPath: path
    });
    setToast({ message: 'PowerPoint exported!', type: 'success' });
  } catch (e) {
    setToast({ message: `Export failed: ${e}`, type: 'error' });
  } finally {
    setIsExporting(false);
  }
};

// Add button
<Button
  onClick={handleExportPowerPoint}
  disabled={selectedFrames.length === 0 || isExporting}
>
  {isExporting ? 'Exporting...' : 'Export to PowerPoint'}
</Button>
```

---
**Created**: 2025-11-09
