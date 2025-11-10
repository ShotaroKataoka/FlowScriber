import { useState } from 'react';
import Background from './components/common/Background';
import EmptyState from './components/pages/EmptyState';
import RecordingScreen from './components/pages/RecordingScreen';
import TimelineCanvas from './components/pages/TimelineCanvas';

type View = 'empty' | 'recording' | 'timeline';

function App() {
  const [currentView, setCurrentView] = useState<View>('empty');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleRecordingStarted = () => {
    setCurrentView('recording');
  };

  const handleRecordingStop = (id: string) => {
    setSessionId(id);
    setCurrentView('timeline');
  };

  const handleProjectSelect = (id: string) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setSessionId(id);
      setCurrentView('timeline');
      setIsTransitioning(false);
    }, 200);
  };

  const handleRecordingComplete = () => {
    // Stay on timeline view
  };

  const renderView = () => {
    switch (currentView) {
      case 'empty':
        return (
          <EmptyState
            onRecordingStarted={handleRecordingStarted}
            onProjectSelect={handleProjectSelect}
          />
        );
      case 'recording':
        return <RecordingScreen onStop={handleRecordingStop} />;
      case 'timeline':
        return <TimelineCanvas sessionId={sessionId} onRecordingComplete={handleRecordingComplete} />;
    }
  };

  return (
    <>
      <Background />
      <div className={`h-screen transition-opacity duration-200 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        {renderView()}
      </div>
    </>
  );
}

export default App;
