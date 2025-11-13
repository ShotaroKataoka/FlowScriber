export type MarkerShape = 'circle' | 'rectangle' | 'roundedrectangle';

export interface MarkerSettings {
  enabled: boolean;
  shape: MarkerShape;
  color: string; // Hex color (e.g., "#FF3B30")
  line_width: number; // 1-5
  size: number; // 50-150
}

export const DEFAULT_MARKER_SETTINGS: MarkerSettings = {
  enabled: true,
  shape: 'circle',
  color: '#FF3B30', // iOS Red
  line_width: 3,
  size: 80,
};

export const MARKER_COLORS = [
  { color: '#FF3B30', name: 'Red' },
  { color: '#007AFF', name: 'Blue' },
  { color: '#34C759', name: 'Green' },
  { color: '#FF6A3D', name: 'Orange' },
] as const;
