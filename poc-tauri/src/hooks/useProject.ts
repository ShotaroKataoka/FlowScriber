import { useState } from 'react';

interface Project {
  id: string;
  name: string;
  createdAt: string;
  videoPath: string;
}

export type { Project };

export function useProject() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return {
    selectedProject,
    setSelectedProject,
  };
}
