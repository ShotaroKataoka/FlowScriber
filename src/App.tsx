import { useState, useMemo, useEffect, useCallback } from 'react';
import { listen } from '@tauri-apps/api/event';
import Background from '@/shared/components/layout/Background';
import EmptyState from '@/features/recording/components/EmptyState';
import RecordingScreen from '@/features/recording/components/RecordingScreen';
import TimelineCanvas from '@/features/timeline/components/TimelineCanvas';
import { CommandPalette } from '@/features/command-palette/components/CommandPalette';
import CommandPaletteHint from '@/shared/components/ui/CommandPaletteHint';
import { SearchProjectsModal } from '@/features/projects/components/SearchProjectsModal';
import { createCommands } from '@/features/command-palette/commands';
import Onboarding from '@/features/onboarding/components/Onboarding';
import SettingsModal from '@/features/settings/components/SettingsModal';
import { getSetting } from '@/shared/utils/store';

type View = 'empty' | 'recording' | 'timeline';

function App() {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true);
  const [currentView, setCurrentView] = useState<View>('empty');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSearchProjects, setShowSearchProjects] = useState(false);
  const [onSettingsSaved, setOnSettingsSaved] = useState<(() => void) | null>(null);
  const [clickCount, setClickCount] = useState(0);
  
  // Global click event listener (registered once)
  useEffect(() => {
    let unlisten: (() => void) | undefined;

    listen<{ click_count: number }>('click-detected', (event) => {
      setClickCount(event.payload.click_count);
    }).then((fn) => {
      unlisten = fn;
    });

    return () => {
      unlisten?.();
    };
  }, []);
  
  // Stable callback to prevent infinite loop
  const handleRefreshProjects = useCallback((refresh: () => Promise<void>) => {
    setOnSettingsSaved(() => refresh);
  }, []);
  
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
    getSetting('onboarding_completed').then(completed => {
      setShowOnboarding(!completed);
      setIsCheckingOnboarding(false);
    });
  }, []);

  // Global shortcuts (⌘,)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ⌘, or Ctrl+, - Settings (toggle)
      if (e.key === ',' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setShowSettings(prev => !prev);
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem('onboarding_completed', 'true');
    localStorage.setItem('permissions_granted_at', new Date().toISOString());
    setShowOnboarding(false);
  };

  const handleViewTutorial = () => {
    setShowSettings(false);
    setShowOnboarding(true);
  };

  const handleRecordingStarted = () => {
    setClickCount(0); // Reset click count for new recording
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
    // onRewind
    () => {}, // Implemented in TimelineCanvas
    // onForward
    () => {}, // Implemented in TimelineCanvas
    // onOpenSettings
    () => setShowSettings(true),
    // onSearchProjects
    () => setShowSearchProjects(true)
  ), [commandCallbacks]);

  const renderView = () => {
    switch (currentView) {
      case 'empty':
        return (
          <EmptyState
            onRecordingStarted={handleRecordingStarted}
            onProjectSelect={handleProjectSelect}
            onRefreshProjects={handleRefreshProjects}
            onViewAllProjects={() => setShowSearchProjects(true)}
          />
        );
      case 'recording':
        return <RecordingScreen onStop={handleRecordingStop} clickCount={clickCount} />;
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
      <CommandPaletteHint />
      
      {/* Settings Modal */}
      <SettingsModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSettingsSaved={() => onSettingsSaved?.()}
        onViewTutorial={handleViewTutorial}
      />
      
      {/* Search Projects Modal */}
      <SearchProjectsModal
        isOpen={showSearchProjects}
        onClose={() => {
          setShowSearchProjects(false);
          onSettingsSaved?.(); // Refresh projects when closing modal
        }}
        onProjectSelect={handleProjectSelect}
      />
      
      <div className={`h-screen transition-opacity duration-200 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        {renderView()}
      </div>
    </>
  );
}

export default App;
