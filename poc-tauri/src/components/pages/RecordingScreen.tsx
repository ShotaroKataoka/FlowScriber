import { useState, useEffect } from 'react';
import { Square } from 'lucide-react';
import Button from '../common/Button';
import Card from '../common/Card';
import { useSession } from '../../hooks/useSession';

interface RecordingScreenProps {
  onStop: () => void;
}

export default function RecordingScreen({ onStop }: RecordingScreenProps) {
  const [elapsedTime, setElapsedTime] = useState(0);
  const { sessionId, stopSession, getStatus } = useSession();
  const [clickCount, setClickCount] = useState(0);

  useEffect(() => {
    // Timer for elapsed time
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    // Poll session status for click count every 500ms
    const statusPoller = setInterval(async () => {
      const status = await getStatus();
      if (status) {
        setClickCount(status.click_count);
      }
    }, 500);

    return () => {
      clearInterval(timer);
      clearInterval(statusPoller);
    };
  }, []);

  const handleStop = async () => {
    try {
      await stopSession();
      onStop();
    } catch (err) {
      console.error('Failed to stop recording:', err);
      // Still transition to timeline even if stop fails
      onStop();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-screen flex items-center justify-center relative">
      {/* Subtle background hint */}
      <div className="absolute inset-0 flex items-center justify-center opacity-5">
        <div className="text-9xl">🎬</div>
      </div>

      {/* Floating recording card */}
      <Card className="w-96 p-8 text-center animate-scale-in">
        {/* Recording indicator */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-3 h-3 bg-status-recording rounded-full animate-pulse-glow" />
          <span className="text-text-secondary font-medium text-lg">録画中</span>
        </div>

        {/* Timer */}
        <div className="text-7xl font-bold mb-8 tabular-nums text-text-primary">
          {formatTime(elapsedTime)}
        </div>

        {/* Click count */}
        <div className="mb-8 py-4 px-6 bg-white/5 rounded-lg">
          <div className="text-text-tertiary text-sm mb-1">クリック回数</div>
          <div className="text-3xl font-semibold text-text-primary">{clickCount}</div>
        </div>

        {/* Stop button */}
        <Button onClick={handleStop} className="w-full">
          <Square className="w-5 h-5 inline mr-2" />
          停止
        </Button>
      </Card>

      {/* Corner status indicator */}
      <div className="fixed top-4 right-4 flex items-center gap-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg px-4 py-2">
        <div className="w-2 h-2 bg-status-recording rounded-full animate-pulse" />
        <span className="text-text-secondary text-sm font-medium">REC</span>
        {sessionId && (
          <span className="text-text-tertiary text-xs ml-2">
            {sessionId.slice(0, 8)}
          </span>
        )}
      </div>
    </div>
  );
}
