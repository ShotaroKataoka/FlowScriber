import { useState } from 'react';
import { DisplayButton } from './DisplayButton';
import { DisplayPickerModal } from './DisplayPickerModal';
import { useDisplays } from '../hooks/useDisplays';

interface DisplaySelectorProps {
  onDisplaySelected?: (displayId: string) => void;
}

export function DisplaySelector({ onDisplaySelected }: DisplaySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { displays, selectedDisplay, selectedId, selectDisplay } = useDisplays();

  // Single display: hide button
  if (displays.length <= 1) return null;

  const handleSelect = async (id: string) => {
    await selectDisplay(id);
    onDisplaySelected?.(id);
  };

  return (
    <>
      <DisplayButton
        display={selectedDisplay}
        onClick={() => setIsOpen(true)}
      />

      <DisplayPickerModal
        isOpen={isOpen}
        displays={displays}
        selectedId={selectedId}
        onSelect={handleSelect}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
