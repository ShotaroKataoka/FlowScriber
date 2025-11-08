import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Plus, Video, X } from 'lucide-react';
import Button from '../common/Button';
import Card from '../common/Card';
import ProjectSwitcher from '../common/ProjectSwitcher';
import Toast from '../common/Toast';
import type { Project } from '../../hooks/useProject';

interface Frame {
  id: string;
  timestamp: number;
  originalTimestamp?: number;
  thumbnail: string;
}

interface TimelineCanvasProps {
  currentProject: Project | null;
  projects: Project[];
  onProjectSelect: (project: Project) => void;
  onNewProject: () => void;
  onStartRecording: () => void;
}

export default function TimelineCanvas({ 
  currentProject, 
  projects, 
  onProjectSelect,
  onNewProject,
  onStartRecording,
}: TimelineCanvasProps) {
  const [frames, setFrames] = useState<Frame[]>([
    { id: '1', timestamp: 0, thumbnail: '' },
    { id: '2', timestamp: 5, thumbnail: '' },
    { id: '3', timestamp: 12, thumbnail: '' },
    { id: '4', timestamp: 18, thumbnail: '' },
    { id: '5', timestamp: 25, thumbnail: '' },
    { id: '6', timestamp: 33, thumbnail: '' },
    { id: '7', timestamp: 41, thumbnail: '' },
    { id: '8', timestamp: 48, thumbnail: '' },
    { id: '9', timestamp: 56, thumbnail: '' },
    { id: '10', timestamp: 64, thumbnail: '' },
    { id: '11', timestamp: 72, thumbnail: '' },
    { id: '12', timestamp: 79, thumbnail: '' },
    { id: '13', timestamp: 87, thumbnail: '' },
    { id: '14', timestamp: 95, thumbnail: '' },
    { id: '15', timestamp: 103, thumbnail: '' },
    { id: '16', timestamp: 110, thumbnail: '' },
  ]);
  const [currentTime, setCurrentTime] = useState(42);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedFrames, setSelectedFrames] = useState<Frame[]>(frames);
  const [isCapturing, setIsCapturing] = useState(false);
  const [lastCapturedId, setLastCapturedId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const videoDuration = 120; // 2 minutes
  const frameRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [isDragging, setIsDragging] = useState(false);
  const [isClicking, setIsClicking] = useState(false);

  // Auto-scroll to nearest frame when seeking
  useEffect(() => {
    if (selectedFrames.length === 0) return;

    // Find closest frame to current time
    const closestFrame = selectedFrames.reduce((prev, curr) => {
      return Math.abs(curr.timestamp - currentTime) < Math.abs(prev.timestamp - currentTime) ? curr : prev;
    });

    // Scroll to that frame
    const frameElement = frameRefs.current[closestFrame.id];
    if (frameElement) {
      frameElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [currentTime, selectedFrames]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toFixed(1).padStart(4, '0')}`;
  };

  const handleCaptureFrame = () => {
    setIsCapturing(true);
    
    const newFrame: Frame = {
      id: Date.now().toString(),
      timestamp: currentTime,
      thumbnail: '',
    };
    
    // Update both frames and selectedFrames
    const updatedFrames = [...frames, newFrame].sort((a, b) => a.timestamp - b.timestamp);
    setFrames(updatedFrames);
    setSelectedFrames([...selectedFrames, newFrame].sort((a, b) => a.timestamp - b.timestamp));
    setToast({ message: 'Frame captured!', type: 'success' });
    
    // Set as last captured for highlight
    setLastCapturedId(newFrame.id);
    
    // Scroll to new frame
    setTimeout(() => {
      const frameElement = frameRefs.current[newFrame.id];
      if (frameElement) {
        frameElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
    
    // Clear highlight after animation
    setTimeout(() => {
      setLastCapturedId(null);
    }, 2000);
    
    setTimeout(() => setIsCapturing(false), 300);
  };

  const handleFrameClick = (frame: Frame) => {
    setCurrentTime(frame.timestamp);
  };

  const handleDeleteFrame = (frameId: string) => {
    setSelectedFrames(selectedFrames.filter(f => f.id !== frameId));
  };

  const adjustTimestamp = (frameId: string, delta: number) => {
    setSelectedFrames(selectedFrames.map(f => {
      if (f.id === frameId) {
        const newTimestamp = f.timestamp + delta;
        
        // Boundary checks
        if (newTimestamp < 0 || newTimestamp > videoDuration) {
          return f;
        }
        
        // Save original timestamp on first adjustment
        const originalTimestamp = f.originalTimestamp ?? f.timestamp;
        
        // Update current time to seek video
        setCurrentTime(newTimestamp);
        
        return {
          ...f,
          timestamp: newTimestamp,
          originalTimestamp
        };
      }
      return f;
    }));
  };

  const applyAdjustment = (frameId: string) => {
    // Confirm adjustment (Phase 2: implement frame re-extraction)
    setToast({ message: 'Timestamp adjusted!', type: 'success' });
    
    // Clear original timestamp to hide "was" text
    setSelectedFrames(selectedFrames.map(f => {
      if (f.id === frameId) {
        return {
          ...f,
          originalTimestamp: undefined
        };
      }
      return f;
    }));
  };

  return (
    <div className="h-full flex flex-col p-8 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-4xl font-bold tracking-tight">FlowScriber</h1>
          <ProjectSwitcher
            currentProject={currentProject}
            projects={projects}
            onProjectSelect={onProjectSelect}
            onNewProject={onNewProject}
          />
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-text-tertiary font-medium">
            Press <kbd className="px-2 py-1 bg-white/5 border border-white/10 rounded text-text-secondary font-mono text-xs">⌘K</kbd> for commands
          </div>
          <Button onClick={onStartRecording} variant="secondary">
            <Video className="w-5 h-5 inline mr-2" />
            録画開始
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex gap-6">
        {/* Video Preview with Timeline */}
        <Card className="flex-1 p-6 flex flex-col">
          {/* Video Preview */}
          <div className="flex-1 bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 rounded-lg mb-6 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">🎬</div>
              <p className="text-text-secondary">Video Preview</p>
              <p className="text-text-primary text-2xl font-mono mt-2">{formatTime(currentTime)}</p>
            </div>
          </div>
          
          {/* Timeline Seekbar */}
          <div className="mb-4">
            <div className="flex justify-between text-sm text-text-tertiary mb-3 font-mono">
              <span className="font-semibold text-text-secondary">{formatTime(currentTime)}</span>
              <span>{formatTime(videoDuration)}</span>
            </div>
            
            {/* Enhanced seekbar */}
            <div className={`group relative h-3 bg-white/5 rounded-full overflow-hidden transition-all duration-200 ${isDragging ? 'h-4' : 'hover:h-4'}`}>
              {/* Background glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-accent/20 via-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              {/* Progress with gradient */}
              <div 
                className={`absolute top-0 left-0 h-full bg-gradient-to-r from-accent via-accent-hover to-accent rounded-full shadow-[0_0_10px_rgba(255,153,0,0.5)] ${isDragging ? '' : 'transition-all duration-200'}`}
                style={{ width: `${(currentTime / videoDuration) * 100}%` }}
              />
              
              {/* Scrubber */}
              <div
                className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-white rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.3),0_0_0_2px_rgba(255,153,0,0.5)] cursor-pointer will-change-transform ${
                  isDragging 
                    ? 'scale-125 shadow-[0_4px_12px_rgba(0,0,0,0.4),0_0_0_3px_rgba(255,153,0,0.6),0_0_20px_rgba(255,153,0,0.3)]'
                    : 'hover:scale-125 active:scale-110 transition-all duration-150 group-hover:shadow-[0_4px_12px_rgba(0,0,0,0.4),0_0_0_3px_rgba(255,153,0,0.6),0_0_20px_rgba(255,153,0,0.3)]'
                }`}
                style={{ left: `calc(${(currentTime / videoDuration) * 100}% - 10px)` }}
              />
              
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
                    setCurrentTime(Math.round(newTime * 10) / 10);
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
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all duration-300 flex-shrink-0 hover:scale-110 active:scale-95 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
            
            <div className="flex-1" />
            
            <Button 
              onClick={handleCaptureFrame} 
              variant="secondary" 
              className={`flex-shrink-0 transition-all relative ${isCapturing ? 'animate-pulse scale-110' : ''}`}
            >
              {isCapturing && (
                <span className="absolute inset-0 bg-status-success/30 animate-[ripple_500ms_ease-out] rounded-lg" />
              )}
              <Plus className="w-4 h-4 inline mr-2" />
              Capture
            </Button>
          </div>
        </Card>

        {/* Selected Frames */}
        <Card className="w-80 p-6">
          <h2 className="text-xl font-semibold mb-4 tracking-tight">Selected ({selectedFrames.length})</h2>
          <div className="space-y-3 mb-6 max-h-[600px] overflow-y-auto">
            {selectedFrames.map((frame, index) => {
              // Check if this is the closest frame to current time
              const isClosest = selectedFrames.reduce((prev, curr) => {
                return Math.abs(curr.timestamp - currentTime) < Math.abs(prev.timestamp - currentTime) ? curr : prev;
              }).id === frame.id;

              return (
                <div
                  key={frame.id}
                  ref={(el) => (frameRefs.current[frame.id] = el)}
                  className={`group rounded-lg p-3 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] relative hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.3),0_0_30px_rgba(255,255,255,0.08)] animate-fade-in will-change-transform ${
                    frame.id === lastCapturedId
                      ? 'bg-status-success/20 border-2 border-status-success shadow-[0_0_30px_rgba(0,217,163,0.4)] scale-105'
                      : isClosest 
                        ? 'bg-accent/20 border-2 border-accent shadow-[0_0_20px_rgba(255,153,0,0.3)]' 
                        : 'bg-white/5 hover:bg-white/10 border-2 border-transparent hover:border-white/20'
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                <button
                  onClick={() => handleFrameClick(frame)}
                  className="w-full"
                >
                  <div className="aspect-video bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 rounded mb-2 flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.02]">
                    <span className="text-2xl">📸</span>
                  </div>
                  <div className="flex flex-col gap-0.5 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-text-secondary font-medium">Frame {index + 1}</span>
                      <span className="text-text-tertiary font-mono text-xs">{formatTime(frame.timestamp)}</span>
                    </div>
                    {frame.originalTimestamp !== undefined && (
                      <div className="text-right text-[10px] text-text-tertiary/60 font-mono">
                        was {formatTime(frame.originalTimestamp)}
                      </div>
                    )}
                  </div>
                </button>
                
                {/* Adjustment controls - absolutely positioned, shown on hover or when adjusted */}
                <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity,transform] ${
                  frame.originalTimestamp !== undefined 
                    ? 'opacity-100 pointer-events-auto' 
                    : 'opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto'
                }`}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      adjustTimestamp(frame.id, -0.1);
                    }}
                    className="w-7 h-7 bg-black/60 backdrop-blur-sm hover:bg-black/80 border border-white/20 rounded flex items-center justify-center transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-110 active:scale-95 will-change-transform"
                    title="0.1秒戻す"
                  >
                    <span className="text-xs">◀</span>
                  </button>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      adjustTimestamp(frame.id, 0.1);
                    }}
                    className="w-7 h-7 bg-black/60 backdrop-blur-sm hover:bg-black/80 border border-white/20 rounded flex items-center justify-center transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-110 active:scale-95 will-change-transform"
                    title="0.1秒進める"
                  >
                    <span className="text-xs">▶</span>
                  </button>
                  
                  {/* Always reserve space for apply button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (frame.originalTimestamp !== undefined) {
                        applyAdjustment(frame.id);
                      }
                    }}
                    className={`w-7 h-7 rounded flex items-center justify-center transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ml-1 will-change-transform ${
                      frame.originalTimestamp !== undefined
                        ? 'bg-status-success/90 backdrop-blur-sm hover:bg-status-success border border-white/20 hover:scale-110 active:scale-95'
                        : 'opacity-0 pointer-events-none'
                    }`}
                    title="確定"
                  >
                    <span className="text-xs">✓</span>
                  </button>
                </div>
                
                {/* Delete button */}
                <button
                  onClick={() => handleDeleteFrame(frame.id)}
                  className="absolute top-2 right-2 w-6 h-6 bg-status-error/80 hover:bg-status-error rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110 active:scale-95"
                  title="削除"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
              );
            })}
          </div>
          
          <Button className="w-full" disabled={selectedFrames.length === 0}>
            Export to PPT
          </Button>
        </Card>
      </div>
      
      {/* Toast notification */}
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
