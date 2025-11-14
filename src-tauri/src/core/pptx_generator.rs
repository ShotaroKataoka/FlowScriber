use anyhow::{Context, Result};
use crate::core::{PlatformImageMetadata, ImageMetadataTrait};
use crate::models::edit::SessionEdits;
use crate::models::click::ClickEvent;
use crate::models::marker::MarkerSettings;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use walkdir::WalkDir;
use zip::read::ZipArchive;
use zip::write::{FileOptions, ZipWriter};
use zip::CompressionMethod;

// Template size (1280x720 at 96 DPI)
const TEMPLATE_WIDTH_EMU: i64 = 12192000;   // 1280 * 9525
const TEMPLATE_HEIGHT_EMU: i64 = 6858000;   // 720 * 9525

pub struct PowerPointGenerator {
    template_path: PathBuf,
    metadata: PlatformImageMetadata,
}

impl PowerPointGenerator {
    pub fn new(template_path: PathBuf) -> Self {
        Self {
            template_path,
            metadata: PlatformImageMetadata::new(),
        }
    }

    /// Calculate image display size to fit in template while preserving aspect ratio
    fn calculate_image_size(image_width_emu: i64, image_height_emu: i64) -> (i64, i64, i64, i64) {
        // Calculate scale to fit in template
        let scale = f64::min(
            TEMPLATE_WIDTH_EMU as f64 / image_width_emu as f64,
            TEMPLATE_HEIGHT_EMU as f64 / image_height_emu as f64
        );
        
        // Calculate scaled dimensions
        let scaled_width = (image_width_emu as f64 * scale) as i64;
        let scaled_height = (image_height_emu as f64 * scale) as i64;
        
        // Calculate center offset
        let offset_x = (TEMPLATE_WIDTH_EMU - scaled_width) / 2;
        let offset_y = (TEMPLATE_HEIGHT_EMU - scaled_height) / 2;
        
        (scaled_width, scaled_height, offset_x, offset_y)
    }

    /// 画像の解像度を取得（EMU単位で返す）
    fn get_image_dimensions_emu(&self, image_path: &Path) -> Result<(i64, i64)> {
        // Use native platform implementation
        let (width, height) = self.metadata.get_dimensions(image_path)?;

        // ピクセルをEMUに変換（96 DPI基準）
        // 1 inch = 914400 EMU
        // 1 inch = 96 pixels (at 96 DPI)
        // 1 pixel = 914400 / 96 = 9525 EMU
        let width_emu = (width as i64) * 9525;
        let height_emu = (height as i64) * 9525;

        println!("Image dimensions: {}x{} pixels = {}x{} EMU", width, height, width_emu, height_emu);

        Ok((width_emu, height_emu))
    }

    fn load_clicks(&self, session_id: &str) -> Result<(Vec<ClickEvent>, Option<(u32, u32)>)> {
        // Get base directory from environment or default
        let base_dir = std::env::var("FLOWSCRIBER_BASE_DIR")
            .unwrap_or_else(|_| {
                dirs::video_dir()
                    .unwrap_or_else(|| PathBuf::from("."))
                    .join("FlowScriber")
                    .to_string_lossy()
                    .to_string()
            });
        
        let session_dir = PathBuf::from(&base_dir).join(session_id);
        let clicks_path = session_dir.join("flowscriber/clicks.json");
        
        if !clicks_path.exists() {
            println!("Warning: clicks.json not found, markers will be skipped");
            return Ok((Vec::new(), None));
        }
        
        let content = fs::read_to_string(&clicks_path)
            .context("Failed to read clicks.json")?;
        let mut clicks: Vec<ClickEvent> = serde_json::from_str(&content)
            .context("Failed to parse clicks.json")?;
        
        let mut recording_resolution = None;
        
        // Load recording display ID and resolution from session.json
        let session_json_path = session_dir.join("flowscriber/session.json");
        if let Ok(session_content) = fs::read_to_string(&session_json_path) {
            if let Ok(session_info) = serde_json::from_str::<serde_json::Value>(&session_content) {
                if let Some(recording_display_id) = session_info.get("recording_display_id").and_then(|v| v.as_str()) {
                    // Filter clicks to only include those from the recording display
                    clicks.retain(|click| click.display_id == recording_display_id);
                    println!("Filtered clicks to recording display: {} ({} clicks)", recording_display_id, clicks.len());
                }
                
                // Load recording display resolution
                if let (Some(width), Some(height)) = (
                    session_info.get("recording_display_width").and_then(|v| v.as_u64()),
                    session_info.get("recording_display_height").and_then(|v| v.as_u64())
                ) {
                    recording_resolution = Some((width as u32, height as u32));
                    println!("Loaded recording display resolution: {}x{}", width, height);
                }
            }
        }
        
        Ok((clicks, recording_resolution))
    }

    fn find_closest_click(clicks: &[ClickEvent], timestamp: f64) -> Option<&ClickEvent> {
        let result = clicks.iter()
            .min_by(|a, b| {
                let diff_a = (a.relative_time - timestamp).abs();
                let diff_b = (b.relative_time - timestamp).abs();
                diff_a.partial_cmp(&diff_b).unwrap()
            })
            .filter(|click| (click.relative_time - timestamp).abs() < 0.1); // 100ms tolerance
        
        if let Some(click) = result {
            println!("  → Found click at {:.3}s ({:.1}, {:.1}) for timestamp {:.3}s (diff: {:.3}s)", 
                click.relative_time, click.x, click.y, timestamp, (click.relative_time - timestamp).abs());
        } else {
            println!("  → No click found for timestamp {:.3}s", timestamp);
        }
        
        result
    }

    fn generate_marker_xml(&self, click: &ClickEvent, settings: &MarkerSettings, id: u32, slide_offset_x: i64, slide_offset_y: i64, image_width_emu: i64, image_height_emu: i64, scaled_width: i64, scaled_height: i64) -> String {
        // Convert pixel to EMU (1 pixel = 9525 EMU at 96 DPI)
        // Size is height, width = height * 1.5 (horizontal aspect ratio)
        let marker_height_emu = (settings.size as i64) * 9525;
        let marker_width_emu = (marker_height_emu as f64 * 1.5) as i64;
        
        // click.x/y are already in the recorded video's coordinate system
        // Convert directly to EMU
        let click_x_emu = (click.x * 9525.0) as i64;
        let click_y_emu = (click.y * 9525.0) as i64;
        
        // Scale to fit the displayed (scaled) image size
        let scale_x = scaled_width as f64 / image_width_emu as f64;
        let scale_y = scaled_height as f64 / image_height_emu as f64;
        
        let click_x_emu_scaled = (click_x_emu as f64 * scale_x) as i64;
        let click_y_emu_scaled = (click_y_emu as f64 * scale_y) as i64;
        
        println!("Click: ({:.1}, {:.1}) -> {} EMU -> {} EMU (scaled)", click.x, click.y, click_x_emu, click_x_emu_scaled);
        
        // Calculate marker position (centered on click, with slide offset)
        let marker_x_emu = slide_offset_x + click_x_emu_scaled - (marker_width_emu / 2);
        let marker_y_emu = slide_offset_y + click_y_emu_scaled - (marker_height_emu / 2);
        
        // Convert pt to EMU (1 pt = 12700 EMU)
        let line_width_emu = (settings.line_width as i64) * 12700;
        
        // Remove # from hex color
        let color_hex = settings.color.trim_start_matches('#');
        
        // Get shape name
        let shape_name = settings.shape.to_pptx_shape();
        
        format!(
            r#"<p:sp>
  <p:nvSpPr>
    <p:cNvPr id="{}" name="Click Marker"/>
    <p:cNvSpPr/>
    <p:nvPr/>
  </p:nvSpPr>
  <p:spPr>
    <a:xfrm>
      <a:off x="{}" y="{}"/>
      <a:ext cx="{}" cy="{}"/>
    </a:xfrm>
    <a:prstGeom prst="{}">
      <a:avLst/>
    </a:prstGeom>
    <a:noFill/>
    <a:ln w="{}">
      <a:solidFill>
        <a:srgbClr val="{}"/>
      </a:solidFill>
    </a:ln>
  </p:spPr>
  <p:txBody>
    <a:bodyPr/>
    <a:lstStyle/>
    <a:p/>
  </p:txBody>
</p:sp>"#,
            id, marker_x_emu, marker_y_emu, marker_width_emu, marker_height_emu,
            shape_name, line_width_emu, color_hex
        )
    }

    pub fn generate(&self, session_id: &str, image_paths: &[PathBuf], edits: &SessionEdits, output_path: &Path) -> Result<()> {
        let temp_dir = std::env::temp_dir().join("flowscriber_pptx");

        // 1. Extract template
        self.extract_template(&temp_dir)?;

        // 2. Load marker settings
        let marker_settings = edits.marker_settings.clone().unwrap_or_default();
        
        // 3. Load clicks.json and recording resolution if markers are enabled
        let (clicks, recording_resolution) = if marker_settings.enabled {
            self.load_clicks(session_id)?
        } else {
            (Vec::new(), None)
        };

        // 4. Get image dimensions from first image
        let (image_width_emu, image_height_emu) = if !image_paths.is_empty() {
            self.get_image_dimensions_emu(&image_paths[0])?
        } else {
            (TEMPLATE_WIDTH_EMU, TEMPLATE_HEIGHT_EMU)
        };

        // 5. Use recording resolution if available, otherwise fallback to image size
        let (recording_width_emu, recording_height_emu) = if let Some((width, height)) = recording_resolution {
            let width_emu = (width as i64) * 9525;
            let height_emu = (height as i64) * 9525;
            println!("Using recording display resolution: {}x{} pixels = {}x{} EMU", width, height, width_emu, height_emu);
            (width_emu, height_emu)
        } else {
            println!("No recording resolution found, using image size as fallback");
            (image_width_emu, image_height_emu)
        };

        // 6. Calculate display size to fit in template
        let (scaled_width, scaled_height, offset_x, offset_y) = 
            Self::calculate_image_size(image_width_emu, image_height_emu);

        println!("Template size: {}x{} EMU", TEMPLATE_WIDTH_EMU, TEMPLATE_HEIGHT_EMU);
        println!("Image size: {}x{} EMU", image_width_emu, image_height_emu);
        println!("Scaled size: {}x{} EMU", scaled_width, scaled_height);
        println!("Offset: ({}, {})", offset_x, offset_y);

        // 7. Generate slides with markers
        self.generate_slides(image_paths, edits, &clicks, &marker_settings, &temp_dir, recording_width_emu, recording_height_emu, scaled_width, scaled_height, offset_x, offset_y)?;

        // 8. Update presentation.xml
        self.update_presentation(image_paths.len(), &temp_dir)?;

        // 9. Update presentation.xml.rels
        self.update_presentation_rels(image_paths.len(), &temp_dir)?;

        // 10. Update Content_Types.xml
        self.update_content_types(image_paths.len(), &temp_dir)?;

        // 11. Create PPTX
        self.create_pptx(&temp_dir, output_path)?;

        // 12. Cleanup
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

    fn generate_slides(&self, image_paths: &[PathBuf], edits: &SessionEdits, clicks: &[ClickEvent], marker_settings: &MarkerSettings, temp_dir: &Path, image_width_emu: i64, image_height_emu: i64, scaled_width: i64, scaled_height: i64, offset_x: i64, offset_y: i64) -> Result<()> {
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

            // Get frame timestamp
            let frame = edits.frames.iter()
                .filter(|f| !f.deleted)
                .nth(i);
            
            // Find closest click for this frame
            let marker_xml = if marker_settings.enabled {
                if let Some(frame) = frame {
                    // Use original_timestamp if available, otherwise use adjusted_timestamp
                    let search_timestamp = frame.original_timestamp.unwrap_or(frame.adjusted_timestamp);
                    println!("Frame {}: original={:?}, adjusted={:.3}, search={:.3}", 
                        i + 1, frame.original_timestamp, frame.adjusted_timestamp, search_timestamp);
                    if let Some(click) = Self::find_closest_click(clicks, search_timestamp) {
                        self.generate_marker_xml(click, marker_settings, 3, offset_x, offset_y, image_width_emu, image_height_emu, scaled_width, scaled_height)
                    } else {
                        String::new()
                    }
                } else {
                    String::new()
                }
            } else {
                String::new()
            };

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
<a:xfrm><a:off x="{}" y="{}"/><a:ext cx="{}" cy="{}"/></a:xfrm>
<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
</p:spPr>
</p:pic>
{}
</p:spTree>
</p:cSld>
<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>"#,
                slide_num, offset_x, offset_y, scaled_width, scaled_height, marker_xml
            );

            fs::write(
                temp_dir.join(format!("ppt/slides/slide{}.xml", slide_num)),
                slide_xml,
            )?;

            // Generate slide rels
            let slide_rels = format!(
                r#"<?xml version='1.0' encoding='UTF-8' standalone='yes'?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout7.xml"/>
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

    fn update_presentation(&self, slide_count: usize, temp_dir: &Path) -> Result<()> {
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
            TEMPLATE_WIDTH_EMU,
            TEMPLATE_HEIGHT_EMU,
            TEMPLATE_HEIGHT_EMU,
            TEMPLATE_WIDTH_EMU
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

        // Add PNG definition if not exists
        let with_png = if !original.contains("image/png") {
            original.replace(
                "<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">",
                "<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"png\" ContentType=\"image/png\"/>"
            )
        } else {
            original
        };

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
        let updated = with_png.replace("</Types>", &format!("{}</Types>", slide_overrides.join("")));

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
