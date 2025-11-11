import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { Project } from '../types/project';

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search
  const [searchQuery, setSearchQuery] = useState('');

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

  // Sort by date (newest first)
  const filteredProjects = [...filteredBySearch].sort((a, b) => {
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });

  return {
    projects: filteredProjects,
    totalProjects: projects.length, // 検索前の全プロジェクト数
    isLoading,
    error,
    refresh: loadProjects,
    deleteProject,
    renameProject,
    searchQuery,
    setSearchQuery,
  };
}
