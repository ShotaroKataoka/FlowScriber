import { useState } from 'react';
import { Play, Trash2, Edit2, Check, X } from 'lucide-react';
import Card from '@/shared/components/ui/Card';
import type { Project } from '@/features/projects/types/project';
import { formatRelativeTime, formatDuration } from '@/shared/utils/format';
import { HighlightedText } from '@/shared/components/ui/HighlightedText';
import { getMediaUrl } from '@/shared/utils/media';

interface ProjectCardProps {
  project: Project;
  index: number;
  onClick: () => void;
  onDelete?: () => void;
  onRename: (newName: string) => void;
  isSelected?: boolean;
  highlightText?: string;
}

export default function ProjectCard({
  project,
  index,
  onClick,
  onDelete,
  onRename,
  isSelected = false,
  highlightText = '',
}: ProjectCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(project.name);

  const handleSaveRename = () => {
    if (editName.trim() && editName !== project.name) {
      onRename(editName.trim());
    }
    setIsEditing(false);
  };

  const handleCancelRename = () => {
    setEditName(project.name);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveRename();
    } else if (e.key === 'Escape') {
      handleCancelRename();
    }
  };

  return (
    <Card
      className={`
        group relative overflow-hidden cursor-pointer
        transition-all duration-[250ms] ease-out
        hover:-translate-y-1
        hover:shadow-lg
        hover:border-accent/50
        active:scale-98
        animate-fade-in
        rounded-2xl
        ${isSelected ? 'ring-4 ring-accent -translate-y-3 shadow-2xl shadow-accent/60 scale-105 !border-accent bg-accent/10' : ''}
      `}
      style={{ animationDelay: `${index * 50}ms` }}
      onClick={onClick}
    >
      {/* Delete button */}
      {onDelete && (
        <button
          className="
            absolute top-3 right-3 z-20
            opacity-0 group-hover:opacity-100
            transition-all duration-[250ms]
            text-white/60 hover:text-status-error
            hover:bg-status-error/10
            rounded-md p-1.5
            hover:scale-110
          "
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}

      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden rounded-t-2xl bg-white/5">
        {project.thumbnailPath && project.thumbnailPath.length > 0 ? (
          <>
            <img
              src={getMediaUrl(project.sessionId, 'thumbnail', project.thumbnailPath.split('/').pop() || project.thumbnailPath.split('\\').pop())}
              alt={project.name}
              className="
                w-full h-full object-cover
                transition-transform duration-300
                group-hover:scale-105
              "
            />
            {/* Overlay on hover */}
            <div
              className="
                absolute inset-0
                bg-black/60
                opacity-0 group-hover:opacity-100
                transition-opacity duration-300
                flex items-center justify-center
              "
            >
              <Play className="w-12 h-12 text-white" />
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Play className="w-12 h-12 text-text-tertiary" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        {/* Title */}
        {isEditing ? (
          <div
            className="flex items-center gap-2 mb-1"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={handleSaveRename}
              autoFocus
              className="
                flex-1 px-2 py-1
                bg-white/10 border border-white/20
                rounded text-text-primary
                focus:outline-none focus:border-accent
              "
            />
            <button
              onClick={handleSaveRename}
              className="text-status-success hover:text-status-success/80"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={handleCancelRename}
              className="text-status-error hover:text-status-error/80"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 mb-1 group/title">
            <h3 className="flex-1 font-semibold text-text-primary line-clamp-2">
              {highlightText ? (
                <HighlightedText text={project.name} highlight={highlightText} />
              ) : (
                project.name
              )}
            </h3>
            <button
              className="
                opacity-0 group-hover/title:opacity-100
                transition-opacity duration-200
                text-text-tertiary hover:text-accent
              "
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Meta */}
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <span>{formatRelativeTime(project.createdAt)}</span>
          <span>•</span>
          <span>{project.frameCount} frames</span>
          <span>•</span>
          <span>{formatDuration(project.duration)}</span>
        </div>
      </div>
    </Card>
  );
}
