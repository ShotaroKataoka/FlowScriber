import { useState } from 'react';
import { Plus } from 'lucide-react';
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
    <div className="p-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Projects</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-5 h-5 inline mr-2" />
          新規プロジェクト
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-96">
          <div className="text-6xl mb-4">📹</div>
          <h2 className="text-2xl font-semibold mb-2 text-text-primary">プロジェクトがありません</h2>
          <p className="text-text-secondary mb-6">新しいプロジェクトを作成して始めましょう</p>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-5 h-5 inline mr-2" />
            最初のプロジェクトを作成
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {projects.map((project) => (
            <Card 
              key={project.id}
              hover
              onClick={() => onProjectSelect(project)}
              className="p-6"
            >
              <div className="aspect-video bg-gradient-to-br from-bg-gradient-1 to-bg-gradient-2 rounded-lg mb-4 flex items-center justify-center">
                <span className="text-4xl">📹</span>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-text-primary">{project.name}</h3>
              <p className="text-text-secondary text-sm">
                {new Date(project.createdAt).toLocaleDateString('ja-JP')}
              </p>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <h2 className="text-2xl font-bold mb-6 text-text-primary">新規プロジェクト</h2>
        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="プロジェクト名を入力"
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-text-primary placeholder:text-text-tertiary backdrop-blur-xl transition-all duration-300 focus:bg-white/8 focus:border-accent/50 focus:ring-2 focus:ring-accent/20 focus:outline-none mb-6"
          onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
          autoFocus
        />
        <div className="flex gap-4 justify-end">
          <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
            キャンセル
          </Button>
          <Button onClick={handleCreateProject} disabled={!projectName.trim()}>
            作成
          </Button>
        </div>
      </Modal>
    </div>
  );
}
