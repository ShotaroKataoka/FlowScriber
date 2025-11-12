import { useState, useEffect, useMemo } from 'react';
import { invoke } from '@tauri-apps/api/core';
import Fuse from 'fuse.js';
import type { Project } from '../types/project';
import { formatDate, formatDateTime } from '@/shared/utils/format';

interface ProjectWithFormattedDate extends Project {
  formattedDate: string;
  formattedDateTime: string;
}

export function useProjects(searchQuery?: string, limit?: number) {
  const [projects, setProjects] = useState<ProjectWithFormattedDate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await invoke<Project[]>('list_projects');
      
      // Add formatted date fields for search
      const projectsWithFormattedDate = result.map(p => ({
        ...p,
        formattedDate: formatDate(p.createdAt),
        formattedDateTime: formatDateTime(p.createdAt),
      }));
      
      setProjects(projectsWithFormattedDate);
    } catch (err) {
      setError(err as string);
      console.error('Failed to load projects:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteProject = async (sessionId: string) => {
    try {
      await invoke('delete_project', { sessionId });
      await loadProjects();
    } catch (err) {
      setError(err as string);
      console.error('Failed to delete project:', err);
      throw err;
    }
  };

  const renameProject = async (sessionId: string, newName: string) => {
    try {
      await invoke('rename_project', { sessionId, newName });
      // Update local state immediately
      setProjects(prev =>
        prev.map(p =>
          p.sessionId === sessionId ? { ...p, name: newName } : p
        )
      );
    } catch (err) {
      setError(err as string);
      console.error('Failed to rename project:', err);
      throw err;
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  // Fuzzy search with fuse.js
  const filteredProjects = useMemo(() => {
    let result = projects;

    // Apply fuzzy search if query exists
    if (searchQuery && searchQuery.trim() !== '') {
      const fuse = new Fuse(projects, {
        keys: [
          { name: 'name', weight: 0.7 },
          { name: 'formattedDate', weight: 0.2 },
          { name: 'formattedDateTime', weight: 0.1 },
        ],
        threshold: 0.4,
        ignoreLocation: true,
        minMatchCharLength: 2,
      });

      result = fuse.search(searchQuery).map(r => r.item);
    }

    // Apply limit if specified
    if (limit && limit > 0) {
      result = result.slice(0, limit);
    }

    return result;
  }, [projects, searchQuery, limit]);

  return {
    projects: filteredProjects,
    totalProjects: projects.length,
    isLoading,
    error,
    refresh: loadProjects,
    deleteProject,
    renameProject,
  };
}
