import { useEffect, useState } from 'react';

export default function CommandPaletteHint() {
  const [isToastVisible, setIsToastVisible] = useState(false);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      const toast = document.querySelector('[data-toast]');
      setIsToastVisible(!!toast);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, []);

  const handleClick = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'k',
      metaKey: true,
      bubbles: true,
    }));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <button
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      aria-label="Open command palette (⌘K)"
      tabIndex={0}
      className={`
        fixed right-4
        ${isToastVisible ? 'top-[88px]' : 'top-4'}
        px-3 py-2
        bg-surface-elevated/80 hover:bg-surface-elevated
        border border-border-subtle
        rounded-lg
        shadow-md hover:shadow-lg
        backdrop-blur-sm
        text-xs font-medium text-text-secondary
        transition-all duration-300 ease-out
        hover:-translate-y-0.5
        cursor-pointer
        z-50
        animate-in slide-in-from-right-3 fade-in
        flex items-center gap-2
      `}
    >
      <span className="font-semibold">⌘K</span>
      <span>Commands</span>
    </button>
  );
}
