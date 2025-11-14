import Foundation
import AVFoundation
import ScreenCaptureKit
import ApplicationServices

@objc public class PermissionManager: NSObject {
    
    /// Request screen recording permission by attempting to get shareable content
    @objc public static func requestScreenRecordingPermission() -> Bool {
        if #available(macOS 12.3, *) {
            let semaphore = DispatchSemaphore(value: 0)
            var success = false
            
            SCShareableContent.getWithCompletionHandler { content, error in
                if error == nil {
                    success = true
                }
                semaphore.signal()
            }
            
            semaphore.wait()
            return success
        }
        return false
    }
    
    /// Request accessibility permission by attempting to create an event tap
    @objc public static func requestAccessibilityPermission() -> Bool {
        let options = NSDictionary(object: kCFBooleanTrue!, forKey: kAXTrustedCheckOptionPrompt.takeUnretainedValue() as NSString) as CFDictionary
        return AXIsProcessTrustedWithOptions(options)
    }
    
    /// Request input monitoring permission (same as accessibility on modern macOS)
    @objc public static func requestInputMonitoringPermission() -> Bool {
        // Input monitoring uses the same permission as accessibility
        let options = NSDictionary(object: kCFBooleanTrue!, forKey: kAXTrustedCheckOptionPrompt.takeUnretainedValue() as NSString) as CFDictionary
        return AXIsProcessTrustedWithOptions(options)
    }
}
