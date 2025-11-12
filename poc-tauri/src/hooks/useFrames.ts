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

      // Construct video path immediately (standard location)
      // Format: ~/Movies/FlowScriber/{sessionId}/recording.mp4
      // We know the path structure, so set it immediately without waiting
      const homeDir = '/Users/sktok'; // TODO: Get dynamically if needed
      const immediateVideoPath = `${homeDir}/Movies/FlowScriber/${sessionId}/recording.mp4`;
      setVideoPath(immediateVideoPath);

      // Now process frames (video is already loading)
      const result = await invoke<SessionFramesResult>('process_session_frames', {
        sessionId: sessionId,
      });

      const loadedFrames: Frame[] = result.frames.map((frame: any, index: number) => ({
        id: `frame-${index}`,
        timestamp: frame.timestamp,
        thumbnail: convertFileSrc(frame.thumbnail_path),
      }));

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
