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

      {/* Timeline */}
      <Card className="p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4 text-text-secondary">Timeline</h2>
        <div className="relative h-24 bg-white/5 rounded-lg overflow-hidden">
          {/* Time markers */}
          <div className="absolute top-0 left-0 right-0 flex justify-between px-4 py-2 text-xs text-text-tertiary">
            <span>00:00</span>
            <span>00:30</span>
            <span>01:00</span>
            <span>01:30</span>
            <span>02:00</span>
          </div>
          
          {/* Timeline bar */}
          <div className="absolute top-8 left-0 right-0 h-1 bg-white/10 mx-4" />
          
          {/* Frames on timeline */}
          {frames.map((frame) => (
            <div
              key={frame.id}
              className="absolute top-6 w-8 h-8 bg-accent rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform"
              style={{ left: `${(frame.timestamp / 120) * 100}%` }}
              title={formatTime(frame.timestamp)}
            >
              <span className="text-xs">📸</span>
            </div>
          ))}
          
          {/* Current time indicator */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white"
            style={{ left: `${(currentTime / 120) * 100}%` }}
          >
            <div className="absolute -top-1 -left-1.5 w-3 h-3 bg-white rounded-full" />
          </div>
        </div>
      </Card>

      {/* Main Content Area */}
      <div className="flex-1 flex gap-6">
        {/* Video Preview */}
        <Card className="flex-1 p-6 flex flex-col">
          <div className="flex-1 bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 rounded-lg mb-4 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">🎬</div>
              <p className="text-text-secondary">Video Preview</p>
              <p className="text-text-primary text-2xl font-mono mt-2">{formatTime(currentTime)}</p>
            </div>
          </div>
          
          {/* Video Controls */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
            
            <input
              type="range"
              min="0"
              max="120"
              value={currentTime}
              onChange={(e) => setCurrentTime(Number(e.target.value))}
              className="flex-1"
            />
            
            <Button onClick={handleCaptureFrame} variant="secondary">
              <Plus className="w-4 h-4 inline mr-2" />
              Capture
            </Button>
          </div>
          
          <p className="text-text-tertiary text-sm mt-4 text-center">
            Press <kbd className="px-2 py-1 bg-white/10 rounded">Space</kbd> to capture frame
          </p>
        </Card>

        {/* Selected Frames */}
        <Card className="w-80 p-6">
          <h2 className="text-lg font-semibold mb-4">Selected ({selectedFrames.length})</h2>
          <div className="space-y-3 mb-6">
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
