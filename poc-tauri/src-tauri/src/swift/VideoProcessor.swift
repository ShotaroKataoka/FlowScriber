import AVFoundation
import AppKit

@available(macOS 10.15, *)
class VideoProcessor {
    func extractFrame(videoPath: String, timestamp: Double, outputPath: String) throws {
        let videoURL = URL(fileURLWithPath: videoPath)
        let asset = AVAsset(url: videoURL)
        
        // Create image generator
        let generator = AVAssetImageGenerator(asset: asset)
        generator.requestedTimeToleranceBefore = .zero
        generator.requestedTimeToleranceAfter = .zero
        generator.appliesPreferredTrackTransform = true
        
        // Generate image at timestamp
        let time = CMTime(seconds: timestamp, preferredTimescale: 600)
        let cgImage = try generator.copyCGImage(at: time, actualTime: nil)
        
        // Convert to NSImage and save as PNG
        let size = NSSize(width: cgImage.width, height: cgImage.height)
        let image = NSImage(cgImage: cgImage, size: size)
        
        guard let tiffData = image.tiffRepresentation,
              let bitmapImage = NSBitmapImageRep(data: tiffData),
              let pngData = bitmapImage.representation(using: .png, properties: [:]) else {
            throw NSError(domain: "VideoProcessor", code: 1, 
                         userInfo: [NSLocalizedDescriptionKey: "Failed to convert image to PNG"])
        }
        
        try pngData.write(to: URL(fileURLWithPath: outputPath))
    }
}

@available(macOS 10.15, *)
class ImageMetadata {
    func getDimensions(path: String) throws -> (Int, Int) {
        let url = URL(fileURLWithPath: path)
        
        // Try as video first
        let asset = AVAsset(url: url)
        if let track = asset.tracks(withMediaType: .video).first {
            let size = track.naturalSize.applying(track.preferredTransform)
            return (Int(abs(size.width)), Int(abs(size.height)))
        }
        
        // Fallback to image
        if let image = NSImage(contentsOfFile: path) {
            return (Int(image.size.width), Int(image.size.height))
        }
        
        throw NSError(domain: "ImageMetadata", code: 2,
                     userInfo: [NSLocalizedDescriptionKey: "Unsupported file format"])
    }
}
