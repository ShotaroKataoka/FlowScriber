import { useState } from 'react';

// @ts-ignore
const { invoke } = window.__TAURI__.core;

interface SessionStatus {
  is_recording: boolean;
  session_id: string | null;
  click_count: number;
}

interface StartSessionOptions {
  frameRate?: number;
  quality?: string;
  displayId?: string | null;
}

export function useSession() {
  const [isRecording, setIsRecording] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startSession = async (options?: StartSessionOptions) => {
    try {
      setError(null);
      if (options) {
        await invoke('start_session_with_settings', {
          frameRate: options.frameRate || 60,
          quality: options.quality || 'high',
          displayId: options.displayId || null,
        });
      } else {
        await invoke('start_session');
      }
      setIsRecording(true);
    } catch (err) {
      setError(err as string);
      throw err;
    }
  };

  const stopSession = async () => {
    try {
      setError(null);
      const result = await invoke<{ session_id: string }>('stop_session');
      const id = result.session_id;
      setSessionId(id);
      setIsRecording(false);
      return id;
    } catch (err) {
      setError(err as string);
      throw err;
    }
  };

  const getStatus = async () => {
    try {
      const status = await invoke<SessionStatus>('get_session_status');
      setIsRecording(status.is_recording);
      setSessionId(status.session_id);
      return status;
    } catch (err) {
      setError(err as string);
      throw err;
    }
  };

  return {
    isRecording,
    sessionId,
    error,
    startSession,
    stopSession,
    getStatus,
  };
}
