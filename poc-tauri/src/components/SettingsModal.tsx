import { useState, useEffect } from 'react';
import { X, Check, ExternalLink } from 'lucide-react';

interface Settings {
  frameRate: 30 | 60 | 120;
  quality: 'high' | 'medium' | 'low';
  saveLocation: string;
}

const defaultSettings: Settings = {
  frameRate: 60,
  quality: 'high',
  saveLocation: '~/Movies/FlowScriber',
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [showSaved, setShowSaved] = useState(false);

  // Load settings from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('flowscriber_settings');
    if (stored) {
      setSettings(JSON.parse(stored));
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = (newSettings: Settings) => {
    setSettings(newSettings);
    localStorage.setItem('flowscriber_settings', JSON.stringify(newSettings));
    
    // Show saved feedback
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  const handleFrameRateChange = (frameRate: 30 | 60 | 120) => {
    saveSettings({ ...settings, frameRate });
  };

  const handleQualityChange = (quality: 'high' | 'medium' | 'low') => {
    saveSettings({ ...settings, quality });
  };

  const handleChangeSaveLocation = async () => {
    // TODO: Integrate with Tauri dialog
    alert('Folder picker coming soon!');
  };

  const handleOpenSystemSettings = () => {
    // Open macOS System Settings > Privacy & Security > Screen Recording
    if (window.__TAURI__) {
      window.__TAURI__.shell.open('x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture');
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="
          fixed inset-0 z-50
          bg-black/70 backdrop-blur-md
          animate-in fade-in duration-200
          p-4
        "
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="
        fixed inset-0 z-50
        flex items-center justify-center
        pointer-events-none
        p-4
      ">
        <div 
          className="
            w-full max-w-xl max-h-[80vh]
            bg-black/40 backdrop-blur-2xl
            border border-white/20
            rounded-2xl
            shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]
            overflow-hidden
            animate-in slide-in-from-top-4 zoom-in-95 fade-in
            duration-300
            flex flex-col
            pointer-events-auto
          "
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="
            px-6 py-5
            border-b border-white/10
            flex items-center justify-between
          ">
            <h2 className="text-xl font-semibold text-white">
              Settings
            </h2>
            <button
              onClick={onClose}
              className="
                w-8 h-8
                rounded-lg
                hover:bg-white/10
                transition-colors duration-200
                flex items-center justify-center
              "
            >
              <X className="w-5 h-5 text-white/60" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto space-y-6">
            {/* Recording Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-white/60 uppercase tracking-wide">
                Recording
              </h3>
              
              {/* Frame Rate */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-white">
                  Frame Rate
                </label>
                
                <div className="
                  inline-flex
                  bg-white/5
                  border border-white/10
                  rounded-lg
                  p-1
                ">
                  {([30, 60, 120] as const).map(fps => (
                    <button
                      key={fps}
                      onClick={() => handleFrameRateChange(fps)}
                      className={`
                        px-4 py-2
                        rounded-md
                        text-sm font-medium
                        transition-all duration-200
                        ${settings.frameRate === fps
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-white/60 hover:text-white'
                        }
                      `}
                    >
                      {fps} fps
                    </button>
                  ))}
                </div>
                
                <p className="text-xs text-white/40">
                  Higher frame rate = smoother video
                </p>
              </div>

              {/* Quality */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-white">
                  Quality
                </label>
                
                <div className="
                  inline-flex
                  bg-white/5
                  border border-white/10
                  rounded-lg
                  p-1
                ">
                  {(['high', 'medium', 'low'] as const).map(quality => (
                    <button
                      key={quality}
                      onClick={() => handleQualityChange(quality)}
                      className={`
                        px-4 py-2
                        rounded-md
                        text-sm font-medium
                        transition-all duration-200
                        ${settings.quality === quality
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-white/60 hover:text-white'
                        }
                      `}
                    >
                      {quality.charAt(0).toUpperCase() + quality.slice(1)}
                    </button>
                  ))}
                </div>
                
                <p className="text-xs text-white/40">
                  Affects file size and performance
                </p>
              </div>
            </div>

            {/* Storage Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-white/60 uppercase tracking-wide">
                Storage
              </h3>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-white">
                  Save Location
                </label>
                
                <div className="
                  flex items-center gap-3
                  px-4 py-3
                  bg-white/5
                  border border-white/10
                  rounded-lg
                ">
                  <span className="flex-1 text-sm text-white/60 font-mono truncate">
                    {settings.saveLocation}
                  </span>
                  <button
                    onClick={handleChangeSaveLocation}
                    className="
                      px-3 py-1.5
                      bg-white/10 hover:bg-white/20
                      text-white text-sm font-medium
                      rounded-md
                      transition-colors duration-200
                    "
                  >
                    Change
                  </button>
                </div>
              </div>
            </div>

            {/* System Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-white/60 uppercase tracking-wide">
                System
              </h3>
              
              <button
                onClick={handleOpenSystemSettings}
                className="
                  w-full
                  flex items-center justify-between
                  px-4 py-3
                  bg-white/5 hover:bg-white/10
                  border border-white/10
                  rounded-lg
                  transition-colors duration-200
                "
              >
                <div className="text-left">
                  <div className="text-sm font-medium text-white">
                    Screen Recording Permissions
                  </div>
                  <div className="text-xs text-white/40 mt-0.5">
                    Open System Settings
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-white/40" />
              </button>
            </div>

            {/* About Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-white/60 uppercase tracking-wide">
                About
              </h3>
              
              <div className="text-sm text-white/60">
                FlowScriber v1.0.0
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Save Feedback */}
      {showSaved && (
        <div className="
          fixed top-20 right-8 z-[60]
          px-4 py-2
          bg-status-success/20
          border border-status-success/40
          rounded-lg
          flex items-center gap-2
          animate-in slide-in-from-right-5 fade-in
          duration-300
        ">
          <Check className="w-4 h-4 text-status-success" />
          <span className="text-sm text-status-success font-medium">
            Saved
          </span>
        </div>
      )}
    </>
  );
}
