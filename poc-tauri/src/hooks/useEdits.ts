import { invoke } from '@tauri-apps/api/core';

export interface FrameEdit {
  frame_id: string;
  original_timestamp: number | null;
  adjusted_timestamp: number;
  deleted: boolean;
}

export interface SessionEdits {
  frames: FrameEdit[];
}

export function useEdits() {
  const saveEdits = async (sessionId: string, edits: SessionEdits): Promise<void> => {
    await invoke('save_session_edits', {
      sessionId: sessionId,
      edits: edits,
    });
  };

  const loadEdits = async (sessionId: string): Promise<SessionEdits | null> => {
    return await invoke('load_session_edits', {
      sessionId: sessionId,
    });
  };

  return {
    saveEdits,
    loadEdits,
  };
}
