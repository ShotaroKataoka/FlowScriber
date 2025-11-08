import { useState } from 'react';
import Button from '../common/Button';
import Checkbox from '../common/Checkbox';

interface Frame {
  id: string;
  timestamp: number;
  path: string;
  selected: boolean;
}

interface SelectPageProps {
  videoPath: string;
}

export default function SelectPage({ videoPath }: SelectPageProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [frames, setFrames] = useState<Frame[]>([]);

  const handleAddFrame = () => {
    const newFrame: Frame = {
      id: Date.now().toString(),
      timestamp: currentTime,
      path: '',
      selected: true,
    };
    setFrames([...frames, newFrame]);
  };

  const toggleFrame = (id: string) => {
    setFrames(frames.map(f => 
      f.id === id ? { ...f, selected: !f.selected } : f
    ));
  };

  const seekTo = (timestamp: number) => {
    setCurrentTime(timestamp);
  };

  return (
    <div className="h-full flex">
      <div className="flex-1 p-8 flex flex-col">
        <div className="flex-1 bg-bg-tertiary rounded-lg mb-4 flex items-center justify-center">
          {videoPath ? (
            <video 
              src={videoPath}
              controls
              className="max-w-full max-h-full"
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            />
          ) : (
            <p className="text-text-secondary">動画が選択されていません</p>
          )}
        </div>
        <Button onClick={handleAddFrame}>
          + 現在位置を追加
        </Button>
      </div>

      <div className="w-96 bg-bg-secondary border-l border-white/10 overflow-y-auto">
        <div className="p-4">
          <h2 className="text-xl font-bold mb-4">スクショリスト</h2>
          <div className="space-y-3">
            {frames.map((frame) => (
              <div
                key={frame.id}
                className="glass-card p-3 cursor-pointer hover:bg-white/10"
                onClick={() => seekTo(frame.timestamp)}
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={frame.selected}
                    onChange={() => toggleFrame(frame.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="flex-1">
                    <div className="aspect-video bg-bg-tertiary rounded mb-2" />
                    <p className="text-sm text-text-secondary">
                      {Math.floor(frame.timestamp / 60)}:{(frame.timestamp % 60).toFixed(0).padStart(2, '0')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
