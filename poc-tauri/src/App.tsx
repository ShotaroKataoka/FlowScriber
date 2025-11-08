import { useState } from 'react';
import Background from './components/common/Background';
import EmptyState from './components/pages/EmptyState';
import RecordingScreen from './components/pages/RecordingScreen';
import TimelineCanvas from './components/pages/TimelineCanvas';

type View = 'empty' | 'recording' | 'timeline';

function App() {
  const [currentView, setCurrentView] = useState<View>('empty');

  const handleRecordingStarted = () => {
    setCurrentView('recording');
  };

  const handleRecordingStop = () => {
    setCurrentView('timeline');
  };

  const handleRecordingComplete = () => {
    // Stay on timeline view
  };

  const renderView = () => {
    switch (currentView) {
      case 'empty':
        return <EmptyState onRecordingStarted={handleRecordingStarted} />;
      case 'recording':
        return <RecordingScreen onStop={handleRecordingStop} />;
      case 'timeline':
        return <TimelineCanvas onRecordingComplete={handleRecordingComplete} />;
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
