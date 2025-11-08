import AppLayout from './components/layout/AppLayout';
import ProjectsPage from './components/pages/ProjectsPage';
import RecordPage from './components/pages/RecordPage';
import SelectPage from './components/pages/SelectPage';
import ExportPage from './components/pages/ExportPage';
import { useNavigation } from './hooks/useNavigation';
import { useProject } from './hooks/useProject';

export default function App() {
  const { currentPage, setCurrentPage } = useNavigation();
  const { selectedProject, setSelectedProject } = useProject();

  const renderPage = () => {
    switch (currentPage) {
      case 'projects':
        return (
          <ProjectsPage 
            onProjectSelect={(project) => {
              setSelectedProject(project);
              setCurrentPage('record');
            }}
          />
        );
      case 'record':
        return (
          <RecordPage 
            onStop={() => setCurrentPage('select')}
          />
        );
      case 'select':
        return (
          <SelectPage 
            videoPath={selectedProject?.videoPath || ''}
          />
        );
      case 'export':
        return <ExportPage />;
      default:
        return null;
    }
  };

  return (
    <AppLayout
      currentPage={currentPage}
      onPageChange={setCurrentPage}
      hasSelectedProject={!!selectedProject}
    >
      {renderPage()}
    </AppLayout>
  );
}
