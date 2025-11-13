import { useEffect } from 'react';
import { DisplayCard } from './DisplayCard';
import type { Display } from '../types';

interface DisplayPickerModalProps {
  isOpen: boolean;
  displays: Display[];
  selectedId: string | null;
  onSelect: (id: string) => Promise<void>;
  onClose: () => void;
}

export function DisplayPickerModal({
  isOpen,
  displays,
  selectedId,
  onSelect,
  onClose,
}: DisplayPickerModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="
            bg-white/5 backdrop-blur-xl
            border border-white/10
            rounded-2xl p-8
            max-w-2xl w-full
            pointer-events-auto
            animate-in fade-in zoom-in-95 duration-300
          "
          role="dialog"
          aria-label="Select display"
        >
          <h2 className="text-2xl font-semibold text-white mb-6">
            Which display?
          </h2>

          <div className="grid grid-cols-2 gap-4">
            {displays.map((display, index) => (
              <DisplayCard
                key={display.id}
                display={display}
                isSelected={display.id === selectedId}
                onClick={async () => {
                  await onSelect(display.id);
                  onClose();
                }}
                delay={index * 30}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
