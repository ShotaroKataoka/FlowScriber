import { useState, useMemo, useEffect } from 'react';
import Background from './components/common/Background';
import EmptyState from './components/pages/EmptyState';
import RecordingScreen from './components/pages/RecordingScreen';
import TimelineCanvas from './components/pages/TimelineCanvas';
import { CommandPalette } from './components/CommandPalette/CommandPalette';
import { createCommands } from './components/CommandPalette/commands';
import Onboarding from './components/onboarding/Onboarding';

type View = 'empty' | 'recording' | 'timeline';

function App() {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true);
  const [currentView, setCurrentView] = useState<View>('empty');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // Command callbacks from child components
  const [commandCallbacks, setCommandCallbacks] = useState<{
    onCaptureFrame?: () => void;
    onExport?: () => void;
    onPlayPause?: () => void;
    onDeleteFrame?: () => void;
    onNextFrame?: () => void;
    onPrevFrame?: () => void;
  }>({});

  // Check if onboarding is needed
  useEffect(() => {
    const onboardingCompleted = localStorage.getItem('onboarding_completed');
    setShowOnboarding(!onboardingCompleted);
    setIsCheckingOnboarding(false);
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem('onboarding_completed', 'true');
    localStorage.setItem('permissions_granted_at', new Date().toISOString());
    setShowOnboarding(false);
  };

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

  const handleBackToProjects = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setSessionId(null);
      setCurrentView('empty');
      setIsTransitioning(false);
    }, 200);
  };

  // Command handlers
  const commands = useMemo(() => createCommands(
    // onStartRecording
    () => setCurrentView('recording'),
    // onStopRecording - trigger Space key
    () => {
      const event = new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true });
      document.dispatchEvent(event);
    },
    // onExport
    () => commandCallbacks.onExport?.(),
    // onCaptureFrame
    () => commandCallbacks.onCaptureFrame?.(),
    // onPlayPause
    () => commandCallbacks.onPlayPause?.(),
    // onDeleteFrame
    () => commandCallbacks.onDeleteFrame?.(),
    // onNextFrame
    () => commandCallbacks.onNextFrame?.(),
    // onPrevFrame
    () => commandCallbacks.onPrevFrame?.(),
    // onOpenSettings
    () => console.log('Settings'),
    // onOpenHelp
    () => console.log('Help')
  ), [commandCallbacks]);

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
        return <TimelineCanvas 
          sessionId={sessionId} 
          onRecordingComplete={handleRecordingComplete}
          onBack={handleBackToProjects}
          setCommandCallbacks={setCommandCallbacks}
        />;
    }
  };

  // Show loading while checking onboarding status
  if (isCheckingOnboarding) {
    return null;
  }

  // Show onboarding if not completed
  if (showOnboarding) {
    return (
      <>
        <Background />
        <Onboarding onComplete={handleOnboardingComplete} />
      </>
    );
  }

  return (
    <>
      <Background />
      <CommandPalette commands={commands} screen={currentView} />
      <div className={`h-screen transition-opacity duration-200 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        {renderView()}
      </div>
    </>
  );
}

export default App;
