import AVFoundation
import ScreenCaptureKit
import Foundation

@available(macOS 12.3, *)
class ScreenRecorder {
    private let assetWriter: AVAssetWriter
    private let videoInput: AVAssetWriterInput
    private var stream: SCStream?
    private let streamOutput: StreamOutput
    private var isRecording = false
    private let outputPath: String
    private let displayId: String?
    private let rustStartTime: Double
    
    init(outputPath: String, width: Int, height: Int, fps: Int, bitrate: Int, displayId: String?, rustStartTime: Double) throws {
        self.outputPath = outputPath
        self.displayId = displayId
        self.rustStartTime = rustStartTime
        let url = URL(fileURLWithPath: outputPath)
        
        // Auto-detect display size if width/height are 0
        var finalWidth = width
        var finalHeight = height
        
        if width == 0 && height == 0 {
            // Get display size synchronously
            let semaphore = DispatchSemaphore(value: 0)
            var detectedWidth = 1920
            var detectedHeight = 1080
            
            Task {
                do {
                    let content = try await SCShareableContent.current
                    let targetDisplay: SCDisplay?
                    
                    if let displayId = displayId {
                        targetDisplay = content.displays.first { String($0.displayID) == displayId }
                    } else {
                        targetDisplay = content.displays.first
                    }
                    
                    if let display = targetDisplay {
                        detectedWidth = display.width
                        detectedHeight = display.height
                    }
                } catch {
                    print("Failed to detect display size, using default 1920x1080")
                }
                semaphore.signal()
            }
            
            semaphore.wait()
            finalWidth = detectedWidth
            finalHeight = detectedHeight
            print("Auto-detected display size: \(finalWidth)x\(finalHeight)")
        }
        
        // Create AVAssetWriter
        assetWriter = try AVAssetWriter(url: url, fileType: .mp4)
        
        // Video settings
        let videoSettings: [String: Any] = [
            AVVideoCodecKey: AVVideoCodecType.h264,
            AVVideoWidthKey: finalWidth,
            AVVideoHeightKey: finalHeight,
            AVVideoCompressionPropertiesKey: [
                AVVideoAverageBitRateKey: bitrate,
                AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel
            ]
        ]
        
        videoInput = AVAssetWriterInput(mediaType: .video, outputSettings: videoSettings)
        videoInput.expectsMediaDataInRealTime = true
        
        guard assetWriter.canAdd(videoInput) else {
            throw NSError(domain: "ScreenRecorder", code: 1, userInfo: [NSLocalizedDescriptionKey: "Cannot add video input"])
        }
        assetWriter.add(videoInput)
        
        streamOutput = StreamOutput(videoInput: videoInput, rustStartTime: rustStartTime)
    }
    
    func start() async throws {
        guard !isRecording else { return }
        
        // Get shareable content
        let content = try await SCShareableContent.current
        
        // Debug: Print all available displays
        print("Available displays:")
        for d in content.displays {
            print("  - Display ID: \(d.displayID), Size: \(d.width)x\(d.height)")
        }
        
        // Select display based on displayId
        let display: SCDisplay?
        if let displayId = displayId {
            print("Looking for display with ID: \(displayId)")
            display = content.displays.first { String($0.displayID) == displayId }
            if let foundDisplay = display {
                print("Found display: \(foundDisplay.displayID), Size: \(foundDisplay.width)x\(foundDisplay.height)")
            } else {
                print("Warning: Display \(displayId) not found, using first display")
            }
        } else {
            print("No displayId specified, using first display")
            display = content.displays.first
        }
        
        guard let targetDisplay = display else {
            throw NSError(domain: "ScreenRecorder", code: 2, userInfo: [NSLocalizedDescriptionKey: "No display found"])
        }
        
        print("Recording display: \(targetDisplay.displayID), Size: \(targetDisplay.width)x\(targetDisplay.height)")
        
        // Create filter
        let filter = SCContentFilter(display: targetDisplay, excludingWindows: [])
        
        // Create configuration
        let config = SCStreamConfiguration()
        config.width = videoInput.outputSettings?[AVVideoWidthKey] as? Int ?? 1920
        config.height = videoInput.outputSettings?[AVVideoHeightKey] as? Int ?? 1080
        config.queueDepth = 6
        config.pixelFormat = kCVPixelFormatType_32BGRA
        config.showsCursor = true
        
        // Create stream
        stream = SCStream(filter: filter, configuration: config, delegate: nil)
        try stream?.addStreamOutput(streamOutput, type: .screen, sampleHandlerQueue: .main)
        
        // Start
        guard assetWriter.startWriting() else {
            throw assetWriter.error ?? NSError(domain: "ScreenRecorder", code: 3, userInfo: [NSLocalizedDescriptionKey: "Cannot start writing"])
        }
        
        try await stream?.startCapture()
        assetWriter.startSession(atSourceTime: .zero)
        streamOutput.sessionStarted = true
        isRecording = true
    }
    
    func stop() async throws {
        guard isRecording else { return }
        
        try await stream?.stopCapture()
        
        // Get the last adjusted timestamp
        let lastTimestamp = streamOutput.lastAdjustedTime
        
        assetWriter.endSession(atSourceTime: lastTimestamp)
        videoInput.markAsFinished()
        await assetWriter.finishWriting()
        
        // ✅ Save frame timestamps
        try saveFrameTimestamps()
        
        isRecording = false
    }
    
    private func saveFrameTimestamps() throws {
        let timestampsPath = outputPath
            .replacingOccurrences(of: "recording.mp4", with: "flowscriber/frame_timestamps.json")
        
        let timestampsURL = URL(fileURLWithPath: timestampsPath)
        let directory = timestampsURL.deletingLastPathComponent()
        
        // Create directory if needed
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        
        // Save timestamps
        let jsonData = try JSONEncoder().encode(streamOutput.frameTimestamps)
        try jsonData.write(to: timestampsURL)
    }
}

@available(macOS 12.3, *)
private class StreamOutput: NSObject, SCStreamOutput {
    let videoInput: AVAssetWriterInput
    var sessionStarted = false
    var firstSampleTime: CMTime = .zero
    var lastSampleBuffer: CMSampleBuffer?
    var lastAdjustedTime: CMTime = .zero
    
    // ✅ Frame timestamps recording
    var frameTimestamps: [Double] = []
    let rustStartTime: Double
    var firstFrameTime: Double = 0.0
    
    init(videoInput: AVAssetWriterInput, rustStartTime: Double) {
        self.videoInput = videoInput
        self.rustStartTime = rustStartTime
    }
    
    func stream(_ stream: SCStream, didOutputSampleBuffer sampleBuffer: CMSampleBuffer, of type: SCStreamOutputType) {
        guard sessionStarted, sampleBuffer.isValid else { return }
        
        guard let attachmentsArray = CMSampleBufferGetSampleAttachmentsArray(sampleBuffer, createIfNecessary: false) as? [[SCStreamFrameInfo: Any]],
              let attachments = attachmentsArray.first,
              let statusRawValue = attachments[SCStreamFrameInfo.status] as? Int,
              let status = SCFrameStatus(rawValue: statusRawValue),
              status == .complete else { return }
        
        guard type == .screen, videoInput.isReadyForMoreMediaData else { return }
        
        // ✅ Record relative timestamp (seconds from recording start)
        let currentTime = Date().timeIntervalSince1970
        if firstFrameTime == 0.0 {
            // First frame: record recording start delay
            firstFrameTime = currentTime
            let delay = currentTime - rustStartTime
            frameTimestamps.append(delay)
            print("Recording start delay: \(delay)s")
        } else {
            // Subsequent frames: relative time from first frame
            let relativeTime = currentTime - firstFrameTime
            frameTimestamps.append(relativeTime)
        }
        
        if firstSampleTime == .zero {
            firstSampleTime = sampleBuffer.presentationTimeStamp
        }
        
        let adjustedTime = sampleBuffer.presentationTimeStamp - firstSampleTime
        lastSampleBuffer = sampleBuffer
        lastAdjustedTime = adjustedTime
        
        let timing = CMSampleTimingInfo(duration: sampleBuffer.duration, presentationTimeStamp: adjustedTime, decodeTimeStamp: sampleBuffer.decodeTimeStamp)
        if let retimedBuffer = try? CMSampleBuffer(copying: sampleBuffer, withNewTiming: [timing]) {
            videoInput.append(retimedBuffer)
        }
    }
}

