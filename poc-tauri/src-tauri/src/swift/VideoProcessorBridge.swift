import Foundation

// C FFI functions
@_cdecl("swift_extract_frame")
public func swift_extract_frame(
    videoPath: UnsafePointer<CChar>,
    timestamp: Double,
    outputPath: UnsafePointer<CChar>,
    errorOut: UnsafeMutablePointer<UnsafeMutablePointer<CChar>?>
) -> Bool {
    if #available(macOS 10.15, *) {
        let processor = VideoProcessor()
        do {
            try processor.extractFrame(
                videoPath: String(cString: videoPath),
                timestamp: timestamp,
                outputPath: String(cString: outputPath)
            )
            return true
        } catch {
            let errorMessage = error.localizedDescription
            errorOut.pointee = strdup(errorMessage)
            return false
        }
    } else {
        errorOut.pointee = strdup("macOS 10.15 or later required")
        return false
    }
}

@_cdecl("swift_get_dimensions")
public func swift_get_dimensions(
    path: UnsafePointer<CChar>,
    widthOut: UnsafeMutablePointer<Int32>,
    heightOut: UnsafeMutablePointer<Int32>,
    errorOut: UnsafeMutablePointer<UnsafeMutablePointer<CChar>?>
) -> Bool {
    if #available(macOS 10.15, *) {
        let metadata = ImageMetadata()
        do {
            let (width, height) = try metadata.getDimensions(path: String(cString: path))
            widthOut.pointee = Int32(width)
            heightOut.pointee = Int32(height)
            return true
        } catch {
            let errorMessage = error.localizedDescription
            errorOut.pointee = strdup(errorMessage)
            return false
        }
    } else {
        errorOut.pointee = strdup("macOS 10.15 or later required")
        return false
    }
}

@_cdecl("swift_free_string")
public func swift_free_string(ptr: UnsafeMutablePointer<CChar>) {
    free(ptr)
}
