import { useEffect, useState } from 'react';
import { listen, type UnlistenFn } from '@tauri-apps/api/event';

// Global listener state
let globalUnlisten: UnlistenFn | null = null;
let setupPromise: Promise<void> | null = null;
let cleanupPromise: Promise<void> | null = null;
let listenerCount = 0;
let currentClickCount = 0;
const subscribers = new Map<number, (count: number) => void>();
let subscriberId = 0;

async function ensureListener() {
  // Wait for any pending cleanup
  if (cleanupPromise) {
    console.log('[useClickCount] Waiting for cleanup to complete');
    await cleanupPromise;
  }
  
  console.log('[useClickCount] ensureListener called, globalUnlisten:', !!globalUnlisten, 'setupPromise:', !!setupPromise);
  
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
        console.log('[useClickCount] Received event:', event.payload.click_count, 'subscribers:', subscribers.size);
        currentClickCount = event.payload.click_count;
        subscribers.forEach(callback => callback(currentClickCount));
      }
    );
    console.log('[useClickCount] Listener setup complete');
    setupPromise = null;
  })();
  
  return setupPromise;
}

function cleanupListener() {
  if (globalUnlisten && listenerCount === 0) {
    console.log('[useClickCount] Cleaning up global listener');
    const unlisten = globalUnlisten;
    globalUnlisten = null;
    currentClickCount = 0;
    
    // Wait a bit to ensure Tauri fully removes the listener
    cleanupPromise = new Promise<void>(resolve => {
      unlisten();
      setTimeout(() => {
        console.log('[useClickCount] Cleanup complete');
        cleanupPromise = null;
        resolve();
      }, 150);
    });
  }
}

export function useClickCount() {
  const [clickCount, setClickCount] = useState(0);
  const [myId] = useState(() => subscriberId++);

  useEffect(() => {
    console.log('[useClickCount] Component mounted, subscribers:', listenerCount, 'id:', myId);
    listenerCount++;
    
    // Subscribe to updates with unique ID
    subscribers.set(myId, setClickCount);
    
    // Ensure global listener exists
    ensureListener();

    return () => {
      console.log('[useClickCount] Component unmounting, subscribers:', listenerCount - 1, 'id:', myId);
      listenerCount--;
      subscribers.delete(myId);
      
      // Cleanup if no more subscribers
      if (listenerCount === 0) {
        cleanupListener();
      }
    };
  }, [myId]);

  return clickCount;
}
