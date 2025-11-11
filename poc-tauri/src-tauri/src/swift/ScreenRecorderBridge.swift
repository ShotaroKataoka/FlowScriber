import Foundation

@_cdecl("swift_recorder_create")
public func swift_recorder_create(outputPath: UnsafePointer<CChar>, width: Int32, height: Int32, fps: Int32, bitrate: Int32) -> UnsafeMutableRawPointer? {
    if #available(macOS 12.3, *) {
        let path = String(cString: outputPath)
        guard let recorder = try? ScreenRecorder(outputPath: path, width: Int(width), height: Int(height), fps: Int(fps), bitrate: Int(bitrate)) else {
            return nil
        }
        return Unmanaged.passRetained(recorder as AnyObject).toOpaque()
    }
    return nil
}

@_cdecl("swift_recorder_start")
public func swift_recorder_start(handle: UnsafeMutableRawPointer) -> Bool {
    if #available(macOS 12.3, *) {
        let recorder = Unmanaged<AnyObject>.fromOpaque(handle).takeUnretainedValue() as! ScreenRecorder
        
        let semaphore = DispatchSemaphore(value: 0)
        var success = false
        
        Task {
            do {
                try await recorder.start()
                success = true
            } catch {
                print("Failed to start recording: \(error)")
                success = false
            }
            semaphore.signal()
        }
        
        semaphore.wait()
        return success
    }
    return false
}

@_cdecl("swift_recorder_stop")
public func swift_recorder_stop(handle: UnsafeMutableRawPointer) -> Bool {
    if #available(macOS 12.3, *) {
        let recorder = Unmanaged<AnyObject>.fromOpaque(handle).takeUnretainedValue() as! ScreenRecorder
        
        let semaphore = DispatchSemaphore(value: 0)
        var success = false
        
        Task {
            do {
                try await recorder.stop()
                success = true
            } catch {
                print("Failed to stop recording: \(error)")
                success = false
            }
            semaphore.signal()
        }
        
        semaphore.wait()
        return success
    }
    return false
}

@_cdecl("swift_recorder_destroy")
public func swift_recorder_destroy(handle: UnsafeMutableRawPointer) {
    if #available(macOS 12.3, *) {
        Unmanaged<AnyObject>.fromOpaque(handle).release()
    }
}


