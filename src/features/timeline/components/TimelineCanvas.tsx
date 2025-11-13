import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Plus, X, Download, ChevronLeft, ChevronRight, Check, Loader2, ChevronRight as ChevronRightIcon, Clipboard } from 'lucide-react';
import Card from '@/shared/components/ui/Card';
import Toast from '@/shared/components/ui/Toast';
import TimelineHeader from './TimelineHeader';
import { useFrames, type Frame } from '@/features/timeline/hooks/useFrames';
import { useExport } from '@/features/export/hooks/useExport';
import { useEdits, type SessionEdits } from '@/features/timeline/hooks/useEdits';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { getMediaUrl } from '@/shared/utils/media';
import { DEFAULT_MARKER_SETTINGS, MARKER_COLORS, type MarkerSettings, type MarkerShape } from '../types/marker';

// @ts-ignore
const { invoke } = window.__TAURI__.core;

type ExportState = 'idle' | 'exporting' | 'success' | 'error';

interface TimelineCanvasProps {
  sessionId: string | null;
  onRecordingComplete: () => void;
  onBack: () => void;
  setCommandCallbacks?: (callbacks: {
    onCaptureFrame?: () => void;
    onExport?: () => void;
    onPlayPause?: () => void;
    onDeleteFrame?: () => void;
    onNextFrame?: () => void;
    onPrevFrame?: () => void;
  }) => void;
}

export default function TimelineCanvas({ 
  sessionId,
  onBack,
  setCommandCallbacks,
}: TimelineCanvasProps) {
  const { frames, videoPath, isLoading } = useFrames(sessionId);
  const { exportToPowerPoint } = useExport();
  const { saveEdits, loadEdits } = useEdits();
  const { projects, renameProject } = useProjects();
  
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedFrames, setSelectedFrames] = useState<Frame[]>([]);
  const [toast, setToast] = useState<{ 
    message: string; 
    type: 'success' | 'error' | 'info';
    action?: { label: string; onClick: () => void };
  } | null>(null);
  const [lastCapturedId, setLastCapturedId] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState(frames.length > 0 ? frames[frames.length - 1].timestamp : 120);
  const [hoveredFrameId, setHoveredFrameId] = useState<string | null>(null);
  const [currentFrameId, setCurrentFrameId] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [isDragging, setIsDragging] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  
  // Export state
  const [exportState, setExportState] = useState<ExportState>('idle');
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Click Marker settings
  const [showMarkerSettings, setShowMarkerSettings] = useState(false);
  const [markersEnabled, setMarkersEnabled] = useState(DEFAULT_MARKER_SETTINGS.enabled);
  const [markerShape, setMarkerShape] = useState<MarkerShape>(DEFAULT_MARKER_SETTINGS.shape);
  const [markerColor, setMarkerColor] = useState(DEFAULT_MARKER_SETTINGS.color);
  const [markerLineWidth, setMarkerLineWidth] = useState(DEFAULT_MARKER_SETTINGS.line_width);
  const [markerSize, setMarkerSize] = useState(DEFAULT_MARKER_SETTINGS.size);
  const [markerSettingsLoaded, setMarkerSettingsLoaded] = useState(false);
  const markerPopoverRef = useRef<HTMLDivElement>(null);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
      }
    };
  }, []);

  // Update videoDuration when frames change
  useEffect(() => {
    if (frames.length > 0 && !videoRef.current) {
      const newDuration = frames[frames.length - 1].timestamp;
      console.log('=== Setting videoDuration ===');
      console.log('Last frame timestamp:', newDuration);
      console.log('All frames:', frames.map(f => ({ id: f.id, timestamp: f.timestamp })));
      setVideoDuration(newDuration);
    }
  }, [frames]);

  // Initialize selectedFrames from frames
  useEffect(() => {
    if (frames.length > 0 && selectedFrames.length === 0) {
      setSelectedFrames(frames);
    }
  }, [frames]);

  // Load marker settings from edits.json
  useEffect(() => {
    const loadMarkerSettings = async () => {
      if (!sessionId) return;
      
      try {
        const edits = await loadEdits(sessionId);
        if (edits?.marker_settings) {
          setMarkersEnabled(edits.marker_settings.enabled);
          setMarkerShape(edits.marker_settings.shape);
          setMarkerColor(edits.marker_settings.color);
          setMarkerLineWidth(edits.marker_settings.line_width);
          setMarkerSize(edits.marker_settings.size);
        }
      } catch (error) {
        console.error('Failed to load marker settings:', error);
      } finally {
        setMarkerSettingsLoaded(true);
      }
    };
    
    loadMarkerSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]); // loadEditsを依存配列から削除（初回のみ実行）

  // Save marker settings when changed (debounced)
  useEffect(() => {
    // Skip if not loaded yet or selectedFrames is empty
    if (!markerSettingsLoaded || selectedFrames.length === 0) return;
    
    const timer = setTimeout(() => {
      saveMarkerSettings();
    }, 100);
    
    return () => clearTimeout(timer);
  }, [markersEnabled, markerShape, markerColor, markerLineWidth, markerSize, selectedFrames, markerSettingsLoaded]);

  // Close marker settings popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (markerPopoverRef.current && !markerPopoverRef.current.contains(event.target as Node)) {
        setShowMarkerSettings(false);
      }
    };

    if (showMarkerSettings) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMarkerSettings]);

  // Register command callbacks
  useEffect(() => {
    if (setCommandCallbacks) {
      setCommandCallbacks({
        onCaptureFrame: () => handleAddFrame(),
        onExport: () => handleExport(),
        onPlayPause: () => {
          if (videoRef.current) {
            if (isPlaying) {
              videoRef.current.pause();
            } else {
              videoRef.current.play();
            }
          }
        },
        onDeleteFrame: () => {
          // Delete first selected frame (if any)
          if (selectedFrames.length > 0) {
            handleDeleteFrame(selectedFrames[0].id);
          }
        },
        onNextFrame: () => {
          if (frames.length > 0) {
            // Sort by timestamp
            const sortedFrames = [...selectedFrames].sort((a, b) => a.timestamp - b.timestamp);
            
            let currentIndex = 0;
            let minDiff = Math.abs(sortedFrames[0].timestamp - currentTime);
            for (let i = 1; i < sortedFrames.length; i++) {
              const diff = Math.abs(sortedFrames[i].timestamp - currentTime);
              if (diff < minDiff) {
                minDiff = diff;
                currentIndex = i;
              }
            }
            const targetIndex = currentIndex + 1;
            if (targetIndex < sortedFrames.length) {
              const nextFrame = sortedFrames[targetIndex];
              setCurrentTime(nextFrame.timestamp);
              if (videoRef.current) {
                videoRef.current.currentTime = nextFrame.timestamp;
              }
            }
          }
        },
        onPrevFrame: () => {
          if (selectedFrames.length > 0) {
            // Sort by timestamp
            const sortedFrames = [...selectedFrames].sort((a, b) => a.timestamp - b.timestamp);
            
            let currentIndex = 0;
            let minDiff = Math.abs(sortedFrames[0].timestamp - currentTime);
            for (let i = 1; i < sortedFrames.length; i++) {
              const diff = Math.abs(sortedFrames[i].timestamp - currentTime);
              if (diff < minDiff) {
                minDiff = diff;
                currentIndex = i;
              }
            }
            const targetIndex = currentIndex - 1;
            if (targetIndex >= 0) {
              const prevFrame = sortedFrames[targetIndex];
              setCurrentTime(prevFrame.timestamp);
              if (videoRef.current) {
                videoRef.current.currentTime = prevFrame.timestamp;
              }
            }
          }
        },
      });
    }
  }, [setCommandCallbacks, isPlaying, selectedFrames, frames, currentTime]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Close marker settings popover on Escape
      if (e.key === 'Escape' && showMarkerSettings) {
        e.preventDefault();
        setShowMarkerSettings(false);
        return;
      }

      // Ignore if typing in input field
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key) {
        case ' ': // Space: Play/Pause
          e.preventDefault();
          if (videoRef.current) {
            if (isPlaying) {
              videoRef.current.pause();
            } else {
              videoRef.current.play();
            }
          }
          break;

        case 'c':
        case 'C': // C: Capture frame
          e.preventDefault();
          handleAddFrame();
          break;

        case 'Delete':
        case 'Backspace': // Delete: Remove closest frame
          e.preventDefault();
          if (selectedFrames.length > 0) {
            // Find closest frame to current time
            let closestFrame = selectedFrames[0];
            let minDiff = Math.abs(closestFrame.timestamp - currentTime);
            
            for (const frame of selectedFrames) {
              const diff = Math.abs(frame.timestamp - currentTime);
              if (diff < minDiff) {
                minDiff = diff;
                closestFrame = frame;
              }
            }
            
            // Delete closest frame
            handleDeleteFrame(closestFrame.id);
          }
          break;

        case 'ArrowUp': // ↑: Previous frame
          e.preventDefault();
          if (selectedFrames.length > 0) {
            const sortedFrames = [...selectedFrames].sort((a, b) => a.timestamp - b.timestamp);
            
            // Find current frame index
            const currentIndex = currentFrameId 
              ? sortedFrames.findIndex(f => f.id === currentFrameId)
              : sortedFrames.findIndex(f => Math.abs(f.timestamp - currentTime) < 0.01);
            
            if (currentIndex > 0) {
              const prevFrame = sortedFrames[currentIndex - 1];
              setCurrentFrameId(prevFrame.id);
              setCurrentTime(prevFrame.timestamp);
              if (videoRef.current) {
                videoRef.current.currentTime = prevFrame.timestamp;
              }
            }
          }
          break;

        case 'ArrowDown': // ↓: Next frame
          e.preventDefault();
          if (selectedFrames.length > 0) {
            const sortedFrames = [...selectedFrames].sort((a, b) => a.timestamp - b.timestamp);
            
            // Find current frame index
            const currentIndex = currentFrameId 
              ? sortedFrames.findIndex(f => f.id === currentFrameId)
              : sortedFrames.findIndex(f => Math.abs(f.timestamp - currentTime) < 0.01);
            
            if (currentIndex < sortedFrames.length - 1) {
              const nextFrame = sortedFrames[currentIndex + 1];
              setCurrentFrameId(nextFrame.id);
              setCurrentTime(nextFrame.timestamp);
              if (videoRef.current) {
                videoRef.current.currentTime = nextFrame.timestamp;
              }
            }
          }
          break;

        case 'ArrowLeft': // ←: -0.1s
          e.preventDefault();
          if (videoRef.current) {
            const newTime = Math.max(0, currentTime - 0.1);
            videoRef.current.currentTime = newTime;
            setCurrentTime(newTime);
          }
          break;

        case 'ArrowRight': // →: +0.1s
          e.preventDefault();
          if (videoRef.current) {
            const newTime = Math.min(videoDuration, currentTime + 0.1);
            videoRef.current.currentTime = newTime;
            setCurrentTime(newTime);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [frames, isPlaying, currentTime, videoDuration, selectedFrames, showMarkerSettings]);

  // Update selected frames when frames load
  useEffect(() => {
    if (frames.length > 0) {
      setSelectedFrames(frames);
    }
  }, [frames]);

  // Auto-scroll to nearest frame when seeking
  useEffect(() => {
    if (selectedFrames.length === 0) return;

    const closestFrame = selectedFrames.reduce((prev, curr) => {
      return Math.abs(curr.timestamp - currentTime) < Math.abs(prev.timestamp - currentTime) ? curr : prev;
    });

    setCurrentFrameId(closestFrame.id);

    const frameElement = frameRefs.current[closestFrame.id];
    if (frameElement) {
      frameElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentTime, selectedFrames]);

  const handleExport = async () => {
    if (!sessionId) {
      setToast({ message: 'Session ID is missing', type: 'error' });
      return;
    }

    try {
      // Set loading state
      setExportState('exporting');

      // Export to PowerPoint
      const result = await exportToPowerPoint(sessionId);
      
      if (!result) {
        // User cancelled
        setExportState('idle');
        return;
      }

      // Set success state
      setExportState('success');
      setToast({ 
        message: 'PowerPoint exported successfully!', 
        type: 'success',
        action: {
          label: 'Open PowerPoint',
          onClick: async () => {
            try {
              await invoke('open_file', { path: result });
            } catch (err) {
              console.error('Failed to open file:', err);
            }
          }
        }
      });

      // Reset after 3 seconds
      successTimeoutRef.current = setTimeout(() => {
        setExportState('idle');
      }, 3000);

    } catch (error) {
      console.error('Export failed:', error);
      setExportState('idle');
      setToast({ message: 'Failed to export PowerPoint', type: 'error' });
    }
  };

  // Capture current video frame
  const captureCurrentFrame = async (): Promise<string> => {
    if (!videoRef.current) throw new Error('Video not loaded');
    
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context not available');
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert to base64 PNG (remove data:image/png;base64, prefix)
    return canvas.toDataURL('image/png').split(',')[1];
  };

  // Copy frame to clipboard
  const handleCopyFrame = async () => {
    try {
      const base64Image = await captureCurrentFrame();
      await invoke('copy_frame_to_clipboard', { imageData: base64Image });
      setToast({ message: 'Frame copied to clipboard', type: 'success' });
    } catch (error) {
      console.error('Failed to copy frame:', error);
      setToast({ message: 'Failed to copy frame', type: 'error' });
    }
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFrameClick = (frame: Frame) => {
    setCurrentFrameId(frame.id);
    setCurrentTime(frame.timestamp);
    if (videoRef.current) {
      videoRef.current.currentTime = frame.timestamp;
    }
  };

  const handleDeleteFrame = async (frameId: string) => {
    const deletedFrame = selectedFrames.find(f => f.id === frameId);
    const updatedFrames = selectedFrames.filter(f => f.id !== frameId);
    setSelectedFrames(updatedFrames);
    
    // Save to edits.json
    if (sessionId && deletedFrame) {
      const edits: SessionEdits = {
        frames: [
          ...updatedFrames.map(f => ({
            frame_id: f.id,
            original_timestamp: f.originalTimestamp !== undefined ? f.originalTimestamp : null,
            adjusted_timestamp: f.timestamp,
            deleted: false,
          })),
          // Mark deleted frame (preserve original_timestamp)
          {
            frame_id: frameId,
            original_timestamp: deletedFrame.originalTimestamp !== undefined ? deletedFrame.originalTimestamp : null,
            adjusted_timestamp: deletedFrame.timestamp,
            deleted: true,
          },
        ],
      };
      
      try {
        await saveEdits(sessionId, edits);
        setToast({ message: 'Frame deleted', type: 'success' });
      } catch (error) {
        console.error('Failed to save edits:', error);
        setToast({ message: 'Failed to delete frame', type: 'error' });
      }
    }
  };

  const saveMarkerSettings = async () => {
    if (!sessionId || selectedFrames.length === 0) return;
    
    const markerSettings: MarkerSettings = {
      enabled: markersEnabled,
      shape: markerShape,
      color: markerColor,
      line_width: markerLineWidth,
      size: markerSize,
    };
    
    const edits: SessionEdits = {
      frames: selectedFrames.map(f => ({
        frame_id: f.id,
        original_timestamp: f.originalTimestamp !== undefined ? f.originalTimestamp : null,
        adjusted_timestamp: f.timestamp,
        deleted: false,
      })),
      marker_settings: markerSettings,
    };
    
    try {
      await saveEdits(sessionId, edits);
    } catch (error) {
      console.error('Failed to save marker settings:', error);
    }
  };

  const adjustTimestamp = async (frameId: string, delta: number) => {
    const frame = selectedFrames.find(f => f.id === frameId);
    if (!frame) return;
    
    const newTimestamp = frame.timestamp + delta;
    
    // Boundary checks
    if (newTimestamp < 0 || newTimestamp > videoDuration) {
      return;
    }
    
    const updatedFrames = selectedFrames.map(f => {
      if (f.id === frameId) {
        // Save original timestamp on first adjustment
        const originalTimestamp = f.originalTimestamp !== undefined ? f.originalTimestamp : f.timestamp;
        
        // Update current time to seek video
        setCurrentTime(newTimestamp);
        if (videoRef.current) {
          videoRef.current.currentTime = newTimestamp;
        }
        
        // Check if timestamp matches original (within 0.001s tolerance)
        const isBackToOriginal = Math.abs(newTimestamp - originalTimestamp) < 0.001;
        
        return {
          ...f,
          timestamp: newTimestamp,
          originalTimestamp,
          isAdjusting: !isBackToOriginal
        };
      }
      return f;
    });
    
    setSelectedFrames(updatedFrames);
    
    // Save to edits.json
    if (sessionId) {
      const edits: SessionEdits = {
        frames: updatedFrames.map(f => ({
          frame_id: f.id,
          original_timestamp: f.originalTimestamp !== undefined ? f.originalTimestamp : null,
          adjusted_timestamp: f.timestamp,
          deleted: false,
        })),
      };
      
      try {
        await saveEdits(sessionId, edits);
      } catch (error) {
        console.error('Failed to save edits:', error);
        setToast({ message: 'Failed to save adjustment', type: 'error' });
      }
    }
  };

  const applyAdjustment = async (frameId: string) => {
    if (!sessionId) return;
    
    const frame = selectedFrames.find(f => f.id === frameId);
    if (!frame) return;
    
    // Check for duplicate timestamp before applying
    const isDuplicate = selectedFrames.some(f => 
      f.id !== frameId && 
      f.originalTimestamp === undefined && // Only check confirmed frames
      Math.abs(f.timestamp - frame.timestamp) < 0.01
    );
    
    if (isDuplicate) {
      setToast({ 
        message: 'Cannot confirm: Another frame exists at this timestamp', 
        type: 'error' 
      });
      return;
    }
    
    // Preserve original timestamp before clearing
    const originalTimestamp = frame.originalTimestamp;
    
    console.log('=== Apply Adjustment ===');
    console.log('Frame ID:', frameId);
    console.log('Original timestamp:', originalTimestamp);
    console.log('Current timestamp:', frame.timestamp);
    
    try {
      // 1. Regenerate thumbnail with new timestamp
      // @ts-ignore
      const thumbnailPath = await window.__TAURI__.core.invoke('extract_single_frame', {
        sessionId,
        timestamp: frame.timestamp,
      });
      
      // 2. Update frame (clear originalTimestamp + new thumbnail)
      const updatedFrames = selectedFrames.map(f => {
        if (f.id === frameId) {
          const filename = thumbnailPath.split('/').pop() || thumbnailPath.split('\\').pop();
          return {
            ...f,
            originalTimestamp: undefined,
            isAdjusting: undefined,
            thumbnail: getMediaUrl(sessionId!, 'thumbnail', filename),
          };
        }
        return f;
      });
      
      setSelectedFrames(updatedFrames);
      
      // 3. Save to edits.json (preserve original_timestamp)
      const edits: SessionEdits = {
        frames: updatedFrames.map(f => ({
          frame_id: f.id,
          original_timestamp: f.id === frameId && originalTimestamp !== undefined 
            ? originalTimestamp 
            : (f.originalTimestamp !== undefined ? f.originalTimestamp : null),
          adjusted_timestamp: f.timestamp,
          deleted: false,
        })),
      };
      
      console.log('=== Saving edits.json ===');
      console.log('Frame ID:', frameId);
      console.log('Preserved originalTimestamp:', originalTimestamp);
      console.log('Edits:', JSON.stringify(edits, null, 2));
      
      await saveEdits(sessionId, edits);
      setToast({ message: 'Adjustment applied', type: 'success' });
    } catch (error) {
      console.error('Failed to apply adjustment:', error);
      setToast({ message: 'Failed to apply adjustment', type: 'error' });
    }
  };

  const cancelAdjustment = async (frameId: string) => {
    const updatedFrames = selectedFrames.map(f => {
      if (f.id === frameId && f.originalTimestamp !== undefined) {
        setCurrentTime(f.originalTimestamp);
        if (videoRef.current) {
          videoRef.current.currentTime = f.originalTimestamp;
        }
        return {
          ...f,
          timestamp: f.originalTimestamp,
          originalTimestamp: undefined,
          isAdjusting: undefined
        };
      }
      return f;
    });
    
    setSelectedFrames(updatedFrames);
    
    // Save to edits.json
    if (sessionId) {
      const edits: SessionEdits = {
        frames: updatedFrames.map(f => ({
          frame_id: f.id,
          original_timestamp: f.originalTimestamp !== undefined ? f.originalTimestamp : null,
          adjusted_timestamp: f.timestamp,
          deleted: false,
        })),
      };
      
      try {
        await saveEdits(sessionId, edits);
        setToast({ message: 'Adjustment cancelled', type: 'success' });
      } catch (error) {
        console.error('Failed to save edits:', error);
        setToast({ message: 'Failed to cancel adjustment', type: 'error' });
      }
    }
  };

  const handleAddFrame = async () => {
    if (!sessionId) return;
    
    // Check if frame already exists at this timestamp (within 1 frame at 30fps = 0.033s)
    const existingFrame = selectedFrames.find(f => 
      Math.abs(f.timestamp - currentTime) < 0.03
    );
    
    if (existingFrame) {
      setToast({ message: 'Frame already exists at this time', type: 'error' });
      return;
    }
    
    try {
      // @ts-ignore
      const thumbnailPath = await window.__TAURI__.core.invoke('extract_single_frame', {
        sessionId,
        timestamp: currentTime,
      });
      
      // Create new frame
      const filename = thumbnailPath.split('/').pop() || thumbnailPath.split('\\').pop();
      const newFrame: Frame = {
        id: `frame-manual-${Date.now()}`,
        timestamp: currentTime,
        thumbnail: getMediaUrl(sessionId!, 'thumbnail', filename),
      };
      
      // Add to frames list (sorted by timestamp)
      const updatedFrames = [...selectedFrames, newFrame].sort((a, b) => a.timestamp - b.timestamp);
      setSelectedFrames(updatedFrames);
      
      // Save to edits.json
      const edits: SessionEdits = {
        frames: updatedFrames.map(f => ({
          frame_id: f.id,
          original_timestamp: f.originalTimestamp !== undefined ? f.originalTimestamp : null,
          adjusted_timestamp: f.timestamp,
          deleted: false,
        })),
      };
      
      await saveEdits(sessionId, edits);
      setToast({ message: 'Frame added!', type: 'success' });
      setLastCapturedId(newFrame.id);
      
      // Clear highlight after 3 seconds
      setTimeout(() => {
        setLastCapturedId(null);
      }, 3000);
      
      // Scroll to new frame
      setTimeout(() => {
        const frameElement = frameRefs.current[newFrame.id];
        if (frameElement) {
          frameElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    } catch (error) {
      console.error('Failed to add frame:', error);
      setToast({ message: 'Failed to add frame', type: 'error' });
    }
  };

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {/* Timeline Header */}
      <TimelineHeader
        projectName={
          sessionId 
            ? projects.find(p => p.sessionId === sessionId)?.name || `Session ${sessionId.slice(0, 8)}`
            : 'Untitled Project'
        }
        onBack={onBack}
        onRename={async (newName) => {
          if (sessionId) {
            await renameProject(sessionId, newName);
          }
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex gap-6 pt-3 px-8 pb-4">
        {/* Video Preview with Timeline */}
        <Card className="flex-1 p-6 flex flex-col">
          {/* Video Preview */}
          <div className="flex-1 bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 rounded-lg mb-2 flex items-center justify-center overflow-hidden">
            {videoPath ? (
              <video
                ref={videoRef}
                src={videoPath}
                className="w-full h-full object-contain cursor-pointer"
                onClick={() => {
                  if (videoRef.current) {
                    if (isPlaying) {
                      videoRef.current.pause();
                    } else {
                      videoRef.current.play();
                    }
                  }
                }}
                onLoadedMetadata={(e) => {
                  const video = e.currentTarget;
                  setVideoDuration(video.duration);
                }}
                onTimeUpdate={(e) => {
                  const video = e.currentTarget;
                  setCurrentTime(video.currentTime);
                }}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
            ) : (
              <div className="text-center">
                <div className="text-6xl mb-4">🎬</div>
                <p className="text-text-secondary">Video Preview</p>
                <p className="text-text-primary text-2xl font-mono mt-2">{formatTime(currentTime)}</p>
              </div>
            )}
          </div>
          
          {/* Timeline Seekbar */}
          <div className="mb-2">
            <div className="flex justify-between text-sm text-text-tertiary mb-2 font-mono">
              <span className="font-semibold text-text-secondary">{formatTime(currentTime)}</span>
              <span>{formatTime(videoDuration)}</span>
            </div>
            
            {/* Enhanced seekbar */}
            <div className={`group relative h-3 bg-white/5 rounded-full transition-all duration-200 ${isDragging ? 'h-4' : 'hover:h-4'}`}>
              {/* Background glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-accent/20 via-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full" />
              
              {/* Progress with gradient */}
              <div 
                className={`absolute top-0 left-0 h-full bg-gradient-to-r from-accent via-accent-hover to-accent rounded-l-full shadow-[0_0_10px_rgba(255,153,0,0.5)] ${isDragging ? '' : 'transition-all duration-200'}`}
                style={{ width: `${(currentTime / videoDuration) * 100}%` }}
              />
              
              {/* Scrubber */}
              <div
                className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-white rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.3)] cursor-pointer will-change-transform border-2 border-white/20 ${ 
                  isDragging 
                    ? 'scale-125 shadow-[0_4px_12px_rgba(0,0,0,0.4)]'
                    : 'hover:scale-125 active:scale-110 transition-all duration-150 group-hover:shadow-[0_4px_12px_rgba(0,0,0,0.4)]'
                }`}
                style={{ left: `calc(${(currentTime / videoDuration) * 100}% - 10px)` }}
              />
              
              {/* Hovered frame indicator */}
              {hoveredFrameId && (() => {
                const hoveredFrame = selectedFrames.find(f => f.id === hoveredFrameId);
                if (!hoveredFrame) return null;
                return (
                  <div
                    className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full animate-pulse shadow-[0_0_12px_rgba(255,255,255,0.9)] z-10"
                    style={{ left: `calc(${(hoveredFrame.timestamp / videoDuration) * 100}% - 6px)` }}
                  />
                );
              })()}
              
              {/* Draggable overlay */}
              <div
                className="absolute inset-0 cursor-pointer"
                style={{ margin: '-12px 0', padding: '12px 0' }}
                onMouseDown={(e) => {
                  e.preventDefault(); // Prevent text selection
                  const element = e.currentTarget;
                  const rect = element.getBoundingClientRect();
                  const startX = e.clientX;
                  let hasMoved = false;
                  
                  const updateTime = (clientX: number) => {
                    const x = clientX - rect.left;
                    const percentage = Math.max(0, Math.min(1, x / rect.width));
                    const newTime = percentage * videoDuration;
                    const roundedTime = Math.round(newTime * 10) / 10;
                    setCurrentTime(roundedTime);
                    if (videoRef.current) {
                      videoRef.current.currentTime = roundedTime;
                    }
                  };
                  
                  updateTime(e.clientX);
                  
                  const handleMouseMove = (e: MouseEvent) => {
                    if (!hasMoved && Math.abs(e.clientX - startX) > 2) {
                      hasMoved = true;
                      setIsDragging(true);
                    }
                    requestAnimationFrame(() => updateTime(e.clientX));
                  };
                  
                  const handleMouseUp = () => {
                    setIsDragging(false);
                    document.removeEventListener('mousemove', handleMouseMove);
                    document.removeEventListener('mouseup', handleMouseUp);
                  };
                  
                  document.addEventListener('mousemove', handleMouseMove);
                  document.addEventListener('mouseup', handleMouseUp);
                }}
              />
            </div>
          </div>
          
          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Play/Pause Button - Refined */}
              <button
                onClick={() => {
                  if (videoRef.current) {
                    if (isPlaying) {
                      videoRef.current.pause();
                    } else {
                      videoRef.current.play();
                    }
                  }
                }}
                className="
                  group
                  relative
                  w-12 h-12
                  bg-white/10 hover:bg-white/15
                  backdrop-blur-md
                  border border-white/20 hover:border-accent/50
                  rounded-full
                  flex items-center justify-center
                  transition-all duration-150
                  hover:scale-110 active:scale-95
                  will-change-transform
                "
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 text-white transition-transform group-hover:scale-110" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5 text-white transition-transform group-hover:scale-110" />
                )}
              </button>
              
              {/* Playback Speed */}
              <div className="flex items-center gap-2">
                {[0.25, 0.5, 1, 1.5, 2].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => {
                      setPlaybackSpeed(speed);
                      if (videoRef.current) {
                        videoRef.current.playbackRate = speed;
                      }
                    }}
                    className={`
                      relative px-3 py-1.5 rounded-lg
                      transition-all duration-150
                      hover:scale-110 active:scale-95
                      ${playbackSpeed === speed
                        ? 'bg-white/20 border border-white/30 text-white'
                        : 'bg-white/10 hover:bg-white/15 text-text-secondary'
                      }
                    `}
                  >
                    <span className="text-sm font-medium">{speed}x</span>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Right side buttons */}
            <div className="flex items-center gap-3">
              {/* Copy Frame Button */}
              <button
                onClick={handleCopyFrame}
                disabled={!videoPath}
                className="
                  group
                  relative
                  flex items-center gap-2.5
                  px-5 py-2.5
                  bg-white/10 hover:bg-white/15
                  border border-white/20 hover:border-white/30
                  text-white font-semibold
                  rounded-xl
                  shadow-sm hover:shadow-md
                  transition-all duration-150
                  hover:scale-105
                  active:scale-95
                  will-change-transform
                  disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                "
              >
                <Clipboard className="w-4 h-4" />
                <span className="text-sm">Copy Frame</span>
              </button>

              {/* Add Frame Button - Refined */}
              <button
                onClick={handleAddFrame}
                className="
                  group
                  relative
                  flex items-center gap-2.5
                  px-5 py-2.5
                  bg-white/10 hover:bg-white/15
                  border border-white/20 hover:border-white/30
                  text-white font-semibold
                  rounded-xl
                  shadow-sm hover:shadow-md
                  transition-all duration-150
                  hover:scale-105
                  active:scale-95
                  will-change-transform
                "
              >
                <Plus className="
                  w-4 h-4
                  transition-transform duration-150
                  group-hover:rotate-90
              " />
                <span className="text-sm">Add Frame</span>
              </button>
            </div>
          </div>
        </Card>

        {/* Selected Frames */}
        <Card className="w-80 p-6 relative">
          {/* Frame List Header - Refined */}
          <div className="
            flex items-center justify-between
            mb-4 pb-3
            border-b border-white/10
          ">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-semibold text-text-primary">
                Frames
              </h2>
              
              {/* Frame count badge */}
              <div className="
                px-3 py-1
                bg-white/10
                border border-white/20
                rounded-full
                text-sm font-medium text-text-secondary
                transition-all duration-150
              ">
                {selectedFrames.length}
              </div>
            </div>
            
            {/* Total duration */}
            {selectedFrames.length > 0 && (
              <div className="
                text-sm font-mono text-text-secondary
                flex items-center gap-2
              ">
                <span className="text-text-tertiary">Total:</span>
                <span className="font-semibold text-accent">
                  {formatTime(selectedFrames[selectedFrames.length - 1]?.timestamp || 0)}
                </span>
              </div>
            )}
          </div>
          
          <div className="space-y-3 mb-6 max-h-[600px] overflow-y-auto">
            {isLoading ? (
              <div className="space-y-3">
                {/* Skeleton loading with stagger animation */}
                {[...Array(3)].map((_, index) => (
                  <div
                    key={index}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="bg-white/5 rounded-lg p-2 border-2 border-white/10">
                      {/* Skeleton thumbnail */}
                      <div className="aspect-video bg-gradient-to-br from-white/10 to-white/5 rounded overflow-hidden relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-[shimmer_2s_infinite]" />
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Loading message */}
                <div className="text-center py-8 animate-fade-in" style={{ animationDelay: '300ms' }}>
                  <div className="relative w-10 h-10 mx-auto mb-4">
                    <div className="absolute inset-0 border-4 border-white/10 border-t-accent rounded-full animate-spin" />
                  </div>
                  <p className="text-text-secondary text-sm font-medium mb-1">
                    フレームを生成中
                  </p>
                  <p className="text-text-tertiary text-xs">
                    動画は再生できます
                  </p>
                </div>
              </div>
            ) : selectedFrames.length === 0 ? (
              <div className="text-center text-text-tertiary text-sm py-20 animate-fade-in">
                フレームがありません
              </div>
            ) : (
              [...selectedFrames].sort((a, b) => {
                // Use originalTimestamp if adjusting (not confirmed), otherwise use current timestamp
                const aTime = a.originalTimestamp !== undefined ? a.originalTimestamp : a.timestamp;
                const bTime = b.originalTimestamp !== undefined ? b.originalTimestamp : b.timestamp;
                return aTime - bTime;
              }).map((frame, index) => {
              // Check if this is the current frame
              const isClosest = frame.id === currentFrameId;

              return (
                <div
                  key={frame.id}
                  ref={(el) => { frameRefs.current[frame.id] = el; }}
                  onMouseEnter={() => setHoveredFrameId(frame.id)}
                  onMouseLeave={() => setHoveredFrameId(null)}
                  className={`group rounded-lg transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] relative hover:scale-105 hover:shadow-[0_20px_40px_rgba(0,0,0,0.3),0_0_30px_rgba(255,255,255,0.08)] animate-fade-in will-change-transform ${
                    frame.id === lastCapturedId
                      ? 'bg-status-success/20 border-2 border-status-success shadow-[0_0_30px_rgba(0,217,163,0.4)] scale-105'
                      : isClosest 
                        ? 'bg-accent/20 border-2 border-accent shadow-[0_0_12px_rgba(255,153,0,0.2)]' 
                        : frame.isAdjusting
                          ? 'bg-white/5 border-2 border-white/40'
                          : 'bg-white/5 hover:bg-white/10 border-2 border-transparent hover:border-white/20'
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                <button
                  onClick={() => handleFrameClick(frame)}
                  className="w-full p-2"
                >
                  {/* Thumbnail only - world-class simplicity */}
                  <div className="aspect-video bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 rounded overflow-hidden">
                    {frame.thumbnail ? (
                      <img 
                        src={frame.thumbnail} 
                        alt={`Frame ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-2xl">📸</span>
                      </div>
                    )}
                  </div>
                </button>
                
                {/* Delete button - top right, show on hover */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteFrame(frame.id);
                  }}
                  className="
                    group/delete
                    absolute top-2 right-2
                    w-8 h-8
                    bg-status-error/20 hover:bg-status-error/30
                    backdrop-blur-md
                    border border-status-error/40 hover:border-status-error
                    rounded-lg
                    flex items-center justify-center
                    opacity-0 group-hover:opacity-100
                    transition-all duration-150
                    hover:scale-110 active:scale-95
                    hover:shadow-[0_0_12px_rgba(255,87,87,0.4)]
                    will-change-transform
                  "
                  title="削除"
                >
                  <X className="w-4 h-4 text-status-error group-hover/delete:scale-110 transition-transform" strokeWidth={2.5} />
                </button>
                
                {/* Adjustment controls - bottom, show on hover or when adjusted */}
                <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity,transform] ${
                  frame.isAdjusting
                    ? 'opacity-100 pointer-events-auto' 
                    : 'opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto'
                }`}>
                  {/* -0.1s button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      adjustTimestamp(frame.id, -0.1);
                    }}
                    className="
                      group/adj
                      w-8 h-8
                      bg-white/10 hover:bg-white/20
                      backdrop-blur-md
                      border border-white/20 hover:border-accent/50
                      rounded-lg
                      flex items-center justify-center
                      transition-all duration-150
                      hover:scale-110 active:scale-95
                      will-change-transform
                    "
                    title="0.1秒戻す"
                  >
                    <ChevronLeft className="w-4 h-4 text-white transition-transform group-hover/adj:-translate-x-0.5" />
                  </button>
                  
                  {/* +0.1s button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      adjustTimestamp(frame.id, 0.1);
                    }}
                    className="
                      group/adj
                      w-8 h-8
                      bg-white/10 hover:bg-white/20
                      backdrop-blur-md
                      border border-white/20 hover:border-accent/50
                      rounded-lg
                      flex items-center justify-center
                      transition-all duration-150
                      hover:scale-110 active:scale-95
                      will-change-transform
                    "
                    title="0.1秒進める"
                  >
                    <ChevronRight className="w-4 h-4 text-white transition-transform group-hover/adj:translate-x-0.5" />
                  </button>
                  
                  {/* Delta display - always reserve space */}
                  <span className={`
                    text-xs font-mono font-semibold
                    mx-1.5 min-w-[3rem] text-center
                    px-2 py-1 rounded-md
                    transition-all duration-[var(--duration-fast)]
                    ${frame.isAdjusting
                      ? 'opacity-100 bg-accent/20 text-accent border border-accent/30' 
                      : 'opacity-0'
                    }
                  `}>
                    {frame.isAdjusting && frame.originalTimestamp !== undefined && (() => {
                      const delta = frame.timestamp - frame.originalTimestamp;
                      return delta > 0 ? `+${delta.toFixed(1)}s` : `${delta.toFixed(1)}s`;
                    })()}
                  </span>
                  
                  {/* Cancel button - always reserve space */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (frame.isAdjusting) {
                        cancelAdjustment(frame.id);
                      }
                    }}
                    className={`
                      group/cancel
                      w-8 h-8 rounded-lg
                      flex items-center justify-center
                      transition-all duration-150
                      will-change-transform
                      ${frame.isAdjusting
                        ? 'bg-white/10 hover:bg-status-error/20 backdrop-blur-md border border-white/20 hover:border-status-error hover:scale-110 active:scale-95 opacity-100'
                        : 'opacity-0 pointer-events-none'
                      }
                    `}
                    title="キャンセル"
                  >
                    <X className="w-3.5 h-3.5 text-white group-hover/cancel:text-status-error transition-colors" strokeWidth={2.5} />
                  </button>
                  
                  {/* Apply button - always reserve space */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (frame.isAdjusting) {
                        applyAdjustment(frame.id);
                      }
                    }}
                    className={`
                      group/apply
                      w-8 h-8 rounded-lg
                      flex items-center justify-center
                      transition-all duration-150
                      will-change-transform
                      ${frame.isAdjusting
                        ? 'bg-white/10 hover:bg-status-success/20 backdrop-blur-md border border-white/20 hover:border-status-success hover:scale-110 active:scale-95 opacity-100'
                        : 'opacity-0 pointer-events-none'
                      }
                    `}
                    title="確定"
                  >
                    <Check className="w-4 h-4 text-white group-hover/apply:text-status-success group-hover/apply:scale-110 transition-all" strokeWidth={2.5} />
                  </button>
                </div>
              </div>
              );
            })
            )}
          </div>
          
          {/* Click Markers Settings */}
          <div className="mb-3 px-1 relative">
            <button
              onClick={() => setShowMarkerSettings(!showMarkerSettings)}
              className="
                group relative w-full
                flex items-center justify-between
                px-3 py-2 rounded-lg
                bg-white/5 hover:bg-white/10
                border border-white/20 hover:border-white/30
                transition-all duration-150
                hover:scale-[1.02]
              "
            >
              {/* Left: Label */}
              <span className="text-xs text-text-tertiary">
                Click Markers
              </span>
              
              {/* Right: Current Settings Preview */}
              <div className="flex items-center gap-2">
                {markersEnabled ? (
                  <>
                    {/* Visual Preview */}
                    <div 
                      className="w-4 h-4 border-2 transition-all duration-150"
                      style={{ 
                        borderColor: markerColor,
                        borderRadius: markerShape === 'circle' ? '50%' : markerShape === 'roundedrectangle' ? '30%' : '20%',
                      }}
                    />
                    {/* Shape Name */}
                    <span className="text-xs text-text-secondary font-medium">
                      {markerShape === 'circle' ? 'Circle' : markerShape === 'roundedrectangle' ? 'Rounded' : 'Rectangle'}
                    </span>
                  </>
                ) : (
                  <span className="text-xs text-text-tertiary">OFF</span>
                )}
                
                {/* Chevron Icon */}
                <ChevronRightIcon 
                  className={`
                    w-3.5 h-3.5 text-text-tertiary
                    transition-transform duration-150
                    ${showMarkerSettings ? 'rotate-90' : ''}
                  `}
                />
              </div>
            </button>

            {/* Settings Popover */}
            {showMarkerSettings && (
              <div 
                ref={markerPopoverRef}
                onClick={(e) => e.stopPropagation()}
                className="
                  absolute right-0 bottom-full mb-2 z-50
                  w-72 p-5 rounded-xl
                  bg-[#1a1a1a] backdrop-blur-xl
                  border border-white/20
                  shadow-[0_8px_32px_rgba(0,0,0,0.4)]
                  animate-fade-in
                  origin-bottom-right
                "
              >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                    <h3 className="text-sm font-semibold text-text-primary">
                      Click Markers
                    </h3>
                    <button
                      onClick={() => setShowMarkerSettings(false)}
                      className="
                        w-6 h-6 rounded-md
                        flex items-center justify-center
                        hover:bg-white/10
                        transition-all duration-150
                      "
                    >
                      <X className="w-4 h-4 text-text-tertiary" />
                    </button>
                  </div>
                  
                  {/* ON/OFF Toggle */}
                  <div className="mb-4">
                    <label className="text-xs text-text-tertiary mb-2 block">
                      Enable
                    </label>
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMarkersEnabled(true);
                        }}
                        className={`
                          flex-1 py-2 rounded-lg text-xs font-medium
                          transition-all duration-150
                          ${markersEnabled 
                            ? 'bg-accent text-gray-900 shadow-[0_0_12px_rgba(255,153,0,0.3)]' 
                            : 'bg-white/5 text-text-tertiary hover:bg-white/10'
                          }
                        `}
                      >
                        ON
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setMarkersEnabled(false);
                        }}
                        className={`
                          flex-1 py-2 rounded-lg text-xs font-medium
                          transition-all duration-150
                          ${!markersEnabled 
                            ? 'bg-white/20 text-white border border-white/30' 
                            : 'bg-white/5 text-text-tertiary hover:bg-white/10'
                          }
                        `}
                      >
                        OFF
                      </button>
                    </div>
                  </div>
                  
                  {/* Settings (markersEnabled時のみ) */}
                  {markersEnabled && (
                    <div className="space-y-4 animate-fade-in">
                      {/* Shape */}
                      <div>
                        <label className="text-xs text-text-tertiary mb-2 block">
                          Shape
                        </label>
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setMarkerShape('circle');
                            }}
                            className={`
                              group/shape
                              flex-1 py-3 rounded-lg
                              transition-all duration-150
                              hover:scale-105
                              ${markerShape === 'circle'
                                ? 'bg-white/20 border-2 border-white/40'
                                : 'bg-white/5 border border-white/20 hover:bg-white/10'
                              }
                            `}
                          >
                            <div className="
                              w-8 h-8 mx-auto rounded-full border-2 border-white
                              transition-transform duration-150
                              group-hover/shape:scale-110
                            " />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setMarkerShape('rectangle');
                            }}
                            className={`
                              group/shape
                              flex-1 py-3 rounded-lg
                              transition-all duration-150
                              hover:scale-105
                              ${markerShape === 'rectangle'
                                ? 'bg-white/20 border-2 border-white/40'
                                : 'bg-white/5 border border-white/20 hover:bg-white/10'
                              }
                            `}
                          >
                            <div className="
                              w-8 h-8 mx-auto rounded border-2 border-white
                              transition-transform duration-150
                              group-hover/shape:scale-110
                            " />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setMarkerShape('roundedrectangle');
                            }}
                            className={`
                              group/shape
                              flex-1 py-3 rounded-lg
                              transition-all duration-150
                              hover:scale-105
                              ${markerShape === 'roundedrectangle'
                                ? 'bg-white/20 border-2 border-white/40'
                                : 'bg-white/5 border border-white/20 hover:bg-white/10'
                              }
                            `}
                          >
                            <div className="
                              w-8 h-8 mx-auto rounded-lg border-2 border-white
                              transition-transform duration-150
                              group-hover/shape:scale-110
                            " />
                          </button>
                        </div>
                      </div>
                      
                      {/* Color */}
                      <div>
                        <label className="text-xs text-text-tertiary mb-2 block">
                          Color
                        </label>
                        <div className="flex gap-2">
                          {MARKER_COLORS.map(({ color, name }) => (
                            <button
                              key={color}
                              onClick={(e) => {
                                e.stopPropagation();
                                setMarkerColor(color);
                              }}
                              className={`
                                group/color
                                flex-1 h-10 rounded-lg
                                transition-all duration-150
                                hover:scale-110
                                ${markerColor === color
                                  ? 'ring-2 ring-white ring-offset-2 ring-offset-bg-secondary scale-105'
                                  : ''
                                }
                              `}
                              style={{ backgroundColor: color }}
                              title={name}
                            >
                              {markerColor === color && (
                                <Check className="w-4 h-4 mx-auto text-white" strokeWidth={3} />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      {/* Line Width */}
                      <div>
                        <label className="text-xs text-text-tertiary mb-2 flex justify-between">
                          <span>Line Width</span>
                          <span className="text-text-secondary font-medium">{markerLineWidth}pt</span>
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="5"
                          value={markerLineWidth}
                          onChange={(e) => setMarkerLineWidth(Number(e.target.value))}
                          className="
                            w-full h-2 rounded-full
                            bg-white/10
                            accent-accent
                            cursor-pointer
                          "
                        />
                      </div>
                      
                      {/* Size */}
                      <div>
                        <label className="text-xs text-text-tertiary mb-2 flex justify-between">
                          <span>Size</span>
                          <span className="text-text-secondary font-medium">{markerSize}px</span>
                        </label>
                        <input
                          type="range"
                          min="50"
                          max="150"
                          step="10"
                          value={markerSize}
                          onChange={(e) => setMarkerSize(Number(e.target.value))}
                          className="
                            w-full h-2 rounded-full
                            bg-white/10
                            accent-accent
                            cursor-pointer
                          "
                        />
                      </div>
                    </div>
                  )}
                </div>
            )}
          </div>
          
          {/* Export Button - Refined */}
          <div className="mt-4">
            <button
              onClick={handleExport}
              disabled={exportState === 'exporting' || frames.length === 0}
              className={`
                group
                relative
                w-full
                px-6 py-4
                rounded-xl
                font-bold text-base
                transition-all duration-150
                will-change-transform
                overflow-hidden
                ${exportState === 'idle' 
                  ? 'bg-accent hover:bg-accent-hover text-gray-900 border border-accent/20 shadow-[0_4px_16px_rgba(255,153,0,0.3)] hover:shadow-[0_6px_20px_rgba(255,153,0,0.4)] hover:-translate-y-1 active:translate-y-0'
                  : exportState === 'exporting'
                  ? 'bg-accent/50 text-gray-900 cursor-wait'
                  : exportState === 'success'
                  ? 'bg-status-success text-gray-900 shadow-[0_4px_16px_rgba(0,217,163,0.4)]'
                  : 'bg-status-error text-white'
                }
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            >
              {/* Background shimmer effect */}
              <div className={`
                absolute inset-0
                bg-gradient-to-r from-transparent via-white/30 to-transparent
                translate-x-[-100%]
                ${exportState === 'idle' ? 'group-hover:translate-x-[100%]' : ''}
                transition-transform duration-1000
              `} />
              
              {/* Content */}
              <div className="relative flex items-center justify-center gap-3">
                {exportState === 'exporting' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Exporting...</span>
                  </>
                ) : exportState === 'success' ? (
                  <>
                    <Check className="w-5 h-5 animate-bounce" />
                    <span>Exported!</span>
                  </>
                ) : exportState === 'error' ? (
                  <>
                    <X className="w-5 h-5" />
                    <span>Failed</span>
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    <span>Export to PowerPoint</span>
                  </>
                )}
              </div>
              
              {/* Success confetti effect */}
              {exportState === 'success' && (
                <div className="absolute inset-0 pointer-events-none">
                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-2 h-2 bg-gray-900 rounded-full animate-confetti"
                      style={{
                        left: `${50 + Math.cos(i * 30 * Math.PI / 180) * 40}%`,
                        top: '50%',
                        animationDelay: `${i * 50}ms`,
                        // @ts-ignore
                        '--x': Math.cos(i * 30 * Math.PI / 180),
                        '--y': Math.sin(i * 30 * Math.PI / 180),
                      }}
                    />
                  ))}
                </div>
              )}
            </button>
          </div>
        </Card>
      </div>

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)}
          action={toast.action}
          duration={toast.action ? 5000 : 2000}
        />
      )}
    </div>
  );
}
