import Foundation

@_cdecl("swift_request_screen_recording_permission")
public func swift_request_screen_recording_permission() -> Bool {
    return PermissionManager.requestScreenRecordingPermission()
}

@_cdecl("swift_request_accessibility_permission")
public func swift_request_accessibility_permission() -> Bool {
    return PermissionManager.requestAccessibilityPermission()
}

@_cdecl("swift_request_input_monitoring_permission")
public func swift_request_input_monitoring_permission() -> Bool {
    return PermissionManager.requestInputMonitoringPermission()
}
