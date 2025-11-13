import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { getSetting, setSetting } from '@/shared/utils/store';
import type { Display } from '../types';

export function useDisplays() {
  const [displays, setDisplays] = useState<Display[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDisplays();
  }, []);

  const loadDisplays = async () => {
    try {
      setIsLoading(true);
      
      // Get displays from backend
      const displayList = await invoke<Display[]>('get_displays');
      setDisplays(displayList);

      // Get saved selection
      const saved = await getSetting('selectedDisplayId');

      // Validate and fallback
      const validId = validateDisplayId(saved, displayList);
      setSelectedId(validId);
    } catch (error) {
      console.error('Failed to load displays:', error);
      setDisplays([]);
      setSelectedId(null);
    } finally {
      setIsLoading(false);
    }
  };

  const selectDisplay = async (id: string) => {
    setSelectedId(id);
    await setSetting('selectedDisplayId', id);
  };

  const selectedDisplay = displays.find(d => d.id === selectedId) || displays[0];

  return {
    displays,
    selectedDisplay,
    selectedId,
    selectDisplay,
    reload: loadDisplays,
    isLoading,
  };
}

function validateDisplayId(
  savedId: string | null,
  displays: Display[]
): string | null {
  if (displays.length === 0) return null;

  // 1. Saved ID exists?
  if (savedId && displays.find(d => d.id === savedId)) {
    return savedId;
  }

  // 2. Main display
  const main = displays.find(d => d.is_main);
  if (main) return main.id;

  // 3. First display
  return displays[0]?.id || null;
}
