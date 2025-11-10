import { Plus, Search, Video, Scissors, FileText, Circle } from 'lucide-react';
import Button from '../common/Button';
import Card from '../common/Card';
import ProjectCard from '../common/ProjectCard';
import Toast from '../common/Toast';
import { useSession } from '../../hooks/useSession';
import { useProjects } from '../../hooks/useProjects';
import { useState } from 'react';

interface EmptyStateProps {
  onRecordingStarted: () => void;
  onProjectSelect: (sessionId: string) => void;
}

export default function EmptyState({ onRecordingStarted, onProjectSelect }: EmptyStateProps) {
  const { startSession, error } = useSession();
  const {
    projects,
    isLoading,
    deleteProject,
    renameProject,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
  } = useProjects();

  const [isStarting, setIsStarting] = useState(false);
  const [showError, setShowError] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleStartRecording = async () => {
    try {
      setIsStarting(true);
      await startSession();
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
    if (deleteConfirm === sessionId) {
      try {
        await deleteProject(sessionId);
        setDeleteConfirm(null);
      } catch (err) {
        console.error('Failed to delete project:', err);
      }
    } else {
      setDeleteConfirm(sessionId);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Hero Section */}
      <div className="h-[30vh] flex flex-col items-center justify-center px-8">
        <h1
          className="
            text-7xl font-bold mb-4
            bg-gradient-to-r from-white via-white to-accent
            bg-clip-text text-transparent
            animate-fade-in
          "
        >
          FlowScriber
        </h1>

        <p
          className="text-2xl text-text-secondary mb-8 animate-fade-in"
          style={{ animationDelay: '100ms' }}
        >
          画面録画から PowerPoint を、一瞬で。
        </p>

        {/* Primary CTA - Recording Button */}
        <button
          onClick={handleStartRecording}
          disabled={isStarting}
          className="
            group relative
            px-12 py-6
            bg-gradient-to-r from-status-error to-red-600
            hover:from-status-error/90 hover:to-red-600/90
            text-white text-xl font-semibold
            rounded-2xl
            shadow-2xl shadow-status-error/50
            hover:shadow-status-error/70
            transition-all duration-300
            hover:scale-105
            active:scale-95
            disabled:opacity-50 disabled:cursor-not-allowed
            animate-fade-in
          "
          style={{ animationDelay: '200ms' } as React.CSSProperties}
        >
          <div className="flex items-center gap-4">
            {/* Recording Icon */}
            <div className="relative">
              <Circle className="w-8 h-8 fill-white" />
              {!isStarting && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-3 h-3 bg-status-error rounded-full animate-pulse" />
                </div>
              )}
            </div>
            <span>{isStarting ? '開始中...' : '新規録画を開始'}</span>
          </div>
        </button>
      </div>

      {/* Projects Section */}
      <div className="flex-1 px-8 pb-8 overflow-y-auto">
        {isLoading ? (
          <ProjectGridSkeleton />
        ) : projects.length === 0 && !searchQuery ? (
          <EmptyProjectsState />
        ) : (
          <>
            {/* Search & Sort */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-text-primary">
                Recent Projects
              </h2>

              <div className="flex items-center gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                  <input
                    type="text"
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="
                      pl-10 pr-4 py-2
                      bg-white/5 border border-white/10
                      rounded-lg text-text-primary placeholder-text-tertiary
                      focus:outline-none focus:border-accent
                      transition-colors duration-200
                    "
                  />
                </div>

                {/* Sort */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'date' | 'name' | 'frames')}
                  className="
                    px-4 py-2
                    bg-white/5 border border-white/10
                    rounded-lg text-text-primary
                    focus:outline-none focus:border-accent
                    transition-colors duration-200
                  "
                >
                  <option value="date">Sort by Date</option>
                  <option value="name">Sort by Name</option>
                  <option value="frames">Sort by Frames</option>
                </select>
              </div>
            </div>

            {/* Project Grid */}
            {projects.length === 0 ? (
              <div className="text-center py-20 text-text-tertiary">
                No projects found matching "{searchQuery}"
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-6">
                {projects.slice(0, 8).map((project, index) => (
                  <ProjectCard
                    key={project.sessionId}
                    project={project}
                    index={index}
                    onClick={() => onProjectSelect(project.sessionId)}
                    onDelete={() => handleDelete(project.sessionId)}
                    onRename={(newName) => renameProject(project.sessionId, newName)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Error Toast */}
      {showError && error && (
        <Toast
          message={`録画開始エラー: ${error}`}
          type="error"
          onClose={() => setShowError(false)}
        />
      )}

      {/* Delete Confirmation Toast */}
      {deleteConfirm && (
        <Toast
          message="Click delete again to confirm"
          type="info"
          onClose={() => setDeleteConfirm(null)}
        />
      )}
    </div>
  );
}

function ProjectGridSkeleton() {
  return (
    <div className="grid grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="bg-white/5 rounded-xl overflow-hidden animate-pulse"
        >
          <div className="aspect-video bg-white/10" />
          <div className="p-4 space-y-2">
            <div className="h-4 bg-white/10 rounded w-3/4" />
            <div className="h-3 bg-white/10 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyProjectsState() {
  return (
    <div className="text-center py-20 animate-fade-in">
      {/* Hero Icon */}
      <div className="relative inline-block mb-8">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-purple-500/20 blur-3xl" />
        <div className="relative bg-gradient-to-br from-accent/10 to-purple-500/10 p-8 rounded-3xl border border-white/10">
          <Video className="w-24 h-24 text-accent" strokeWidth={1.5} />
        </div>
      </div>

      <h2 className="text-3xl font-bold text-text-primary mb-4">
        まだプロジェクトがありません
      </h2>
      <p className="text-lg text-text-secondary mb-12 max-w-md mx-auto">
        録画を開始して、最初のプロジェクトを作成しましょう
      </p>

      {/* Feature Cards */}
      <div className="grid grid-cols-3 gap-6 max-w-3xl mx-auto">
        <Card key="feature-1" className="p-6 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in" style={{ animationDelay: '0.1s' } as React.CSSProperties}>
          <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-br from-accent/20 to-accent/10 rounded-xl flex items-center justify-center">
            <Video className="w-6 h-6 text-accent" />
          </div>
          <h3 className="font-semibold text-text-primary mb-2">画面録画</h3>
          <p className="text-sm text-text-tertiary">
            クリック位置を自動記録
          </p>
        </Card>
        <Card key="feature-2" className="p-6 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in" style={{ animationDelay: '0.2s' } as React.CSSProperties}>
          <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-br from-purple-500/20 to-purple-500/10 rounded-xl flex items-center justify-center">
            <Scissors className="w-6 h-6 text-purple-400" />
          </div>
          <h3 className="font-semibold text-text-primary mb-2">フレーム選択</h3>
          <p className="text-sm text-text-tertiary">
            タイムラインから簡単選択
          </p>
        </Card>
        <Card key="feature-3" className="p-6 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 animate-fade-in" style={{ animationDelay: '0.3s' } as React.CSSProperties}>
          <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-br from-blue-500/20 to-blue-500/10 rounded-xl flex items-center justify-center">
            <FileText className="w-6 h-6 text-blue-400" />
          </div>
          <h3 className="font-semibold text-text-primary mb-2">PPT生成</h3>
          <p className="text-sm text-text-tertiary">
            ワンクリックでエクスポート
          </p>
        </Card>
      </div>
    </div>
  );
}
