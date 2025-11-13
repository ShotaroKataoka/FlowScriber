import { Store } from '@tauri-apps/plugin-store';

let store: Store | null = null;

async function getStore(): Promise<Store> {
  if (!store) {
    store = await Store.load('settings.json');
  }
  return store;
}

export interface Settings {
  onboarding_completed: boolean;
  saveLocation: string;
  selectedDisplayId: string | null;
  frameRate: number;
  quality: string;
  includeExternalClicks: boolean;
}

export const defaultSettings: Settings = {
  onboarding_completed: false,
  saveLocation: '~/Movies/FlowScriber',
  selectedDisplayId: null,
  frameRate: 60,
  quality: 'high',
  includeExternalClicks: false,
};

export async function loadSettings(): Promise<Settings> {
  const store = await getStore();
  
  const settings: Settings = {
    onboarding_completed: (await store.get('onboarding_completed')) ?? defaultSettings.onboarding_completed,
    saveLocation: (await store.get('saveLocation')) ?? defaultSettings.saveLocation,
    selectedDisplayId: (await store.get('selectedDisplayId')) ?? defaultSettings.selectedDisplayId,
    frameRate: (await store.get('frameRate')) ?? defaultSettings.frameRate,
    quality: (await store.get('quality')) ?? defaultSettings.quality,
    includeExternalClicks: (await store.get('includeExternalClicks')) ?? defaultSettings.includeExternalClicks,
  };
  
  return settings;
}

export async function saveSettings(settings: Partial<Settings>): Promise<void> {
  const store = await getStore();
  
  for (const [key, value] of Object.entries(settings)) {
    await store.set(key, value);
  }
  
  await store.save();
}

export async function getSetting<K extends keyof Settings>(key: K): Promise<Settings[K]> {
  const store = await getStore();
  const value = await store.get(key);
  return (value ?? defaultSettings[key]) as Settings[K];
}

export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> {
  const store = await getStore();
  await store.set(key, value);
  await store.save();
}
