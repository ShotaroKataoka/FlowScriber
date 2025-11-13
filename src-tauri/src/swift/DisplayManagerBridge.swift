import ScreenCaptureKit
import Foundation
import CoreGraphics
import AppKit

@available(macOS 14.0, *)
@_cdecl("swift_capture_display_thumbnail")
public func swift_capture_display_thumbnail(
    displayId: UnsafePointer<CChar>,
    outputPath: UnsafePointer<CChar>
) -> Bool {
    let displayIdStr = String(cString: displayId)
    let outputPathStr = String(cString: outputPath)
    
    let semaphore = DispatchSemaphore(value: 0)
    var success = false
    
    Task {
        do {
            let content = try await SCShareableContent.current
            
            guard let display = content.displays.first(where: { String($0.displayID) == displayIdStr }) else {
                print("Display \(displayIdStr) not found")
                semaphore.signal()
                return
            }
            
            // Use ScreenCaptureKit to capture a single frame
            let filter = SCContentFilter(display: display, excludingWindows: [])
            let config = SCStreamConfiguration()
            config.width = 160
            config.height = 90
            config.pixelFormat = kCVPixelFormatType_32BGRA
            config.showsCursor = false
            
            // Capture single frame
            let image = try await SCScreenshotManager.captureImage(
                contentFilter: filter,
                configuration: config
            )
            
            // Convert to NSImage and save
            let nsImage = NSImage(cgImage: image, size: NSSize(width: 160, height: 90))
            guard let tiffData = nsImage.tiffRepresentation,
                  let bitmapRep = NSBitmapImageRep(data: tiffData),
                  let pngData = bitmapRep.representation(using: .png, properties: [:]) else {
                print("Failed to create PNG data")
                semaphore.signal()
                return
            }
            
            try pngData.write(to: URL(fileURLWithPath: outputPathStr))
            success = true
        } catch {
            print("Failed to capture thumbnail: \(error)")
        }
        semaphore.signal()
    }
    
    semaphore.wait()
    return success
}
