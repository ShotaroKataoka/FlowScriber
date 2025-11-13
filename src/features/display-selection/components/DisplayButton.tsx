import { Monitor } from 'lucide-react';
import { cn } from '@/shared/utils/cn';
import type { Display } from '../types';

interface DisplayButtonProps {
  display: Display | undefined;
  onClick: () => void;
}

export function DisplayButton({ display, onClick }: DisplayButtonProps) {
  if (!display) return null;

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-2 px-4 py-3',
        'bg-white/5 border border-white/10 rounded-lg',
        'hover:bg-white/10 hover:shadow-lg',
        'transition-all duration-200',
        'text-white/80 hover:text-white',
        'text-sm'
      )}
    >
      <Monitor className="w-4 h-4" />
      <span>{display.name}</span>
      <span className="text-white/40">▼</span>
    </button>
  );
}
