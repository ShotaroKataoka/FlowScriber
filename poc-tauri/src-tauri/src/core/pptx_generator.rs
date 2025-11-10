use anyhow::{Context, Result};
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use walkdir::WalkDir;
use zip::read::ZipArchive;
use zip::write::{FileOptions, ZipWriter};
use zip::CompressionMethod;

pub struct PowerPointGenerator {
    template_path: PathBuf,
}

impl PowerPointGenerator {
    pub fn new(template_path: PathBuf) -> Self {
        Self { template_path }
    }

    /// 画像の解像度を取得（EMU単位で返す）
    fn get_image_dimensions_emu(&self, image_path: &Path) -> Result<(i64, i64)> {
        // ffprobeで画像の解像度を取得
        let output = std::process::Command::new("ffprobe")
            .args(&[
                "-v", "error",
                "-select_streams", "v:0",
                "-show_entries", "stream=width,height",
                "-of", "csv=p=0",
                image_path.to_str().unwrap(),
            ])
            .output()?;

        let output_str = String::from_utf8_lossy(&output.stdout);
        let parts: Vec<&str> = output_str.trim().split(',').collect();
        
        if parts.len() != 2 {
            return Err(anyhow::anyhow!("Failed to parse image dimensions"));
        }

        let width: i64 = parts[0].parse()?;
        let height: i64 = parts[1].parse()?;

        // ピクセルをEMUに変換（96 DPI基準）
        // 1 inch = 914400 EMU
        // 1 inch = 96 pixels (at 96 DPI)
        // 1 pixel = 914400 / 96 = 9525 EMU
        let width_emu = width * 9525;
        let height_emu = height * 9525;

        println!("Image dimensions: {}x{} pixels = {}x{} EMU", width, height, width_emu, height_emu);

        Ok((width_emu, height_emu))
    }

    pub fn generate(&self, image_paths: &[PathBuf], output_path: &Path) -> Result<()> {
        let temp_dir = std::env::temp_dir().join("flowscriber_pptx");

        // 1. Extract template
        self.extract_template(&temp_dir)?;

        // 2. Get image dimensions from first image
        let (width_emu, height_emu) = if !image_paths.is_empty() {
            self.get_image_dimensions_emu(&image_paths[0])?
        } else {
            // Default to 16:9 (1920x1080)
            (1920 * 9525, 1080 * 9525)
        };

        // 3. Generate slides
        self.generate_slides(image_paths, &temp_dir, width_emu, height_emu)?;

        // 4. Update presentation.xml
        self.update_presentation(image_paths.len(), &temp_dir, width_emu, height_emu)?;

        // 5. Update presentation.xml.rels
        self.update_presentation_rels(image_paths.len(), &temp_dir)?;

        // 6. Update Content_Types.xml
        self.update_content_types(image_paths.len(), &temp_dir)?;

        // 7. Create PPTX
        self.create_pptx(&temp_dir, output_path)?;

        // 7. Cleanup
        fs::remove_dir_all(&temp_dir)?;

        Ok(())
    }

    fn extract_template(&self, temp_dir: &Path) -> Result<()> {
        let file = fs::File::open(&self.template_path)
            .context("Failed to open template file")?;
        let mut archive = ZipArchive::new(file)?;

        for i in 0..archive.len() {
            let mut file = archive.by_index(i)?;
            let outpath = temp_dir.join(file.name());

            if file.name().ends_with('/') {
                fs::create_dir_all(&outpath)?;
            } else {
                if let Some(p) = outpath.parent() {
                    fs::create_dir_all(p)?;
                }
                let mut outfile = fs::File::create(&outpath)?;
                std::io::copy(&mut file, &mut outfile)?;
            }
        }

        Ok(())
    }

    fn generate_slides(&self, image_paths: &[PathBuf], temp_dir: &Path, width_emu: i64, height_emu: i64) -> Result<()> {
        // Create directories
        fs::create_dir_all(temp_dir.join("ppt/media"))?;
        fs::create_dir_all(temp_dir.join("ppt/slides"))?;
        fs::create_dir_all(temp_dir.join("ppt/slides/_rels"))?;

        // Copy images and generate slides
        for (i, image_path) in image_paths.iter().enumerate() {
            let slide_num = i + 1;

            // Copy image
            let dest = temp_dir.join(format!("ppt/media/image{}.png", slide_num));
            fs::copy(image_path, dest)
                .context(format!("Failed to copy image: {:?}", image_path))?;

            // Generate slide XML
            let slide_xml = format!(
                r#"<?xml version='1.0' encoding='UTF-8' standalone='yes'?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<p:cSld>
<p:spTree>
<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
<p:grpSpPr/>
<p:pic>
<p:nvPicPr>
<p:cNvPr id="2" name="Picture {}"/>
<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr>
<p:nvPr/>
</p:nvPicPr>
<p:blipFill>
<a:blip r:embed="rId2"/>
<a:stretch><a:fillRect/></a:stretch>
</p:blipFill>
<p:spPr>
<a:xfrm><a:off x="0" y="0"/><a:ext cx="{}" cy="{}"/></a:xfrm>
<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
</p:spPr>
</p:pic>
</p:spTree>
</p:cSld>
<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>"#,
                slide_num, width_emu, height_emu
            );

            fs::write(
                temp_dir.join(format!("ppt/slides/slide{}.xml", slide_num)),
                slide_xml,
            )?;

            // Generate slide rels
            let slide_rels = format!(
                r#"<?xml version='1.0' encoding='UTF-8' standalone='yes'?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout8.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image{}.png"/>
</Relationships>"#,
                slide_num
            );

            fs::write(
                temp_dir.join(format!("ppt/slides/_rels/slide{}.xml.rels", slide_num)),
                slide_rels,
            )?;
        }

        Ok(())
    }

    fn update_presentation(&self, slide_count: usize, temp_dir: &Path, width_emu: i64, height_emu: i64) -> Result<()> {
        let slide_ids: Vec<String> = (0..slide_count)
            .map(|i| format!(r#"<p:sldId id="{}" r:id="rId{}"/>"#, 256 + i, i + 2))
            .collect();

        let xml = format!(
            r#"<?xml version='1.0' encoding='UTF-8' standalone='yes'?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" saveSubsetFonts="1">
<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
<p:sldIdLst>
{}
</p:sldIdLst>
<p:sldSz cx="{}" cy="{}"/>
<p:notesSz cx="{}" cy="{}"/>
</p:presentation>"#,
            slide_ids.join("\n"),
            width_emu,
            height_emu,
            height_emu,
            width_emu
        );

        fs::write(temp_dir.join("ppt/presentation.xml"), xml)?;
        Ok(())
    }

    fn update_presentation_rels(&self, slide_count: usize, temp_dir: &Path) -> Result<()> {
        let slide_rels: Vec<String> = (0..slide_count)
            .map(|i| {
                format!(
                    r#"<Relationship Id="rId{}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide{}.xml"/>"#,
                    i + 2,
                    i + 1
                )
            })
            .collect();

        let xml = format!(
            r#"<?xml version='1.0' encoding='UTF-8' standalone='yes'?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>
{}
<Relationship Id="rId{}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/presProps" Target="presProps.xml"/>
<Relationship Id="rId{}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/viewProps" Target="viewProps.xml"/>
<Relationship Id="rId{}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>
<Relationship Id="rId{}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/tableStyles" Target="tableStyles.xml"/>
</Relationships>"#,
            slide_rels.join("\n"),
            slide_count + 2,
            slide_count + 3,
            slide_count + 4,
            slide_count + 5
        );

        fs::write(temp_dir.join("ppt/_rels/presentation.xml.rels"), xml)?;
        Ok(())
    }

    fn update_content_types(&self, slide_count: usize, temp_dir: &Path) -> Result<()> {
        // Read original Content_Types.xml
        let original = fs::read_to_string(temp_dir.join("[Content_Types].xml"))?;

        // Generate slide overrides
        let slide_overrides: Vec<String> = (0..slide_count)
            .map(|i| {
                format!(
                    r#"<Override PartName="/ppt/slides/slide{}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>"#,
                    i + 1
                )
            })
            .collect();

        // Insert before closing </Types>
        let updated = original.replace("</Types>", &format!("{}</Types>", slide_overrides.join("")));

        fs::write(temp_dir.join("[Content_Types].xml"), updated)?;
        Ok(())
    }

    fn create_pptx(&self, temp_dir: &Path, output_path: &Path) -> Result<()> {
        let file = fs::File::create(output_path)
            .context("Failed to create output file")?;
        let mut zip = ZipWriter::new(file);
        let options = FileOptions::default().compression_method(CompressionMethod::Deflated);

        for entry in WalkDir::new(temp_dir).into_iter().filter_map(|e| e.ok()) {
            let path = entry.path();
            if path.is_file() {
                let name = path.strip_prefix(temp_dir)?;
                zip.start_file(name.to_string_lossy().to_string(), options)?;
                let content = fs::read(path)?;
                zip.write_all(&content)?;
            }
        }

        zip.finish()?;
        Ok(())
    }
}
