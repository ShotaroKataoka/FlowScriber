import { useState } from 'react';
import CommandPalette from './components/common/CommandPalette';
import TimelineCanvas from './components/pages/TimelineCanvas';
import ProjectsPage from './components/pages/ProjectsPage';
import type { Project } from './hooks/useProject';

function App() {
  const [currentView, setCurrentView] = useState<'projects' | 'timeline'>('timeline');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const handleProjectSelect = (project: Project) => {
    setSelectedProject(project);
    setCurrentView('timeline');
  };

  const handleNewRecording = () => {
    console.log('New recording');
  };

  const handleOpenProject = () => {
    setCurrentView('projects');
  };

  const handleCaptureFrame = () => {
    console.log('Capture frame');
  };

  const handleExport = () => {
    console.log('Export to PowerPoint');
  };

  return (
    <CommandPalette
      onNewRecording={handleNewRecording}
      onOpenProject={handleOpenProject}
      onCaptureFrame={handleCaptureFrame}
      onExport={handleExport}
    >
      <div className="h-screen">
        {currentView === 'projects' ? (
          <ProjectsPage onProjectSelect={handleProjectSelect} />
        ) : (
          <TimelineCanvas />
        )}
        
        {/* Hint */}
        <div className="fixed bottom-4 right-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg px-4 py-2 text-sm text-text-secondary">
          Press <kbd className="px-2 py-1 bg-white/10 rounded mx-1">Cmd</kbd> + <kbd className="px-2 py-1 bg-white/10 rounded mx-1">K</kbd> for commands
        </div>
      </div>
    </CommandPalette>
  );
}

export default App;
