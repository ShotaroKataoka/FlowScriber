import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { Project } from '../types/project';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search & Sort
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'frames'>('date');

  const loadProjects = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await invoke<Project[]>('list_projects');
      setProjects(result);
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
      await loadProjects(); // Refresh list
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

  // Filter by search query
  const filteredBySearch = projects.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sort
  const filteredProjects = [...filteredBySearch].sort((a, b) => {
    if (sortBy === 'date') {
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    }
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    }
    // frames
    return b.frameCount - a.frameCount;
  });

  return {
    projects: filteredProjects,
    isLoading,
    error,
    refresh: loadProjects,
    deleteProject,
    renameProject,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
  };
}
