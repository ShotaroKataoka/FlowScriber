import { useState, useEffect } from 'react';
import CommandPalette from './components/common/CommandPalette';
import EmptyState from './components/pages/EmptyState';
import TimelineCanvas from './components/pages/TimelineCanvas';
import RecordingPrep from './components/pages/RecordingPrep';
import RecordingScreen from './components/pages/RecordingScreen';
import Modal from './components/common/Modal';
import Button from './components/common/Button';
import type { Project } from './hooks/useProject';

type View = 'empty' | 'timeline' | 'prep' | 'recording';

function App() {
  const [currentView, setCurrentView] = useState<View>('empty');
  const [projects, setProjects] = useState<Project[]>([
    { id: '1', name: 'Demo Recording', createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), videoPath: '' },
    { id: '2', name: 'Tutorial Video', createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), videoPath: '' },
    { id: '3', name: 'Product Demo', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), videoPath: '' },
  ]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  // Set initial view based on projects
  useEffect(() => {
    if (projects.length > 0 && !selectedProject) {
      setSelectedProject(projects[0]);
      setCurrentView('timeline');
    } else if (projects.length === 0) {
      setCurrentView('empty');
    }
  }, []);

  // Update view when project is selected
  useEffect(() => {
    if (selectedProject && currentView === 'empty') {
      setCurrentView('timeline');
    } else if (!selectedProject && projects.length === 0) {
      setCurrentView('empty');
    }
  }, [selectedProject, projects]);

  // Keyboard shortcuts for RecordingPrep
  useEffect(() => {
    if (currentView !== 'prep') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleStartRecording();
      } else if (e.key === 'Escape') {
        handleCancelRecording();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentView]);

  const handlePrepareRecording = () => {
    if (!selectedProject) {
      // Prompt to create/select project first
      setIsNewProjectModalOpen(true);
      return;
    }
    setCurrentView('prep');
  };

  const handleStartRecording = () => {
    setCurrentView('recording');
  };

  const handleCancelRecording = () => {
    setCurrentView('timeline');
  };

  const handleStopRecording = () => {
    setCurrentView('timeline');
  };

  const handleCaptureFrame = () => {
    console.log('Capture frame');
  };

  const handleExport = () => {
    console.log('Export to PowerPoint');
  };

  const handleOpenProject = () => {
    // For now, just select the first project if available
    if (projects.length > 0) {
      setSelectedProject(projects[0]);
      setCurrentView('timeline');
    }
  };

  const handleCreateProject = () => {
    if (!newProjectName.trim()) return;
    
    const newProject: Project = {
      id: Date.now().toString(),
      name: newProjectName,
      createdAt: new Date().toISOString(),
      videoPath: '',
    };
    
    setProjects([newProject, ...projects]);
    setSelectedProject(newProject);
    setIsNewProjectModalOpen(false);
    setNewProjectName('');
    setCurrentView('timeline');
  };

  const renderView = () => {
    switch (currentView) {
      case 'empty':
        return (
          <EmptyState
            onNewProject={() => setIsNewProjectModalOpen(true)}
            onOpenProject={handleOpenProject}
          />
        );
      case 'prep':
        return (
          <RecordingPrep
            projectName={selectedProject?.name || 'Untitled'}
            onStart={handleStartRecording}
            onCancel={handleCancelRecording}
          />
        );
      case 'recording':
        return <RecordingScreen onStop={handleStopRecording} />;
      case 'timeline':
        return (
          <TimelineCanvas 
            currentProject={selectedProject}
            projects={projects}
            onProjectSelect={setSelectedProject}
            onNewProject={() => setIsNewProjectModalOpen(true)}
            onStartRecording={handlePrepareRecording}
          />
        );
    }
  };

  return (
    <CommandPalette
      projects={projects}
      currentProject={selectedProject}
      onNewRecording={handlePrepareRecording}
      onNewProject={() => setIsNewProjectModalOpen(true)}
      onProjectSelect={(project) => {
        setSelectedProject(project);
        setCurrentView('timeline');
      }}
      onCaptureFrame={handleCaptureFrame}
      onExport={handleExport}
    >
      <div className="h-screen">
        {renderView()}
        
        {/* Hint - only show on timeline */}
        {currentView === 'timeline' && (
          <div className="fixed bottom-4 right-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg px-4 py-2 text-sm text-text-secondary">
            Press <kbd className="px-2 py-1 bg-white/10 rounded mx-1">Cmd</kbd> + <kbd className="px-2 py-1 bg-white/10 rounded mx-1">K</kbd> for commands
          </div>
        )}

        {/* New Project Modal */}
        <Modal isOpen={isNewProjectModalOpen} onClose={() => setIsNewProjectModalOpen(false)}>
          <h2 className="text-2xl font-bold mb-6 text-text-primary">New Project</h2>
          <input
            type="text"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            placeholder="Project name"
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-text-primary placeholder:text-text-tertiary backdrop-blur-xl transition-all duration-300 focus:bg-white/8 focus:border-accent/50 focus:ring-2 focus:ring-accent/20 focus:outline-none mb-6"
            onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
            autoFocus
          />
          <div className="flex gap-4 justify-end">
            <Button variant="secondary" onClick={() => setIsNewProjectModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateProject} disabled={!newProjectName.trim()}>
              Create
            </Button>
          </div>
        </Modal>
      </div>
    </CommandPalette>
  );
}

export default App;
