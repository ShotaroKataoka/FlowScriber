import { useState, useEffect } from 'react';

// @ts-ignore
const { invoke, convertFileSrc } = window.__TAURI__.core;

export interface Frame {
  id: string;
  timestamp: number;
  originalTimestamp?: number;
  thumbnail: string;
}

interface FrameInfo {
  timestamp: number;
  thumbnail_path: string;
}

export function useFrames(sessionId: string | null) {
  const [frames, setFrames] = useState<Frame[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFrames = async () => {
    if (!sessionId) {
      setFrames([]);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const result = await invoke<FrameInfo[]>('process_session_frames', {
        sessionId: sessionId,
      });

      const loadedFrames: Frame[] = result.map((frame, index) => ({
        id: `frame-${index}`,
        timestamp: frame.timestamp,
        originalTimestamp: frame.timestamp,
        thumbnail: convertFileSrc(frame.thumbnail_path),
      }));

      setFrames(loadedFrames);
    } catch (err) {
      setError(err as string);
      console.error('Failed to load frames:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (sessionId) {
      loadFrames();
    }
  }, [sessionId]);

  return {
    frames,
    isLoading,
    error,
    loadFrames,
  };
}
