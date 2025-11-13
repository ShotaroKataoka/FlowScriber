import { useState } from 'react';

// @ts-ignore
const { invoke } = window.__TAURI__.core;
// @ts-ignore
const { save } = window.__TAURI__.dialog;

export function useExport() {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportToPowerPoint = async (sessionId: string) => {
    try {
      setIsExporting(true);
      setError(null);

      // Show save dialog
      const path = await save({
        defaultPath: 'presentation.pptx',
        filters: [
          {
            name: 'PowerPoint',
            extensions: ['pptx'],
          },
        ],
      });

      if (!path) {
        setIsExporting(false);
        return null;
      }

      // Export to PowerPoint
      await invoke<string>('export_to_powerpoint', {
        sessionId,
        outputPath: path,
      });

      // Return the file path for opening
      return path;
    } catch (err) {
      setError(err as string);
      throw err;
    } finally {
      setIsExporting(false);
    }
  };

  return {
    isExporting,
    error,
    exportToPowerPoint,
  };
}
