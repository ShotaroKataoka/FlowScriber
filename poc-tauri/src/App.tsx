import { useState } from 'react';
import Background from './components/common/Background';
import EmptyState from './components/pages/EmptyState';
import RecordingScreen from './components/pages/RecordingScreen';
import TimelineCanvas from './components/pages/TimelineCanvas';

type View = 'empty' | 'recording' | 'timeline';

function App() {
  const [currentView, setCurrentView] = useState<View>('empty');
  const [sessionId, setSessionId] = useState<string | null>(null);

  const handleRecordingStarted = () => {
    setCurrentView('recording');
  };

  const handleRecordingStop = (id: string) => {
    setSessionId(id);
    setCurrentView('timeline');
  };

  const handleProjectSelect = (id: string) => {
    setSessionId(id);
    setCurrentView('timeline');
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
      <div className="h-screen">
        {renderView()}
      </div>
    </>
  );
}

export default App;
