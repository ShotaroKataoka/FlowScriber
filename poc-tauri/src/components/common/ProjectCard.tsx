import { useState } from 'react';
import { Play, Trash2, Edit2, Check, X } from 'lucide-react';
import Card from './Card';
import type { Project } from '../../types/project';
import { formatRelativeTime, formatDuration } from '../../utils/format';
import { HighlightedText } from './HighlightedText';

// @ts-ignore
const { convertFileSrc } = window.__TAURI__.core;

interface ProjectCardProps {
  project: Project;
  index: number;
  onClick: () => void;
  onDelete: () => void;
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
        transition-all duration-200 ease-out
        hover:-translate-y-2
        hover:shadow-xl hover:shadow-accent/30
        hover:scale-[1.02]
        hover:border-accent/50
        active:scale-98
        animate-fade-in
        ${isSelected ? 'ring-4 ring-accent -translate-y-3 shadow-2xl shadow-accent/60 scale-105 !border-accent bg-accent/10' : ''}
      `}
      style={{ animationDelay: `${index * 50}ms` }}
      onClick={onClick}
    >
      {/* Delete button */}
      <button
        className="
          absolute top-2 right-2 z-20
          opacity-0 group-hover:opacity-100
          transition-opacity duration-200
          bg-status-error/90 hover:bg-status-error
          text-white rounded-lg p-2
          backdrop-blur-sm
        "
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden rounded-t-lg bg-white/5">
        {project.thumbnailPath && project.thumbnailPath.length > 0 ? (
          <>
            <img
              src={convertFileSrc(project.thumbnailPath)}
              alt={project.name}
              onError={(e) => {
                console.error('Failed to load thumbnail:', project.thumbnailPath);
                e.currentTarget.style.display = 'none';
              }}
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
