import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronLeft, X } from 'lucide-react';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useKeyboardNavigation } from '@/features/timeline/hooks/useKeyboardNavigation';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { invoke } from '@tauri-apps/api/core';
import ProjectCard from '@/features/projects/components/ProjectCard';
import ConfirmDialog from '@/shared/components/ui/ConfirmDialog';

interface SearchProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectSelect: (sessionId: string) => void;
  onBack?: () => void;
}

export function SearchProjectsModal({
  isOpen,
  onClose,
  onProjectSelect,
  onBack,
}: SearchProjectsModalProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'trash'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 150);
  const [deletedProjects, setDeletedProjects] = useState<Set<string>>(new Set());
  const [showUndo, setShowUndo] = useState(false);
  const [undoProjectId, setUndoProjectId] = useState<string | null>(null);
  const [trashedProjects, setTrashedProjects] = useState<any[]>([]);
  const [trashCount, setTrashCount] = useState(0);
  const [allProjects, setAllProjects] = useState<any[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });
  const searchInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const {
    projects,
    totalProjects,
    renameProject,
    refresh,
  } = useProjects(debouncedSearchQuery);

  // Sync projects from useProjects to local state
  useEffect(() => {
    if (allProjects.length === 0 && projects.length > 0) {
      setAllProjects(projects);
    }
  }, [projects, allProjects.length]);

  const { selectedIndex } = useKeyboardNavigation({
    itemCount: projects.length,
    onSelect: (index) => {
      if (projects[index]) {
        onProjectSelect(projects[index].sessionId);
        onClose(); // Close modal after selecting project
      }
    },
    onClose,
    isEnabled: isOpen,
    searchInputRef,
  });

  // Auto-focus search input when modal opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Auto-scroll to selected card
  useEffect(() => {
    const selectedCard = cardRefs.current.get(selectedIndex);
    if (selectedCard && contentRef.current) {
      selectedCard.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [selectedIndex]);

  const handleDelete = async (sessionId: string) => {
    // Optimistic update: remove from UI immediately
    setDeletedProjects(prev => new Set(prev).add(sessionId));
    setUndoProjectId(sessionId);
    setShowUndo(true);

    // Execute move_to_trash immediately
    try {
      await invoke('move_to_trash', { sessionId });
      await loadTrash();
    } catch (err) {
      console.error('Failed to move to trash:', err);
      // Revert UI on error
      setDeletedProjects(prev => {
        const newSet = new Set(prev);
        newSet.delete(sessionId);
        return newSet;
      });
      setUndoProjectId(null);
      setShowUndo(false);
      return;
    }

    // Auto-hide undo after 5 seconds
    setTimeout(() => {
      setUndoProjectId(current => {
        if (current === sessionId) {
          setShowUndo(false);
          return null;
        }
        return current;
      });
    }, 5000);
  };

  const handleUndo = async () => {
    if (!undoProjectId) return;

    const sessionId = undoProjectId;
    setUndoProjectId(null);
    setShowUndo(false);

    // Restore from trash
    try {
      await invoke('restore_from_trash', { sessionId });
      await loadTrash();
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

  const loadTrash = async () => {
    try {
      const result = await invoke('list_trash');
      setTrashedProjects(result as any[]);
      setTrashCount((result as any[]).length);
    } catch (err) {
      console.error('Failed to load trash:', err);
    }
  };

  const handleRestore = async (sessionId: string) => {
    try {
      await invoke('restore_from_trash', { sessionId });
      
      // Remove from deletedProjects
      setDeletedProjects(prev => {
        const newSet = new Set(prev);
        newSet.delete(sessionId);
        return newSet;
      });
      
      await loadTrash();
    } catch (err) {
      console.error('Failed to restore:', err);
    }
  };

  const handleDeletePermanently = async (sessionId: string) => {
    try {
      await invoke('delete_permanently', { sessionId });
      await loadTrash();
      await refresh();
    } catch (err) {
      console.error('Failed to delete permanently:', err);
    }
  };

  const handleEmptyTrash = async () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Empty Trash?',
      message: `All ${trashCount} items will be permanently deleted. This cannot be undone.`,
      onConfirm: async () => {
        try {
          await invoke('empty_trash');
          await loadTrash();
          await refresh();
        } catch (err) {
          console.error('Failed to empty trash:', err);
        }
        setConfirmDialog({ ...confirmDialog, isOpen: false });
      },
    });
  };

  // Load data when modal opens or tab switches
  useEffect(() => {
    if (!isOpen) return;
    
    if (activeTab === 'trash') {
      loadTrash();
    } else if (activeTab === 'all') {
      loadAllProjects();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isOpen]);

  const loadAllProjects = async () => {
    try {
      setIsLoadingProjects(true);
      const result = await invoke('list_projects');
      setAllProjects(result as any[]);
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setIsLoadingProjects(false);
    }
  };

  const handleRenameProject = async (sessionId: string, newName: string) => {
    try {
      await renameProject(sessionId, newName);
      
      // Update local state immediately
      setAllProjects(prev => 
        prev.map(p => p.sessionId === sessionId ? { ...p, name: newName } : p)
      );
    } catch (err) {
      console.error('Failed to rename project:', err);
    }
  };

  const handleRenameTrashProject = async (sessionId: string, newName: string) => {
    try {
      await invoke('rename_project', { sessionId, newName });
      
      // Update local state immediately
      setTrashedProjects(prev =>
        prev.map(p => p.sessionId === sessionId ? { ...p, name: newName } : p)
      );
    } catch (err) {
      console.error('Failed to rename trash project:', err);
    }
  };

  const filteredProjects = allProjects.filter(p => !deletedProjects.has(p.sessionId));

  if (!isOpen) return null;

  return (
    <>
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        variant="danger"
      />

      <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-8">
        {/* Overlay */}
        <div onClick={onClose} style={{ position: 'absolute', inset: 0 }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          />
        </div>

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          style={{ position: 'relative', width: '90%', maxWidth: '1792px', height: '85vh' }}
        >
          <div 
            className="w-full h-full bg-background border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
          {/* Header */}
          <div className="flex items-center gap-4 px-6 py-4 border-b border-white/10 bg-white/5">
            {/* Back Button */}
            {onBack && (
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="text-sm">Back to Commands</span>
              </button>
            )}

            {/* Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="
                  w-full pl-11 pr-4 py-3
                  bg-white/5 border border-white/10
                  rounded-lg text-text-primary placeholder-text-tertiary
                  focus:outline-none focus:border-accent focus:shadow-sm focus:shadow-accent/20
                  transition-all duration-200
                "
              />
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 px-6 border-b border-white/10">
            <button
              onClick={() => setActiveTab('all')}
              className={`
                px-4 py-2 text-sm font-medium transition-colors
                ${activeTab === 'all' 
                  ? 'text-accent border-b-2 border-accent' 
                  : 'text-text-secondary hover:text-text-primary'}
              `}
            >
              All Projects
            </button>
            <button
              onClick={() => setActiveTab('trash')}
              className={`
                px-4 py-2 text-sm font-medium transition-colors
                ${activeTab === 'trash' 
                  ? 'text-accent border-b-2 border-accent' 
                  : 'text-text-secondary hover:text-text-primary'}
              `}
            >
              Trash {trashCount > 0 && `(${trashCount})`}
            </button>
          </div>

          {/* Content */}
          <div ref={contentRef} className="flex-1 overflow-y-auto p-6">
            {activeTab === 'all' ? (
              isLoadingProjects ? (
                <LoadingState />
              ) : filteredProjects.length === 0 ? (
                <EmptyState searchQuery={searchQuery} />
              ) : (
                <div className="grid grid-cols-4 gap-4">
                  {filteredProjects.map((project, index) => (
                    <motion.div
                      key={project.sessionId}
                    ref={(el) => {
                      if (el) {
                        cardRefs.current.set(index, el as HTMLDivElement);
                      } else {
                        cardRefs.current.delete(index);
                      }
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{
                      delay: Math.min(index * 0.03, 0.3),
                      duration: 0.3,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <ProjectCard
                      project={project}
                      index={index}
                      isSelected={index === selectedIndex}
                      highlightText={searchQuery}
                      onClick={() => {
                        onProjectSelect(project.sessionId);
                        onClose(); // Close modal after selecting project
                      }}
                      onDelete={() => handleDelete(project.sessionId)}
                      onRename={(newName) => handleRenameProject(project.sessionId, newName)}
                    />
                  </motion.div>
                ))}
              </div>
            )
            ) : (
              /* Trash Tab */
              <div>
                {/* Empty Trash Button */}
                {trashCount > 0 && (
                  <div className="flex justify-end mb-4">
                    <button
                      onClick={handleEmptyTrash}
                      className="px-4 py-2 bg-status-error/10 hover:bg-status-error/20 text-status-error rounded-lg transition-colors"
                    >
                      Empty Trash
                    </button>
                  </div>
                )}

                {trashedProjects.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <p className="text-text-secondary">Trash is empty</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-4">
                    {trashedProjects.map((project: any, index: number) => (
                      <div key={project.sessionId}>
                        <ProjectCard
                          project={project}
                          index={index}
                          onClick={() => {}}
                          onDelete={undefined} // Hide delete button in trash
                          onRename={(newName) => handleRenameTrashProject(project.sessionId, newName)}
                        />
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRestore(project.sessionId);
                            }}
                            className="flex-1 px-4 py-2 bg-status-success/10 hover:bg-status-success/20 text-status-success rounded-lg transition-colors"
                          >
                            Restore
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDialog({
                                isOpen: true,
                                title: 'Delete Permanently?',
                                message: 'This project will be permanently deleted. This cannot be undone.',
                                onConfirm: () => {
                                  handleDeletePermanently(project.sessionId);
                                  setConfirmDialog({ ...confirmDialog, isOpen: false });
                                },
                              });
                            }}
                            className="flex-1 px-4 py-2 bg-status-error/10 hover:bg-status-error/20 text-status-error rounded-lg transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-3 border-t border-white/10 bg-white/5">
            <p className="text-sm text-text-secondary">
              {activeTab === 'all' 
                ? `Showing ${filteredProjects.length} of ${totalProjects} projects`
                : `${trashCount} items in trash`}
            </p>
          </div>
          </div>
        </motion.div>
      </div>

        {/* Undo Toast */}
        <AnimatePresence>
          {showUndo && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              style={{ position: 'fixed', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', zIndex: 60 }}
            >
              <div className="bg-background border border-white/10 rounded-lg shadow-xl px-6 py-4 flex items-center gap-4">
                <p className="text-text-primary">Moved to trash</p>
                <button
                  onClick={handleUndo}
                  className="text-accent hover:text-accent/80 font-medium transition-colors"
                >
                  Undo
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
    </AnimatePresence>
    </>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-text-secondary">Loading projects...</p>
    </div>
  );
}

function EmptyState({ searchQuery }: { searchQuery: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <Search className="w-16 h-16 text-text-tertiary mb-4 opacity-50" />
      <h3 className="text-xl font-semibold text-text-primary mb-2">
        No projects found
      </h3>
      {searchQuery && (
        <p className="text-text-secondary mb-6">
          No results for "{searchQuery}"
        </p>
      )}
      <div className="text-sm text-text-tertiary space-y-2">
        <p className="font-medium mb-3">Try:</p>
        <ul className="space-y-1 text-left">
          <li>• "handson" for tutorials</li>
          <li>• "2025-11" for recent ones</li>
          <li>• "aws" for cloud projects</li>
        </ul>
      </div>
    </div>
  );
}
