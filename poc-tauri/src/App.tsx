import { useState, useMemo, useEffect, useCallback } from 'react';
import Background from './components/common/Background';
import EmptyState from './components/pages/EmptyState';
import RecordingScreen from './components/pages/RecordingScreen';
import TimelineCanvas from './components/pages/TimelineCanvas';
import { CommandPalette } from './components/CommandPalette/CommandPalette';
import { createCommands } from './components/CommandPalette/commands';
import Onboarding from './components/onboarding/Onboarding';
import SettingsModal from './components/SettingsModal';
import { getSetting, setSetting } from './utils/store';

type View = 'empty' | 'recording' | 'timeline';

function App() {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true);
  const [currentView, setCurrentView] = useState<View>('empty');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [onSettingsSaved, setOnSettingsSaved] = useState<(() => void) | null>(null);
  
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

  // Global shortcuts (⌘/ and ⌘,)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ⌘/ or Ctrl+/ - Help
      if (e.key === '/' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setShowHelp(true);
      }
      // ⌘, or Ctrl+, - Settings
      if (e.key === ',' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setShowSettings(true);
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Global shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ⌘/ or Ctrl+/ - Help
      if (e.key === '/' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setShowHelp(true);
      }
      // ⌘, or Ctrl+, - Settings
      if (e.key === ',' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        alert('Settings feature coming soon!');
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
    () => setShowSettings(true),
    // onOpenHelp
    () => setShowHelp(true)
  ), [commandCallbacks]);

  const renderView = () => {
    switch (currentView) {
      case 'empty':
        return (
          <EmptyState
            onRecordingStarted={handleRecordingStarted}
            onProjectSelect={handleProjectSelect}
            onRefreshProjects={handleRefreshProjects}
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
      
      {/* Settings Modal */}
      <SettingsModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSettingsSaved={() => onSettingsSaved?.()}
      />
      
      {/* Help Modal */}
      {showHelp && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4"
          onClick={() => setShowHelp(false)}
        >
          <div 
            className="
              w-full max-w-2xl
              max-h-[80vh]
              bg-white/5 backdrop-blur-xl
              border border-white/10
              rounded-2xl
              shadow-[0_20px_60px_-20px_rgba(0,0,0,0.5)]
              overflow-hidden
              animate-in slide-in-from-top-4 zoom-in-95 fade-in
              duration-300
              flex flex-col
            "
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8 overflow-y-auto">
              <h2 className="text-2xl font-bold text-text-primary mb-6">Keyboard Shortcuts</h2>
              
              <div className="space-y-6">
              {/* Global */}
              <div>
                <h3 className="text-sm font-semibold text-text-tertiary uppercase tracking-wider mb-3">Global</h3>
                <div className="space-y-2">
                  <ShortcutRow label="Command Palette" shortcut="⌘K" />
                  <ShortcutRow label="Settings" shortcut="⌘," />
                  <ShortcutRow label="Help" shortcut="⌘/" />
                </div>
              </div>
              
              {/* Empty State */}
              <div>
                <h3 className="text-sm font-semibold text-text-tertiary uppercase tracking-wider mb-3">Projects</h3>
                <div className="space-y-2">
                  <ShortcutRow label="Start Recording" shortcut="⌘N" />
                  <ShortcutRow label="Search Projects" shortcut="⌘F" />
                </div>
              </div>
              
              {/* Timeline */}
              <div>
                <h3 className="text-sm font-semibold text-text-tertiary uppercase tracking-wider mb-3">Timeline</h3>
                <div className="space-y-2">
                  <ShortcutRow label="Play/Pause" shortcut="Space" />
                  <ShortcutRow label="Capture Frame" shortcut="C" />
                  <ShortcutRow label="Export to PowerPoint" shortcut="⌘E" />
                  <ShortcutRow label="Delete Frame" shortcut="Delete" />
                  <ShortcutRow label="Next Frame" shortcut="↓" />
                  <ShortcutRow label="Previous Frame" shortcut="↑" />
                  <ShortcutRow label="Adjust -0.1s" shortcut="←" />
                  <ShortcutRow label="Adjust +0.1s" shortcut="→" />
                </div>
              </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-white/10">
              <button
                onClick={() => setShowHelp(false)}
                className="
                  w-full
                  px-6 py-3
                  bg-accent hover:bg-accent-hover
                  text-gray-900 font-semibold
                  rounded-xl
                  transition-all duration-200
                  hover:-translate-y-0.5
                  active:translate-y-0
                "
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}
      
      <div className={`h-screen transition-opacity duration-200 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        {renderView()}
      </div>
    </>
  );
}

function ShortcutRow({ label, shortcut }: { label: string; shortcut: string }) {
  return (
    <div className="flex items-center justify-between py-2 px-4 rounded-lg hover:bg-white/5 transition-colors">
      <span className="text-text-primary text-sm">{label}</span>
      <kbd className="
        px-3 py-1.5
        text-sm font-mono
        text-text-secondary
        bg-white/5
        border border-white/10
        rounded-md
      ">
        {shortcut}
      </kbd>
    </div>
  );
}

export default App;
