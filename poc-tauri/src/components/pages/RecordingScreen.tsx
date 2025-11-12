import { useState, useEffect } from 'react';
import { Square } from 'lucide-react';
import { listen } from '@tauri-apps/api/event';
import Button from '../common/Button';
import Card from '../common/Card';
import { useSession } from '../../hooks/useSession';

interface RecordingScreenProps {
  onStop: (sessionId: string) => void;
}

export default function RecordingScreen({ onStop }: RecordingScreenProps) {
  const [elapsedTime, setElapsedTime] = useState(0);
  const { stopSession } = useSession();
  const [clickCount, setClickCount] = useState(0);
  const [isStopping, setIsStopping] = useState(false);

  useEffect(() => {
    // Timer for elapsed time
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    // Event listener for click count
    console.log('[RecordingScreen] Setting up click event listener');
    let unlisten: (() => void) | undefined;
    let mounted = true;

    const setupListener = async () => {
      const unlistenFn = await listen<{ click_count: number }>(
        'click-detected',
        (event) => {
          console.log('[RecordingScreen] Received click event:', event.payload.click_count);
          setClickCount(event.payload.click_count);
        }
      );
      
      if (mounted) {
        unlisten = unlistenFn;
        console.log('[RecordingScreen] Listener registered');
      } else {
        // Component unmounted before listener was set up
        console.log('[RecordingScreen] Component unmounted, cleaning up immediately');
        unlistenFn();
      }
    };

    setupListener();

    return () => {
      console.log('[RecordingScreen] Cleaning up listener');
      mounted = false;
      if (unlisten) {
        unlisten();
      }
    };
  }, []);

  const handleStop = async () => {
    try {
      setIsStopping(true);
      const id = await stopSession();
      onStop(id);
    } catch (err) {
      console.error('Failed to stop recording:', err);
      setIsStopping(false);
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
          <span className="text-text-secondary font-medium text-lg">Recording</span>
        </div>

        {/* Timer */}
        <div className="text-7xl font-bold mb-8 tabular-nums text-text-primary">
          {formatTime(elapsedTime)}
        </div>

        {/* Click count */}
        <div className="mb-8 py-4 px-6 bg-white/5 rounded-2xl shadow-[inset_0_0_20px_rgba(255,153,0,0.1)]">
          <div className="text-text-tertiary text-sm mb-1">Click count</div>
          <div className="text-3xl font-semibold text-text-primary">{clickCount}</div>
        </div>

        {/* Stop button */}
        {isStopping ? (
          <div className="text-center py-3 animate-scale-in">
            {/* Simple spinner */}
            <div className="relative w-16 h-16 mx-auto mb-6">
              <div className="absolute inset-0 border-4 border-white/10 border-t-accent rounded-full animate-spin" />
            </div>
            
            {/* Status message with fade animation */}
            <div className="space-y-2">
              <p className="text-text-primary font-medium animate-fade-in">
                Saving recording
              </p>
              <p className="text-text-tertiary text-xs animate-fade-in" style={{ animationDelay: '200ms' }}>
                Processing file...
              </p>
            </div>
          </div>
        ) : (
          <Button onClick={handleStop} className="w-full">
            <Square className="w-5 h-5 inline mr-2" />
            Stop
          </Button>
        )}
      </Card>

      {/* Corner status indicator */}
      <div className="fixed top-8 right-8 flex items-center gap-2.5">
        <div className="w-2.5 h-2.5 bg-status-recording rounded-full animate-pulse" />
        <span className="text-text-secondary text-base font-medium">REC</span>
      </div>
    </div>
  );
}
