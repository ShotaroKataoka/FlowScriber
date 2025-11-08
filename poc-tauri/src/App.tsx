import { useState } from 'react';
import Background from './components/common/Background';
import EmptyState from './components/pages/EmptyState';
import TimelineCanvas from './components/pages/TimelineCanvas';

type View = 'empty' | 'timeline';

function App() {
  const [currentView, setCurrentView] = useState<View>('empty');

  const handleRecordingStarted = () => {
    setCurrentView('timeline');
  };

  const handleRecordingComplete = () => {
    // Stay on timeline view
  };

  const renderView = () => {
    switch (currentView) {
      case 'empty':
        return <EmptyState onRecordingStarted={handleRecordingStarted} />;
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
