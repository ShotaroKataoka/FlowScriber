import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, Edit3 } from 'lucide-react';

interface TimelineHeaderProps {
  projectName: string;
  onBack: () => void;
  onRename: (newName: string) => Promise<void>;
}

export default function TimelineHeader({ projectName, onBack, onRename }: TimelineHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(projectName);
  const [isHoveringName, setIsHoveringName] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Update editValue when projectName changes
  useEffect(() => {
    setEditValue(projectName);
  }, [projectName]);

  // Auto-focus input when entering edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = async () => {
    const trimmed = editValue.trim();
    
    // If empty or unchanged, cancel
    if (!trimmed || trimmed === projectName) {
      setIsEditing(false);
      setEditValue(projectName);
      return;
    }

    setIsSaving(true);
    try {
      await onRename(trimmed);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to rename project:', error);
      setEditValue(projectName);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditValue(projectName);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  return (
    <header className="
      relative
      flex items-center justify-between
      px-8 py-4
      backdrop-blur-xl
      bg-gradient-to-r from-bg-base/80 via-bg-gradient-1/60 to-bg-base/80
      border-b border-white/5
      shadow-[0_8px_32px_rgba(0,0,0,0.4)]
      z-50
    ">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="
          group
          flex items-center gap-2.5
          px-4 py-2.5
          rounded-xl
          text-text-secondary
          hover:text-text-primary
          bg-white/0 hover:bg-white/5
          border border-white/0 hover:border-white/10
          transition-all duration-[var(--duration-normal)]
          hover:shadow-[0_4px_16px_rgba(255,153,0,0.15)]
          hover:-translate-y-0.5
          active:translate-y-0
          backdrop-blur-sm
        "
      >
        <ChevronLeft 
          size={20} 
          className="
            transition-transform duration-[var(--duration-normal)]
            group-hover:-translate-x-1
          " 
        />
        <span className="
          text-sm font-medium
          tracking-wide
          hidden sm:inline
        ">
          Back to Projects
        </span>
      </button>

      {/* Project Name */}
      <div className="
        absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
        flex items-center gap-3
      ">
        {isEditing ? (
          /* Edit Mode */
          <div className="
            relative
            animate-in fade-in zoom-in-95
            duration-[var(--duration-fast)]
          ">
            <input
              ref={inputRef}
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              disabled={isSaving}
              className="
                px-5 py-2.5
                min-w-[200px] max-w-[400px]
                text-xl font-semibold
                text-text-primary
                bg-white/10
                border-2 border-accent
                rounded-xl
                outline-none
                shadow-[0_0_24px_rgba(255,153,0,0.3)]
                backdrop-blur-md
                transition-all duration-[var(--duration-normal)]
                placeholder:text-text-tertiary
                disabled:opacity-50 disabled:cursor-not-allowed
              "
              placeholder="Project name..."
            />
            {isSaving && (
              <div className="
                absolute right-3 top-1/2 -translate-y-1/2
                w-4 h-4
                border-2 border-accent border-t-transparent
                rounded-full
                animate-spin
              " />
            )}
          </div>
        ) : (
          /* Display Mode */
          <button
            onClick={() => setIsEditing(true)}
            onMouseEnter={() => setIsHoveringName(true)}
            onMouseLeave={() => setIsHoveringName(false)}
            className="
              group/name
              relative
              flex items-center gap-3
              px-5 py-2.5
              rounded-xl
              text-xl font-semibold
              text-text-primary
              bg-white/0 hover:bg-white/5
              border border-white/0 hover:border-white/10
              transition-all duration-[var(--duration-normal)]
              hover:shadow-[0_4px_20px_rgba(255,153,0,0.1)]
              cursor-text
            "
          >
            <span className="
              max-w-[300px] sm:max-w-[400px]
              truncate
              transition-all duration-[var(--duration-normal)]
              group-hover/name:text-accent
            ">
              {projectName}
            </span>
            
            <Edit3 
              size={16}
              className={`
                transition-all duration-[var(--duration-normal)]
                ${isHoveringName 
                  ? 'opacity-100 translate-x-0 text-accent' 
                  : 'opacity-0 -translate-x-2 text-text-tertiary'
                }
              `}
            />

            {/* Animated underline */}
            <div className={`
              absolute bottom-1 left-5 right-5
              h-0.5
              bg-gradient-to-r from-transparent via-accent to-transparent
              transition-all duration-[var(--duration-normal)]
              ${isHoveringName ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'}
            `} />
          </button>
        )}
      </div>

      {/* Right Spacer (for centering) */}
      <div className="w-[140px] sm:w-[180px]" />
    </header>
  );
}
