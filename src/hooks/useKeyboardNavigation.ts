import { useState, useEffect, useRef } from 'react';

interface UseKeyboardNavigationProps {
  itemCount: number;
  onSelect: (index: number) => void;
  onClose: () => void;
  gridColumns?: number;
  isEnabled?: boolean;
  searchInputRef?: React.RefObject<HTMLInputElement>;
}

export function useKeyboardNavigation({
  itemCount,
  onSelect,
  onClose,
  gridColumns = 4,
  isEnabled = true,
  searchInputRef,
}: UseKeyboardNavigationProps) {
  const [selectedIndex, setSelectedIndex] = useState(-1); // -1 = no selection
  const [isInSearchMode, setIsInSearchMode] = useState(true);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      const isInInput = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;

      // Escape always closes modal
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      // If in search input
      if (isInInput) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setIsInSearchMode(false);
          setSelectedIndex(0);
          // Blur input to move focus to grid
          if (searchInputRef?.current) {
            searchInputRef.current.blur();
          }
        }
        return;
      }

      // If in grid navigation mode
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          const newIndexUp = selectedIndex - gridColumns;
          if (newIndexUp < 0) {
            // Go back to search input
            setIsInSearchMode(true);
            setSelectedIndex(-1); // Clear selection
            if (searchInputRef?.current) {
              searchInputRef.current.focus();
            }
          } else {
            setSelectedIndex(newIndexUp);
          }
          break;
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => Math.min(itemCount - 1, prev + gridColumns));
          break;
        case 'ArrowLeft':
          e.preventDefault();
          setSelectedIndex(prev => Math.max(0, prev - 1));
          break;
        case 'ArrowRight':
          e.preventDefault();
          setSelectedIndex(prev => Math.min(itemCount - 1, prev + 1));
          break;
        case 'Enter':
          e.preventDefault();
          if (selectedIndex >= 0 && selectedIndex < itemCount) {
            onSelect(selectedIndex);
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [itemCount, selectedIndex, onSelect, onClose, gridColumns, isEnabled, searchInputRef, isInSearchMode]);

  // Reset selection when item count changes
  useEffect(() => {
    if (selectedIndex >= itemCount) {
      setSelectedIndex(Math.max(0, itemCount - 1));
    }
  }, [itemCount, selectedIndex]);

  // Reset to search mode when enabled changes
  useEffect(() => {
    if (isEnabled) {
      setIsInSearchMode(true);
      setSelectedIndex(-1); // No selection initially
    }
  }, [isEnabled]);

  return { selectedIndex, setSelectedIndex, isInSearchMode };
}
