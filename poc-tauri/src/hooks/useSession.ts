import { useState } from 'react';
import { loadSettings } from '../utils/store';

// @ts-ignore
const { invoke } = window.__TAURI__.core;

interface SessionStatus {
  is_recording: boolean;
  session_id: string | null;
  click_count: number;
}

export function useSession() {
  const [isRecording, setIsRecording] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startSession = async () => {
    try {
      setError(null);
      const settings = await loadSettings();
      await invoke('start_session', {
        frameRate: settings.frameRate,
        quality: settings.quality,
      });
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
