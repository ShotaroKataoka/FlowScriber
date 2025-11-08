import { useState } from 'react';
import Button from '../common/Button';
import Card from '../common/Card';
import Modal from '../common/Modal';
import type { Project } from '../../hooks/useProject';

interface ProjectsPageProps {
  onProjectSelect: (project: Project) => void;
}

export default function ProjectsPage({ onProjectSelect }: ProjectsPageProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projects] = useState<Project[]>([]);

  const handleCreateProject = () => {
    if (!projectName.trim()) return;
    
    const newProject: Project = {
      id: Date.now().toString(),
      name: projectName,
      createdAt: new Date().toISOString(),
      videoPath: '',
    };
    
    onProjectSelect(newProject);
    setIsModalOpen(false);
    setProjectName('');
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Projects</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          + 新規プロジェクト
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {projects.map((project) => (
          <Card 
            key={project.id}
            hover
            onClick={() => onProjectSelect(project)}
            className="p-6"
          >
            <div className="aspect-video bg-bg-tertiary rounded mb-4" />
            <h3 className="text-lg font-medium mb-2">{project.name}</h3>
            <p className="text-text-secondary text-sm">
              {new Date(project.createdAt).toLocaleDateString()}
            </p>
          </Card>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <h2 className="text-2xl font-bold mb-6">新規プロジェクト</h2>
        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="プロジェクト名"
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-text-primary mb-6"
          onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
        />
        <div className="flex gap-4 justify-end">
          <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
            キャンセル
          </Button>
          <Button onClick={handleCreateProject}>
            作成
          </Button>
        </div>
      </Modal>
    </div>
  );
}
