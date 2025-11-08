import { useState } from 'react';
import { Play, Pause, Plus, Video } from 'lucide-react';
import Button from '../common/Button';
import Card from '../common/Card';
import ProjectSwitcher from '../common/ProjectSwitcher';
import type { Project } from '../../hooks/useProject';

interface Frame {
  id: string;
  timestamp: number;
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
    { id: '2', timestamp: 30, thumbnail: '' },
    { id: '3', timestamp: 60, thumbnail: '' },
    { id: '4', timestamp: 90, thumbnail: '' },
  ]);
  const [currentTime, setCurrentTime] = useState(42);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedFrames, setSelectedFrames] = useState<Frame[]>([
    frames[0], frames[1], frames[2]
  ]);
  const videoDuration = 120; // 2 minutes

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCaptureFrame = () => {
    const newFrame: Frame = {
      id: Date.now().toString(),
      timestamp: currentTime,
      thumbnail: '',
    };
    setFrames([...frames, newFrame].sort((a, b) => a.timestamp - b.timestamp));
    setSelectedFrames([...selectedFrames, newFrame]);
  };

  const handleFrameClick = (frame: Frame) => {
    setCurrentTime(frame.timestamp);
  };

  return (
    <div className="h-full flex flex-col p-8 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold">FlowScriber</h1>
          <ProjectSwitcher
            currentProject={currentProject}
            projects={projects}
            onProjectSelect={onProjectSelect}
            onNewProject={onNewProject}
          />
        </div>
        <div className="flex gap-3">
          <Button onClick={onStartRecording} variant="secondary">
            <Video className="w-5 h-5 inline mr-2" />
            録画開始
          </Button>
          <Button>
            <Plus className="w-5 h-5 inline mr-2" />
            Export to PowerPoint
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex gap-6">
        {/* Video Preview with Integrated Timeline */}
        <Card className="flex-1 p-6 flex flex-col">
          {/* Video Preview */}
          <div className="flex-1 bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 rounded-lg mb-6 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">🎬</div>
              <p className="text-text-secondary">Video Preview</p>
              <p className="text-text-primary text-2xl font-mono mt-2">{formatTime(currentTime)}</p>
            </div>
          </div>
          
          {/* Integrated Timeline + Seekbar */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-text-tertiary mb-2">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(videoDuration)}</span>
            </div>
            
            {/* Timeline with frames */}
            <div className="relative h-16 bg-white/5 rounded-lg p-2">
              {/* Progress bar */}
              <div 
                className="absolute top-2 left-2 h-12 bg-accent/20 rounded"
                style={{ width: `calc(${(currentTime / videoDuration) * 100}% - 8px)` }}
              />
              
              {/* Frame markers */}
              {frames.map((frame) => (
                <button
                  key={frame.id}
                  onClick={() => handleFrameClick(frame)}
                  className="absolute top-1 w-14 h-14 bg-white/10 hover:bg-white/20 border-2 border-accent rounded overflow-hidden transition-all hover:scale-110 hover:z-10"
                  style={{ left: `calc(${(frame.timestamp / videoDuration) * 100}% - 28px)` }}
                  title={formatTime(frame.timestamp)}
                >
                  <div className="w-full h-full bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 flex items-center justify-center">
                    <span className="text-xl">📸</span>
                  </div>
                </button>
              ))}
              
              {/* Current time indicator */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-white rounded-full pointer-events-none"
                style={{ left: `calc(${(currentTime / videoDuration) * 100}%)` }}
              >
                <div className="absolute -top-1 -left-2 w-5 h-5 bg-white rounded-full shadow-lg" />
              </div>
              
              {/* Draggable overlay for seeking */}
              <div
                className="absolute inset-0 cursor-pointer"
                onMouseDown={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  
                  const updateTime = (clientX: number) => {
                    const x = clientX - rect.left;
                    const percentage = Math.max(0, Math.min(1, x / rect.width));
                    setCurrentTime(Math.floor(percentage * videoDuration));
                  };
                  
                  // Initial click
                  updateTime(e.clientX);
                  
                  // Drag handler
                  const handleMouseMove = (e: MouseEvent) => {
                    updateTime(e.clientX);
                  };
                  
                  const handleMouseUp = () => {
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
              className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors flex-shrink-0"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
            
            <div className="flex-1 text-center">
              <p className="text-text-tertiary text-sm">
                フレームをクリックでジャンプ • ドラッグでシーク
              </p>
            </div>
            
            <Button onClick={handleCaptureFrame} variant="secondary" className="flex-shrink-0">
              <Plus className="w-4 h-4 inline mr-2" />
              Capture
            </Button>
          </div>
        </Card>

        {/* Selected Frames */}
        <Card className="w-80 p-6">
          <h2 className="text-lg font-semibold mb-4">Selected ({selectedFrames.length})</h2>
          <div className="space-y-3 mb-6 max-h-[600px] overflow-y-auto">
            {selectedFrames.map((frame, index) => (
              <div
                key={frame.id}
                className="bg-white/5 hover:bg-white/10 rounded-lg p-3 cursor-move transition-colors"
              >
                <div className="aspect-video bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 rounded mb-2 flex items-center justify-center">
                  <span className="text-2xl">📸</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-text-secondary">Frame {index + 1}</span>
                  <span className="text-text-tertiary">{formatTime(frame.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
          
          <Button className="w-full">
            Export to PPT
          </Button>
        </Card>
      </div>
    </div>
  );
}
