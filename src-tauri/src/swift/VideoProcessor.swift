import AVFoundation
import AppKit

@available(macOS 10.15, *)
class VideoProcessor {
    func extractFrame(videoPath: String, timestamp: Double, outputPath: String) throws {
        let videoURL = URL(fileURLWithPath: videoPath)
        
        // Check if file exists
        guard FileManager.default.fileExists(atPath: videoPath) else {
            throw NSError(domain: "VideoProcessor", code: 1,
                         userInfo: [NSLocalizedDescriptionKey: "Video file does not exist: \(videoPath)"])
        }
        
        let asset = AVAsset(url: videoURL)
        
        // Wait for asset to load synchronously
        let semaphore = DispatchSemaphore(value: 0)
        var loadError: Error?
        var isReadable = false
        
        asset.loadValuesAsynchronously(forKeys: ["tracks", "duration", "playable"]) {
            var error: NSError?
            let tracksStatus = asset.statusOfValue(forKey: "tracks", error: &error)
            let durationStatus = asset.statusOfValue(forKey: "duration", error: &error)
            
            if tracksStatus == .loaded && durationStatus == .loaded {
                isReadable = true
            } else {
                let errorMsg = "Failed to load asset - tracks: \(tracksStatus.rawValue), duration: \(durationStatus.rawValue)"
                loadError = error ?? NSError(domain: "VideoProcessor", code: 2,
                                            userInfo: [NSLocalizedDescriptionKey: errorMsg])
            }
            semaphore.signal()
        }
        
        semaphore.wait()
        
        if let error = loadError {
            throw error
        }
        
        guard isReadable else {
            throw NSError(domain: "VideoProcessor", code: 3,
                         userInfo: [NSLocalizedDescriptionKey: "Video file is not readable: \(videoPath)"])
        }
        
        // Check video duration
        let duration = asset.duration.seconds
        guard duration > 0 else {
            throw NSError(domain: "VideoProcessor", code: 4,
                         userInfo: [NSLocalizedDescriptionKey: "Video has invalid duration: \(duration)"])
        }
        
        // Clamp timestamp to valid range
        let clampedTimestamp = min(max(timestamp, 0), duration - 0.1)
        
        // Create image generator
        let generator = AVAssetImageGenerator(asset: asset)
        generator.requestedTimeToleranceBefore = .zero
        generator.requestedTimeToleranceAfter = .zero
        generator.appliesPreferredTrackTransform = true
        
        // Generate image at timestamp
        let time = CMTime(seconds: clampedTimestamp, preferredTimescale: 600)
        
        do {
            let cgImage = try generator.copyCGImage(at: time, actualTime: nil)
            
            // Convert to NSImage and save as PNG
            let size = NSSize(width: cgImage.width, height: cgImage.height)
            let image = NSImage(cgImage: cgImage, size: size)
            
            guard let tiffData = image.tiffRepresentation,
                  let bitmapImage = NSBitmapImageRep(data: tiffData),
                  let pngData = bitmapImage.representation(using: .png, properties: [:]) else {
                throw NSError(domain: "VideoProcessor", code: 5, 
                             userInfo: [NSLocalizedDescriptionKey: "Failed to convert image to PNG"])
            }
            
            try pngData.write(to: URL(fileURLWithPath: outputPath))
        } catch let error as NSError {
            let errorMsg = "Failed to extract frame at \(timestamp)s (clamped: \(clampedTimestamp)s, duration: \(duration)s): \(error.localizedDescription) (code: \(error.code), domain: \(error.domain))"
            throw NSError(domain: "VideoProcessor", code: 6,
                         userInfo: [NSLocalizedDescriptionKey: errorMsg])
        }
    }
}

@available(macOS 10.15, *)
class ImageMetadata {
    func getDimensions(path: String) throws -> (Int, Int) {
        let url = URL(fileURLWithPath: path)
        
        // Check if file exists
        guard FileManager.default.fileExists(atPath: path) else {
            throw NSError(domain: "ImageMetadata", code: 1,
                         userInfo: [NSLocalizedDescriptionKey: "File does not exist: \(path)"])
        }
        
        // Try as video first
        let asset = AVAsset(url: url)
        
        // Wait for asset to load synchronously
        let semaphore = DispatchSemaphore(value: 0)
        var tracks: [AVAssetTrack]?
        
        asset.loadValuesAsynchronously(forKeys: ["tracks"]) {
            var error: NSError?
            let status = asset.statusOfValue(forKey: "tracks", error: &error)
            if status == .loaded {
                tracks = asset.tracks(withMediaType: .video)
            }
            semaphore.signal()
        }
        
        semaphore.wait()
        
        if let track = tracks?.first {
            let size = track.naturalSize.applying(track.preferredTransform)
            return (Int(abs(size.width)), Int(abs(size.height)))
        }
        
        // Fallback to image
        if let image = NSImage(contentsOfFile: path) {
            return (Int(image.size.width), Int(image.size.height))
        }
        
        throw NSError(domain: "ImageMetadata", code: 2,
                     userInfo: [NSLocalizedDescriptionKey: "Unsupported file format: \(path)"])
    }
}
