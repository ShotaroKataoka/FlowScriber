import { useState } from 'react';

export interface Project {
  id: string;
  name: string;
  createdAt: string;
  videoPath: string;
}

export function useProject() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return {
    selectedProject,
    setSelectedProject,
  };
}
