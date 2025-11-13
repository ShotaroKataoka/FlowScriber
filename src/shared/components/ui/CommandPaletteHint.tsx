import { useEffect, useState } from 'react';

export default function CommandPaletteHint() {
  const [toastOffset, setToastOffset] = useState(0);

  useEffect(() => {
    const updateOffset = () => {
      const toast = document.querySelector('[data-toast]');
      if (toast) {
        const rect = toast.getBoundingClientRect();
        setToastOffset(rect.bottom + 16); // トーストの下端 + 16px gap
      } else {
        setToastOffset(0);
      }
    };

    const observer = new MutationObserver(updateOffset);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    // 初回チェック
    updateOffset();

    return () => observer.disconnect();
  }, []);

  const handleClick = () => {
    window.dispatchEvent(new CustomEvent('open-command-palette'));
  };

  return (
    <button
      onClick={handleClick}
      aria-label="Open command palette"
      style={toastOffset > 0 ? { top: `${toastOffset}px` } : undefined}
      className={`
        fixed right-4
        ${toastOffset === 0 ? 'top-4' : ''}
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
