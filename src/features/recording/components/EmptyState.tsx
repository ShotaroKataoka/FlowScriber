import { Circle, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import Toast from '@/shared/components/ui/Toast';
import { useSession } from '@/features/recording/hooks/useSession';
import { useProjects } from '@/features/projects/hooks/useProjects';
import ProjectCard from '@/features/projects/components/ProjectCard';
import { DisplaySelector } from '@/features/display-selection/components/DisplaySelector';
import { useDisplays } from '@/features/display-selection/hooks/useDisplays';
import { getSetting } from '@/shared/utils/store';

interface EmptyStateProps {
  onRecordingStarted: () => void;
  onProjectSelect: (sessionId: string) => void;
  onRefreshProjects?: (refresh: () => Promise<void>) => void;
  onViewAllProjects?: () => void;
}

export default function EmptyState({ onRecordingStarted, onProjectSelect, onRefreshProjects, onViewAllProjects }: EmptyStateProps) {
  const { startSession, error } = useSession();
  const { reload: reloadDisplays } = useDisplays();
  const [searchQuery, setSearchQuery] = useState('');
  const {
    projects,
    totalProjects,
    isLoading,
    error: projectsError,
    refresh,
    renameProject,
  } = useProjects(searchQuery, 20); // Limit to 20 projects for Recent Projects

  const [isStarting, setIsStarting] = useState(false);
  const [showError, setShowError] = useState(false);
  const [undoSessionId, setUndoSessionId] = useState<string | null>(null);
  const [showUndo, setShowUndo] = useState(false);
  const [deletedProjects, setDeletedProjects] = useState<Set<string>>(new Set());
  const [isHoveringCarousel, setIsHoveringCarousel] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
  }, [totalProjects]);

  // Reload displays when EmptyState is shown
  useEffect(() => {
    reloadDisplays();
  }, []);

  // Expose refresh function to parent
  useEffect(() => {
    if (onRefreshProjects) {
      onRefreshProjects(refresh);
    }
  }, [onRefreshProjects]); // Remove refresh from dependencies

  const handleStartRecording = async () => {
    try {
      setIsStarting(true);
      
      // Get settings directly from store to ensure latest values
      const frameRate = await getSetting('frameRate');
      const quality = await getSetting('quality');
      const displayId = await getSetting('selectedDisplayId');
      
      // Start session with settings and selected display
      await startSession({
        frameRate,
        quality,
        displayId: displayId || null,
      });
      
      onRecordingStarted();
    } catch (err) {
      console.error('Failed to start recording:', err);
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
    } finally {
      setIsStarting(false);
    }
  };

  const handleDelete = async (sessionId: string) => {
    // Optimistic update: remove from UI immediately
    setDeletedProjects(prev => new Set(prev).add(sessionId));
    setUndoSessionId(sessionId);
    setShowUndo(true);

    // Execute move_to_trash immediately
    try {
      await invoke('move_to_trash', { sessionId });
    } catch (err) {
      console.error('Failed to move to trash:', err);
      // Revert UI on error
      setDeletedProjects(prev => {
        const newSet = new Set(prev);
        newSet.delete(sessionId);
        return newSet;
      });
      setUndoSessionId(null);
      setShowUndo(false);
      return;
    }

    // Auto-hide undo after 5 seconds
    setTimeout(() => {
      setUndoSessionId(current => {
        if (current === sessionId) {
          setShowUndo(false);
          return null;
        }
        return current;
      });
    }, 5000);
  };

  const handleUndo = async () => {
    if (!undoSessionId) return;

    const sessionId = undoSessionId;
    setUndoSessionId(null);
    setShowUndo(false);

    // Restore from trash
    try {
      await invoke('restore_from_trash', { sessionId });
      // Remove from deletedProjects to show in UI again
      setDeletedProjects(prev => {
        const newSet = new Set(prev);
        newSet.delete(sessionId);
        return newSet;
      });
    } catch (err) {
      console.error('Failed to restore:', err);
    }
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const scrollAmount = 296; // Card width (280) + gap (16)
    const newScrollLeft = carouselRef.current.scrollLeft + (direction === 'right' ? scrollAmount : -scrollAmount);
    carouselRef.current.scrollTo({ left: newScrollLeft, behavior: 'smooth' });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mb-4" />
        <div className="text-text-secondary">Loading projects...</div>
      </div>
    );
  }

  // Error state
  if (projectsError) {
    return (
      <div className="h-screen flex flex-col items-center justify-center px-8">
        <div className="text-6xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">
          Failed to load projects
        </h2>
        <p className="text-text-secondary mb-6 text-center max-w-md">
          {projectsError}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="
            px-6 py-3
            bg-white hover:bg-white/90
            text-gray-900 font-medium
            rounded-lg
            shadow-md hover:shadow-lg
            transition-all duration-200
            hover:-translate-y-1
          "
        >
          Retry
        </button>
      </div>
    );
  }

  // Screen A: First Launch (0 projects)
  if (totalProjects === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center px-8">
        <h1
          className="
            text-6xl font-bold mb-3
            bg-gradient-to-r from-white via-white to-white/80
            bg-clip-text text-transparent
            animate-fade-in
          "
        >
          FlowScriber
        </h1>

        <p
          className="text-xl text-text-secondary mb-8 animate-fade-in"
          style={{ animationDelay: '100ms' }}
        >
          Screen recordings → PowerPoint, instantly.
        </p>

        <div className="flex flex-col items-center gap-4">
          <DisplaySelector />
          
          <button
            onClick={handleStartRecording}
            disabled={isStarting}
            className="
              px-8 py-3
              bg-white hover:bg-white/90
              text-gray-900 font-medium
              rounded-lg
              shadow-md hover:shadow-lg
              transition-all duration-[250ms]
              hover:-translate-y-1
              active:scale-98
              disabled:opacity-50 disabled:cursor-not-allowed
              animate-fade-in
            "
            style={{ animationDelay: '200ms' } as React.CSSProperties}
          >
            <div className="flex items-center gap-2">
              <Circle className="w-4 h-4 fill-gray-900" />
              <span>{isStarting ? 'Starting...' : 'Start Recording'}</span>
            </div>
          </button>
        </div>

        {showError && error && (
          <Toast
            message={`Recording start error: ${error}`}
            type="error"
            onClose={() => setShowError(false)}
          />
        )}
      </div>
    );
  }

  // Screen B: Project Dashboard (has projects)
  return (
    <div className="h-screen flex flex-col">
      {/* Hero Section with Record Button - 60% */}
      <div className="flex-[6] px-8 flex flex-col items-center justify-center border-b border-white/5">
        <h1 className="text-4xl font-bold text-text-primary mb-8">FlowScriber</h1>
        
        <div className="flex flex-col items-center gap-4">
          <DisplaySelector />
          
          <button
            onClick={handleStartRecording}
            disabled={isStarting}
            className="
              px-12 py-4 text-lg
              bg-white hover:bg-white/90
              text-gray-900 font-semibold
              rounded-lg
              shadow-lg hover:shadow-xl
              transition-all duration-[250ms]
              hover:-translate-y-1
              active:scale-98
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            <div className="flex items-center gap-3">
              <Circle className="w-5 h-5 fill-gray-900" />
              <span>{isStarting ? 'Starting...' : 'Start Recording'}</span>
            </div>
          </button>
        </div>
      </div>

      {/* Project Carousel - 40% */}
      <div className="flex-[4] px-8 py-4 flex flex-col">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold text-text-primary">
            Recent Projects
          </h2>

          <div className="flex items-center gap-3">
            {/* View All Button */}
            {totalProjects > 20 && (
              <button
                onClick={onViewAllProjects}
                className="
                  px-3 py-1.5 text-sm
                  bg-white/5 hover:bg-white/10
                  border border-white/10 hover:border-accent/50
                  rounded-lg
                  text-text-secondary hover:text-accent
                  transition-all duration-200
                  flex items-center gap-2
                "
              >
                <span>View All ({totalProjects})</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}

            {/* Search Only */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="
                  w-48 pl-10 pr-4 py-2 text-sm
                  bg-white/5 border border-white/10
                  rounded-lg text-text-primary placeholder-text-tertiary
                  focus:outline-none focus:border-accent focus:shadow-sm focus:shadow-accent/20
                  transition-all duration-200
                "
              />
            </div>
          </div>
        </div>

        {/* Carousel Container with Navigation */}
        <div 
          className="relative"
          onMouseEnter={() => setIsHoveringCarousel(true)}
          onMouseLeave={() => setIsHoveringCarousel(false)}
        >
          {/* Left Arrow */}
          <button
            onClick={() => scrollCarousel('left')}
            className={`
              absolute left-0 top-1/2 -translate-y-1/2 z-10
              w-10 h-10 bg-black/80 hover:bg-black/90 rounded-full
              flex items-center justify-center
              transition-all duration-200
              hover:scale-110 active:scale-95
              ${isHoveringCarousel ? 'opacity-100' : 'opacity-0'}
            `}
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>

          {/* Right Arrow */}
          <button
            onClick={() => scrollCarousel('right')}
            className={`
              absolute right-0 top-1/2 -translate-y-1/2 z-10
              w-10 h-10 bg-black/80 hover:bg-black/90 rounded-full
              flex items-center justify-center
              transition-all duration-200
              hover:scale-110 active:scale-95
              ${isHoveringCarousel ? 'opacity-100' : 'opacity-0'}
            `}
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>

          {/* Horizontal Scroll Carousel */}
          <div 
            ref={carouselRef}
            className="overflow-x-auto scroll-smooth scrollbar-hide pt-2"
          >
            {projects.length === 0 ? (
              /* No search results */
              <div className="flex items-center justify-center py-12 text-text-tertiary">
                <div className="text-center">
                  <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No projects found for "{searchQuery}"</p>
                </div>
              </div>
            ) : (
              <div className="flex gap-4 pb-2">
                {projects.filter(p => !deletedProjects.has(p.sessionId)).map((project, index) => (
                  <div key={project.sessionId} className="flex-shrink-0 w-[280px]">
                    <ProjectCard
                      project={project}
                      index={index}
                      onClick={() => onProjectSelect(project.sessionId)}
                      onDelete={() => handleDelete(project.sessionId)}
                      onRename={(newName) => renameProject(project.sessionId, newName)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Edge Gradient - More Content Indicator */}
          <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent pointer-events-none" />
        </div>
      </div>

      {/* Toasts */}
      {showError && error && (
        <Toast
          message={`Recording start error: ${error}`}
          type="error"
          onClose={() => setShowError(false)}
        />
      )}

      {showUndo && undoSessionId && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60]">
          <div className="bg-background border border-white/10 rounded-lg shadow-xl px-6 py-4 flex items-center gap-4">
            <p className="text-text-primary">Moved to trash</p>
            <button
              onClick={handleUndo}
              className="text-accent hover:text-accent/80 font-medium transition-colors"
            >
              Undo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
