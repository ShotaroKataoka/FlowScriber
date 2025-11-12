import { useEffect, useState } from 'react';
import { listen, type UnlistenFn } from '@tauri-apps/api/event';

// Global listener state
let globalUnlisten: UnlistenFn | null = null;
let setupPromise: Promise<void> | null = null;
let listenerCount = 0;
let currentClickCount = 0;
const subscribers = new Set<(count: number) => void>();

async function ensureListener() {
  // If already set up or setting up, return
  if (globalUnlisten || setupPromise) {
    console.log('[useClickCount] Listener already exists or being set up');
    return setupPromise || Promise.resolve();
  }
  
  console.log('[useClickCount] Setting up global listener');
  setupPromise = (async () => {
    globalUnlisten = await listen<{ click_count: number }>(
      'click-detected',
      (event) => {
        console.log('[useClickCount] Received event:', event.payload.click_count);
        currentClickCount = event.payload.click_count;
        subscribers.forEach(callback => callback(currentClickCount));
      }
    );
    setupPromise = null;
  })();
  
  return setupPromise;
}

function cleanupListener() {
  if (globalUnlisten && listenerCount === 0) {
    console.log('[useClickCount] Cleaning up global listener');
    globalUnlisten();
    globalUnlisten = null;
    currentClickCount = 0;
  }
}

export function useClickCount() {
  const [clickCount, setClickCount] = useState(0);

  useEffect(() => {
    console.log('[useClickCount] Component mounted, subscribers:', listenerCount);
    listenerCount++;
    
    // Subscribe to updates
    subscribers.add(setClickCount);
    
    // Ensure global listener exists
    ensureListener();

    return () => {
      console.log('[useClickCount] Component unmounting, subscribers:', listenerCount - 1);
      listenerCount--;
      subscribers.delete(setClickCount);
      
      // Cleanup if no more subscribers
      if (listenerCount === 0) {
        cleanupListener();
      }
    };
  }, []);

  return clickCount;
}
