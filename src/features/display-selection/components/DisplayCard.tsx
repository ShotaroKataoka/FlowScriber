import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { Loader2 } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import type { Display } from '../types';

interface DisplayCardProps {
  display: Display;
  isSelected: boolean;
  onClick: () => void;
  delay: number;
}

export function DisplayCard({
  display,
  isSelected,
  onClick,
  delay,
}: DisplayCardProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPreview();
  }, [display.id]);

  const loadPreview = async () => {
    try {
      setIsLoading(true);
      const bytes = await invoke<number[]>('get_display_preview', {
        displayId: display.id,
      });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'image/png' });
      setPreview(URL.createObjectURL(blob));
    } catch (error) {
      console.error('Failed to load preview:', error);
      setPreview(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        'relative rounded-lg overflow-hidden',
        'border-2 transition-all duration-200',
        'hover:scale-105 hover:shadow-xl',
        'animate-in fade-in zoom-in-95',
        isSelected ? 'border-white' : 'border-white/20'
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Preview */}
      <div className="aspect-video bg-white/5">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-white/40" />
          </div>
        ) : preview ? (
          <img
            src={preview}
            alt={display.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-white/40">
            <span className="text-sm">Preview unavailable</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 text-left bg-white/5">
        <div className="flex items-center gap-2">
          {isSelected && (
            <div className="w-2 h-2 rounded-full bg-white flex-shrink-0" />
          )}
          <span className="font-medium text-white truncate">
            {display.name}
          </span>
        </div>
        <div className="text-xs text-white/60 mt-1">
          {display.width} × {display.height}
        </div>
      </div>
    </button>
  );
}
