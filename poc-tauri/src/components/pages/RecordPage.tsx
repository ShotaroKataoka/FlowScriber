import { useState, useEffect } from 'react';
import Button from '../common/Button';

interface RecordPageProps {
  onStop: () => void;
}

export default function RecordPage({ onStop }: RecordPageProps) {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [clickCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center">
        <div className="mb-8 flex items-center justify-center gap-3">
          <div className="w-4 h-4 bg-status-recording rounded-full animate-pulse" />
          <span className="text-text-secondary">録画中</span>
        </div>

        <div className="text-6xl font-bold mb-8">
          {formatTime(elapsedTime)}
        </div>

        <div className="text-text-secondary mb-12">
          クリック回数: {clickCount}
        </div>

        <Button onClick={onStop}>
          ■ 停止
        </Button>
      </div>
    </div>
  );
}
