import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus, FolderOpen, MoreHorizontal } from 'lucide-react';
import type { Project } from '@/features/projects/hooks/useProject';

interface ProjectSwitcherProps {
  currentProject: Project | null;
  projects: Project[];
  onProjectSelect: (project: Project) => void;
  onNewProject: () => void;
}

export default function ProjectSwitcher({ 
  currentProject, 
  projects, 
  onProjectSelect,
  onNewProject,
}: ProjectSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Show only recent 5 projects by default
  const recentProjects = showAll ? projects : projects.slice(0, 5);
  const hasMore = projects.length > 5;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowAll(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const getProjectThumbnail = (project: Project) => {
    // TODO: Get actual first frame thumbnail
    // For now, return placeholder
    return project.videoPath || '';
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all duration-300 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:-translate-y-0.5"
      >
        <FolderOpen className="w-4 h-4 text-text-secondary" />
        <span className="text-text-primary font-medium">
          {currentProject?.name || 'No Project'}
        </span>
        <ChevronDown className={`w-4 h-4 text-text-secondary transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-96 bg-white/8 backdrop-blur-xl border border-white/12 rounded-xl shadow-2xl overflow-hidden animate-scale-in z-50">
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center">
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
              {showAll ? `All Projects (${projects.length})` : 'Recent Projects'}
            </h3>
            {hasMore && !showAll && (
              <button
                onClick={() => setShowAll(true)}
                className="text-xs text-accent hover:text-accent-hover transition-colors"
              >
                すべて表示
              </button>
            )}
          </div>

          {/* Projects List */}
          <div className="max-h-96 overflow-y-auto">
            {projects.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <div className="text-4xl mb-2">📁</div>
                <p className="text-text-secondary text-sm">No projects yet</p>
              </div>
            ) : (
              recentProjects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => {
                    onProjectSelect(project);
                    setIsOpen(false);
                    setShowAll(false);
                  }}
                  className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-white/10 transition-colors ${
                    currentProject?.id === project.id ? 'bg-white/5' : ''
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="w-16 h-10 bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 rounded flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {getProjectThumbnail(project) ? (
                      <img 
                        src={getProjectThumbnail(project)} 
                        alt={project.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xl">📹</span>
                    )}
                  </div>
                  
                  {/* Info */}
                  <div className="flex-1 text-left min-w-0">
                    <div className="text-text-primary font-medium truncate">{project.name}</div>
                    <div className="text-text-tertiary text-xs">
                      {new Date(project.createdAt).toLocaleDateString('ja-JP', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  
                  {/* Active indicator */}
                  {currentProject?.id === project.id && (
                    <div className="w-2 h-2 bg-accent rounded-full flex-shrink-0" />
                  )}
                </button>
              ))
            )}
            
            {/* Show more button */}
            {hasMore && showAll && (
              <button
                onClick={() => setShowAll(false)}
                className="w-full px-4 py-3 flex items-center justify-center gap-2 hover:bg-white/10 transition-colors border-t border-white/10"
              >
                <MoreHorizontal className="w-4 h-4 text-text-secondary" />
                <span className="text-text-secondary text-sm">最近のプロジェクトのみ表示</span>
              </button>
            )}
          </div>

          {/* Footer Actions */}
          <div className="border-t border-white/10 p-2">
            <button
              onClick={() => {
                onNewProject();
                setIsOpen(false);
                setShowAll(false);
              }}
              className="w-full px-4 py-2 flex items-center gap-3 hover:bg-white/10 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4 text-accent" />
              <span className="text-text-primary font-medium">New Project</span>
              <kbd className="ml-auto px-2 py-1 bg-white/10 rounded text-xs text-text-secondary">
                Cmd+N
              </kbd>
            </button>
          </div>

          {/* Hint */}
          <div className="px-4 py-2 bg-white/5 border-t border-white/10">
            <p className="text-xs text-text-tertiary text-center">
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded">Cmd+K</kbd> でプロジェクトを検索
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
