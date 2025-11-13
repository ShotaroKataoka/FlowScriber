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

@_cdecl("swift_get_display_at_point")
public func swift_get_display_at_point(
    x: Double,
    y: Double,
    callback: @escaping @convention(c) (UnsafePointer<CChar>?) -> Void
) {
    // Convert from CGEvent coordinate system to NSScreen coordinate system
    // CGEvent uses bottom-left origin, NSScreen uses top-left origin
    guard let mainScreen = NSScreen.main else {
        "{}".withCString { ptr in callback(ptr) }
        return
    }
    
    let mainScreenHeight = mainScreen.frame.height
    let flippedY = mainScreenHeight - y
    let point = NSPoint(x: x, y: flippedY)
    
    guard let screen = NSScreen.screens.first(where: { screen in
        NSMouseInRect(point, screen.frame, false)
    }) else {
        "{}".withCString { ptr in callback(ptr) }
        return
    }
    
    let deviceDesc = screen.deviceDescription
    let screenNumber = deviceDesc[NSDeviceDescriptionKey("NSScreenNumber")] as? CGDirectDisplayID ?? 0
    
    let relativeX = point.x - screen.frame.origin.x
    let relativeY = point.y - screen.frame.origin.y
    
    // Convert to image coordinate system (top-left origin)
    // NSScreen uses top-left origin, but relativeY is from top
    // For image coordinates, we need to flip Y within the screen
    let imageY = screen.frame.height - relativeY
    
    let result: [String: Any] = [
        "id": String(screenNumber),
        "width": Int(screen.frame.width),
        "height": Int(screen.frame.height),
        "x": relativeX,
        "y": imageY
    ]
    
    if let jsonData = try? JSONSerialization.data(withJSONObject: result),
       let jsonString = String(data: jsonData, encoding: .utf8) {
        jsonString.withCString { ptr in callback(ptr) }
    } else {
        "{}".withCString { ptr in callback(ptr) }
    }
}
