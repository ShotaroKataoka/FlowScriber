use anyhow::Result;
use std::fs;
use std::path::{Path, PathBuf};
use walkdir::WalkDir;
use zip::write::{FileOptions, ZipWriter};
use zip::CompressionMethod;
use zip::read::ZipArchive;

fn main() -> Result<()> {
    println!("Testing FlowScriber Export...");
    
    // Get session thumbnails
    let session_dir = PathBuf::from(std::env::var("HOME")?)
        .join("Movies/FlowScriber/session_20251110_132433");
    
    let thumb_dir = session_dir.join("flowscriber/thumbnails");
    
    let mut thumbnails: Vec<PathBuf> = fs::read_dir(&thumb_dir)?
        .filter_map(|e| e.ok())
        .map(|e| e.path())
        .filter(|p| p.file_name().unwrap().to_str().unwrap().starts_with("thumb_frame_"))
        .collect();
    
    thumbnails.sort();
    
    println!("Found {} thumbnails", thumbnails.len());
    
    // Generate PowerPoint
    let template = "template_dark.pptx";
    let temp_dir = "temp_test_pptx";
    let output = "test_flowscriber_export.pptx";
    
    extract_template(template, temp_dir)?;
    generate_slides(&thumbnails, temp_dir)?;
    update_presentation(thumbnails.len(), temp_dir)?;
    update_presentation_rels(thumbnails.len(), temp_dir)?;
    update_content_types(thumbnails.len(), temp_dir)?;
    create_pptx(temp_dir, output)?;
    fs::remove_dir_all(temp_dir)?;
    
    println!("✅ Created {} with {} slides", output, thumbnails.len());
    Ok(())
}

fn extract_template(template: &str, temp_dir: &str) -> Result<()> {
    let file = fs::File::open(template)?;
    let mut archive = ZipArchive::new(file)?;
    
    for i in 0..archive.len() {
        let mut file = archive.by_index(i)?;
        let outpath = Path::new(temp_dir).join(file.name());
        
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

fn generate_slides(image_paths: &[PathBuf], temp_dir: &str) -> Result<()> {
    fs::create_dir_all(format!("{}/ppt/media", temp_dir))?;
    fs::create_dir_all(format!("{}/ppt/slides", temp_dir))?;
    fs::create_dir_all(format!("{}/ppt/slides/_rels", temp_dir))?;
    
    for (i, image_path) in image_paths.iter().enumerate() {
        let slide_num = i + 1;
        let dest = format!("{}/ppt/media/image{}.png", temp_dir, slide_num);
        fs::copy(image_path, dest)?;
        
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
<a:xfrm><a:off x="0" y="0"/><a:ext cx="9144000" cy="6858000"/></a:xfrm>
<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
</p:spPr>
</p:pic>
</p:spTree>
</p:cSld>
<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>"#,
            slide_num
        );
        
        fs::write(format!("{}/ppt/slides/slide{}.xml", temp_dir, slide_num), slide_xml)?;
        
        let slide_rels = format!(
            r#"<?xml version='1.0' encoding='UTF-8' standalone='yes'?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout8.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image{}.png"/>
</Relationships>"#,
            slide_num
        );
        
        fs::write(format!("{}/ppt/slides/_rels/slide{}.xml.rels", temp_dir, slide_num), slide_rels)?;
    }
    
    Ok(())
}

fn update_presentation(slide_count: usize, temp_dir: &str) -> Result<()> {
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
<p:sldSz cx="9144000" cy="6858000"/>
<p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>"#,
        slide_ids.join("\n")
    );
    
    fs::write(format!("{}/ppt/presentation.xml", temp_dir), xml)?;
    Ok(())
}

fn update_presentation_rels(slide_count: usize, temp_dir: &str) -> Result<()> {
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
    
    fs::write(format!("{}/ppt/_rels/presentation.xml.rels", temp_dir), xml)?;
    Ok(())
}

fn update_content_types(slide_count: usize, temp_dir: &str) -> Result<()> {
    let original = fs::read_to_string(format!("{}/[Content_Types].xml", temp_dir))?;
    
    let slide_overrides: Vec<String> = (0..slide_count)
        .map(|i| {
            format!(
                r#"<Override PartName="/ppt/slides/slide{}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>"#,
                i + 1
            )
        })
        .collect();
    
    let updated = original.replace("</Types>", &format!("{}</Types>", slide_overrides.join("")));
    
    fs::write(format!("{}/[Content_Types].xml", temp_dir), updated)?;
    Ok(())
}

fn create_pptx(temp_dir: &str, output: &str) -> Result<()> {
    let file = fs::File::create(output)?;
    let mut zip = ZipWriter::new(file);
    let options = FileOptions::default().compression_method(CompressionMethod::Deflated);
    
    for entry in WalkDir::new(temp_dir).into_iter().filter_map(|e| e.ok()) {
        let path = entry.path();
        if path.is_file() {
            let name = path.strip_prefix(Path::new(temp_dir))?;
            zip.start_file(name.to_string_lossy().to_string(), options)?;
            let content = fs::read(path)?;
            zip.write_all(&content)?;
        }
    }
    
    zip.finish()?;
    Ok(())
}
