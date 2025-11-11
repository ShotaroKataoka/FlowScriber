import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Plus, X, Download, ChevronLeft, ChevronRight, Check, Loader2 } from 'lucide-react';
import Button from '../common/Button';
import Card from '../common/Card';
import Toast from '../common/Toast';
import TimelineHeader from './TimelineHeader';
import { useFrames, type Frame } from '../../hooks/useFrames';
import { useExport } from '../../hooks/useExport';
import { useEdits, type SessionEdits } from '../../hooks/useEdits';
import { useProjects } from '../../hooks/useProjects';

// @ts-ignore
const { convertFileSrc } = window.__TAURI__.core;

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
  const { saveEdits } = useEdits();
  const { projects, renameProject } = useProjects();
  
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedFrames, setSelectedFrames] = useState<Frame[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [lastCapturedId, setLastCapturedId] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState(frames.length > 0 ? frames[frames.length - 1].timestamp : 120);
  const [hoveredFrameId, setHoveredFrameId] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [isDragging, setIsDragging] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  
  // Export state
  const [exportState, setExportState] = useState<ExportState>('idle');
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

        case 'ArrowUp': // ↑: Previous frame
          e.preventDefault();
          if (selectedFrames.length > 0) {
            // Sort by timestamp
            const sortedFrames = [...selectedFrames].sort((a, b) => a.timestamp - b.timestamp);
            
            // Find closest frame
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
          break;

        case 'ArrowDown': // ↓: Next frame
          e.preventDefault();
          if (selectedFrames.length > 0) {
            // Sort by timestamp
            const sortedFrames = [...selectedFrames].sort((a, b) => a.timestamp - b.timestamp);
            
            // Find closest frame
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
  }, [frames, isPlaying, currentTime, videoDuration]);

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
        type: 'success' 
      });

      // Reset after 3 seconds
      successTimeoutRef.current = setTimeout(() => {
        setExportState('idle');
      }, 3000);

    } catch (err) {
      // Set error state
      setExportState('error');
      const errorMessage = err instanceof Error ? err.message : String(err);
      setToast({ 
        message: `Failed to export: ${errorMessage}`, 
        type: 'error' 
      });
      
      // Reset after toast
      setTimeout(() => setExportState('idle'), 500);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toFixed(1).padStart(4, '0')}`;
  };

  const handleFrameClick = (frame: Frame) => {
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

  const adjustTimestamp = async (frameId: string, delta: number) => {
    const updatedFrames = selectedFrames.map(f => {
      if (f.id === frameId) {
        const newTimestamp = f.timestamp + delta;
        
        // Boundary checks
        if (newTimestamp < 0 || newTimestamp > videoDuration) {
          return f;
        }
        
        // Save original timestamp on first adjustment
        const originalTimestamp = f.originalTimestamp !== undefined ? f.originalTimestamp : f.timestamp;
        
        // Update current time to seek video
        setCurrentTime(newTimestamp);
        if (videoRef.current) {
          videoRef.current.currentTime = newTimestamp;
        }
        
        return {
          ...f,
          timestamp: newTimestamp,
          originalTimestamp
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
    
    // Preserve original timestamp before clearing
    const originalTimestamp = frame.originalTimestamp;
    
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
          return {
            ...f,
            originalTimestamp: undefined,
            // @ts-ignore
            thumbnail: window.__TAURI__.core.convertFileSrc(thumbnailPath),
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
          originalTimestamp: undefined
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
      const newFrame: Frame = {
        id: `frame-manual-${Date.now()}`,
        timestamp: currentTime,
        // @ts-ignore
        thumbnail: window.__TAURI__.core.convertFileSrc(thumbnailPath),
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
      <div className="flex-1 flex gap-6 p-8">
        {/* Video Preview with Timeline */}
        <Card className="flex-1 p-6 flex flex-col">
          {/* Video Preview */}
          <div className="flex-1 bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 rounded-lg mb-6 flex items-center justify-center overflow-hidden">
            {videoPath ? (
              <video
                ref={videoRef}
                src={convertFileSrc(videoPath)}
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
          <div className="mb-4">
            <div className="flex justify-between text-sm text-text-tertiary mb-3 font-mono">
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
                className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all duration-300 flex-shrink-0 hover:scale-110 active:scale-95 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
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
                      transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]
                      hover:scale-110 active:scale-95
                      ${playbackSpeed === speed
                        ? 'bg-accent text-white shadow-[0_0_20px_rgba(255,153,0,0.4)]'
                        : 'bg-white/10 hover:bg-white/20 text-text-secondary'
                      }
                    `}
                  >
                    <span className="text-sm font-medium">{speed}x</span>
                    {playbackSpeed === speed && (
                      <span className="absolute inset-0 bg-accent/20 rounded-lg animate-pulse" />
                    )}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Add Frame Button */}
            <button
              onClick={handleAddFrame}
              className="flex items-center gap-2 px-4 py-2 bg-accent/90 hover:bg-accent text-white rounded-lg transition-all duration-150 hover:scale-105 active:scale-95 font-medium shadow-lg"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
        </Card>

        {/* Selected Frames */}
        <Card className="w-80 p-6">
          <h2 className="text-xl font-semibold mb-4 tracking-tight">Selected ({selectedFrames.length})</h2>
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
              // Check if this is the closest frame to current time
              const isClosest = selectedFrames.reduce((prev, curr) => {
                return Math.abs(curr.timestamp - currentTime) < Math.abs(prev.timestamp - currentTime) ? curr : prev;
              }).id === frame.id;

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
                        ? 'bg-accent/20 border-2 border-accent shadow-[0_0_20px_rgba(255,153,0,0.3)]' 
                        : frame.originalTimestamp !== undefined
                          ? 'bg-white/5 border-2 border-accent'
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
                  className="absolute top-2 right-2 w-7 h-7 bg-status-error/90 backdrop-blur-md hover:bg-status-error border border-status-error/20 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-110 active:scale-95 shadow-lg shadow-status-error/20"
                  title="削除"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
                
                {/* Adjustment controls - bottom, show on hover or when adjusted */}
                <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity,transform] ${
                  frame.originalTimestamp !== undefined 
                    ? 'opacity-100 pointer-events-auto' 
                    : 'opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto'
                }`}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      adjustTimestamp(frame.id, -0.1);
                    }}
                    className="w-8 h-8 bg-surface-elevated/95 backdrop-blur-md hover:bg-surface-elevated border border-white/10 rounded-lg flex items-center justify-center transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105 active:scale-95 hover:border-white/20 shadow-lg will-change-transform"
                    title="0.1秒戻す"
                  >
                    <ChevronLeft className="w-4 h-4 text-text-primary" />
                  </button>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      adjustTimestamp(frame.id, 0.1);
                    }}
                    className="w-8 h-8 bg-surface-elevated/95 backdrop-blur-md hover:bg-surface-elevated border border-white/10 rounded-lg flex items-center justify-center transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105 active:scale-95 hover:border-white/20 shadow-lg will-change-transform"
                    title="0.1秒進める"
                  >
                    <ChevronRight className="w-4 h-4 text-text-primary" />
                  </button>
                  
                  {/* Delta display - always reserve space */}
                  <span className={`text-xs font-mono text-text-secondary mx-2 min-w-[3rem] text-center ${
                    frame.originalTimestamp !== undefined ? 'opacity-100' : 'opacity-0'
                  }`}>
                    {frame.originalTimestamp !== undefined && (() => {
                      const delta = frame.timestamp - frame.originalTimestamp;
                      return delta > 0 ? `+${delta.toFixed(1)}s` : `${delta.toFixed(1)}s`;
                    })()}
                  </span>
                  
                  {/* Cancel button - always reserve space */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (frame.originalTimestamp !== undefined) {
                        cancelAdjustment(frame.id);
                      }
                    }}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-lg will-change-transform ${
                      frame.originalTimestamp !== undefined
                        ? 'bg-status-error/90 backdrop-blur-md hover:bg-status-error border border-status-error/20 shadow-status-error/20 hover:scale-105 active:scale-95 opacity-100'
                        : 'opacity-0 pointer-events-none'
                    }`}
                    title="キャンセル"
                  >
                    <X className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                  </button>
                  
                  {/* Apply button - always reserve space */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (frame.originalTimestamp !== undefined) {
                        applyAdjustment(frame.id);
                      }
                    }}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-lg will-change-transform ${
                      frame.originalTimestamp !== undefined
                        ? 'bg-status-success/90 backdrop-blur-md hover:bg-status-success border border-status-success/20 shadow-status-success/20 hover:scale-105 active:scale-95 opacity-100'
                        : 'opacity-0 pointer-events-none'
                    }`}
                    title="確定"
                  >
                    <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
                  </button>
                </div>
              </div>
              );
            })
            )}
          </div>
          
          {/* Export Button */}
          <div className="mt-4">
            <Button 
              onClick={handleExport}
              disabled={exportState === 'exporting' || frames.length === 0}
              className={`w-full ${exportState === 'success' ? 'bg-green-500 hover:bg-green-600 animate-pulse-once' : exportState === 'exporting' ? 'opacity-70' : ''}`}
            >
              {exportState === 'exporting' ? (
                <>
                  <Loader2 className="w-5 h-5 inline mr-2 animate-spin" />
                  Exporting...
                </>
              ) : exportState === 'success' ? (
                <>
                  <Check className="w-5 h-5 inline mr-2" />
                  Exported!
                </>
              ) : (
                <>
                  <Download className="w-5 h-5 inline mr-2" />
                  Export to PowerPoint
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
}
