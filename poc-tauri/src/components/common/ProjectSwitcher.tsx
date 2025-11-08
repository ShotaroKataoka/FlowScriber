import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus, FolderOpen } from 'lucide-react';
import type { Project } from '../../hooks/useProject';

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
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all duration-300"
      >
        <FolderOpen className="w-4 h-4 text-text-secondary" />
        <span className="text-text-primary font-medium">
          {currentProject?.name || 'No Project'}
        </span>
        <ChevronDown className={`w-4 h-4 text-text-secondary transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-white/8 backdrop-blur-xl border border-white/12 rounded-xl shadow-2xl overflow-hidden animate-scale-in z-50">
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/10">
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
              Projects
            </h3>
          </div>

          {/* Recent Projects */}
          <div className="max-h-96 overflow-y-auto">
            {projects.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <div className="text-4xl mb-2">📁</div>
                <p className="text-text-secondary text-sm">No projects yet</p>
              </div>
            ) : (
              projects.map((project) => (
                <button
                  key={project.id}
                  onClick={() => {
                    onProjectSelect(project);
                    setIsOpen(false);
                  }}
                  className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-white/10 transition-colors ${
                    currentProject?.id === project.id ? 'bg-white/5' : ''
                  }`}
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-xl">📹</span>
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-text-primary font-medium">{project.name}</div>
                    <div className="text-text-tertiary text-xs">
                      {new Date(project.createdAt).toLocaleDateString('ja-JP')}
                    </div>
                  </div>
                  {currentProject?.id === project.id && (
                    <div className="w-2 h-2 bg-accent rounded-full" />
                  )}
                </button>
              ))
            )}
          </div>

          {/* Footer Actions */}
          <div className="border-t border-white/10 p-2">
            <button
              onClick={() => {
                onNewProject();
                setIsOpen(false);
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
        </div>
      )}
    </div>
  );
}
