import { useState, useEffect } from 'react';
import { getMediaUrl } from '@/shared/utils/media';

// @ts-ignore
const { invoke } = window.__TAURI__.core;

export interface Frame {
  id: string;
  timestamp: number;
  originalTimestamp?: number;
  isAdjusting?: boolean;
  thumbnail: string;
}

interface FrameInfo {
  timestamp: number;
  thumbnail_path: string;
}

interface SessionFramesResult {
  video_path: string;
  frames: FrameInfo[];
}

export function useFrames(sessionId: string | null) {
  const [frames, setFrames] = useState<Frame[]>([]);
  const [videoPath, setVideoPath] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFrames = async () => {
    if (!sessionId) {
      setFrames([]);
      setVideoPath(null);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Process frames and get video path from backend
      const result = await invoke<SessionFramesResult>('process_session_frames', {
        sessionId: sessionId,
      });

      // Use video path from backend (respects user's save location setting)
      setVideoPath(getMediaUrl(sessionId, 'video'));

      const loadedFrames: Frame[] = result.frames.map((frame: any, index: number) => {
        // Extract filename from thumbnail_path
        const pathStr = typeof frame.thumbnail_path === 'string' 
          ? frame.thumbnail_path 
          : String(frame.thumbnail_path);
        
        const filename = pathStr.split('/').pop() || pathStr.split('\\').pop();
        
        return {
          id: `frame-${index}`,
          timestamp: frame.timestamp,
          originalTimestamp: frame.timestamp, // Set original timestamp for thumbnail/marker lookup
          thumbnail: getMediaUrl(sessionId, 'thumbnail', filename),
        };
      });

      console.log('=== Loaded frames ===');
      console.log('First frame:', loadedFrames[0]);
      console.log('Last frame:', loadedFrames[loadedFrames.length - 1]);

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
    videoPath,
    isLoading,
    error,
    loadFrames,
  };
}
