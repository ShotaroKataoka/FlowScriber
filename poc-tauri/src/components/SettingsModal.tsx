import { useState, useEffect } from 'react';
import { X, Check, ExternalLink, Monitor, MousePointer, Keyboard } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';
import { loadSettings, saveSettings as saveSettingsToStore } from '../utils/store';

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
  onSettingsSaved?: () => void;
}

export default function SettingsModal({ isOpen, onClose, onSettingsSaved }: SettingsModalProps) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [showSaved, setShowSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load settings from Tauri Store
  useEffect(() => {
    if (isOpen) {
      loadSettings().then(stored => {
        setSettings({
          frameRate: stored.frameRate,
          quality: stored.quality,
          saveLocation: stored.saveLocation,
        });
        setIsLoading(false);
      });
    }
  }, [isOpen]);

  // Save settings to Tauri Store
  const saveSettings = async (newSettings: Settings) => {
    setSettings(newSettings);
    await saveSettingsToStore(newSettings);
    
    // Notify parent that settings changed
    onSettingsSaved?.();
    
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
    try {
      const selected = await open({
        directory: true,
        multiple: false,
        title: 'Select Save Location',
      });
      
      if (selected) {
        saveSettings({ ...settings, saveLocation: selected as string });
      }
    } catch (error) {
      console.error('Failed to open folder picker:', error);
    }
  };

  const handleResetToDefaults = async () => {
    if (confirm('Reset all settings to default values?')) {
      await saveSettings(defaultSettings);
    }
  };

  const handleOpenScreenRecordingSettings = async () => {
    try {
      await invoke('open_screen_recording_settings');
    } catch (error) {
      console.error('Failed to open settings:', error);
    }
  };

  const handleOpenAccessibilitySettings = async () => {
    try {
      await invoke('open_accessibility_settings');
    } catch (error) {
      console.error('Failed to open settings:', error);
    }
  };

  const handleOpenInputMonitoringSettings = async () => {
    try {
      await invoke('open_input_monitoring_settings');
    } catch (error) {
      console.error('Failed to open settings:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="
          fixed inset-0 z-50
          bg-black/60 backdrop-blur-sm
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
            w-full max-w-2xl max-h-[80vh]
            bg-white/5 backdrop-blur-xl
            border border-white/10
            rounded-2xl
            shadow-[0_20px_60px_-20px_rgba(0,0,0,0.5)]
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
            px-8 py-6
            border-b border-white/10
            flex items-center justify-between
          ">
            <h2 className="text-2xl font-bold text-text-primary">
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
              <X className="w-5 h-5 text-text-secondary" />
            </button>
          </div>

          {/* Content */}
          <div className="p-8 overflow-y-auto space-y-8">
            {/* Recording Section */}
            <div>
              <SectionHeader title="Recording" />
              
              <div className="space-y-6">
                {/* Frame Rate */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-text-primary">
                    Frame Rate
                  </label>
                  
                  <div className="flex gap-3">
                    {([30, 60, 120] as const).map(fps => (
                      <button
                        key={fps}
                        onClick={() => handleFrameRateChange(fps)}
                        className={`
                          group
                          flex-1 px-4 py-3
                          rounded-xl
                          border-2
                          font-medium text-sm
                          transition-all duration-[var(--duration-fast)]
                          will-change-transform
                          ${settings.frameRate === fps
                            ? 'border-accent bg-accent/10 text-accent scale-105 shadow-[0_0_24px_rgba(255,153,0,0.3)]'
                            : 'border-white/10 bg-white/5 text-text-secondary hover:border-accent/30 hover:bg-white/10 hover:scale-105 hover:shadow-[0_0_16px_rgba(255,153,0,0.1)]'
                          }
                        `}
                      >
                        {fps} fps
                      </button>
                    ))}
                  </div>
                  
                  <p className="text-xs text-text-tertiary">
                    Higher frame rate = smoother video
                  </p>
                </div>

                {/* Quality */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-text-primary">
                    Quality
                  </label>
                  
                  <div className="flex gap-3">
                    {(['high', 'medium', 'low'] as const).map(quality => (
                      <button
                        key={quality}
                        onClick={() => handleQualityChange(quality)}
                        className={`
                          group
                          flex-1 px-4 py-3
                          rounded-xl
                          border-2
                          font-medium text-sm
                          transition-all duration-[var(--duration-fast)]
                          will-change-transform
                          ${settings.quality === quality
                            ? 'border-accent bg-accent/10 text-accent scale-105 shadow-[0_0_24px_rgba(255,153,0,0.3)]'
                            : 'border-white/10 bg-white/5 text-text-secondary hover:border-accent/30 hover:bg-white/10 hover:scale-105 hover:shadow-[0_0_16px_rgba(255,153,0,0.1)]'
                          }
                        `}
                      >
                        {quality.charAt(0).toUpperCase() + quality.slice(1)}
                      </button>
                    ))}
                  </div>
                  
                  <p className="text-xs text-text-tertiary">
                    Affects file size and performance
                  </p>
                </div>
              </div>
            </div>

            {/* Storage Section */}
            <div>
              <SectionHeader title="Storage" />
              
              <div className="space-y-3">
                <label className="text-sm font-medium text-text-primary">
                  Save Location
                </label>
                
                <div className="
                  group
                  flex items-center gap-3
                  px-4 py-3
                  bg-white/5
                  border border-white/10
                  rounded-xl
                  hover:border-accent/30
                  hover:bg-white/10
                  transition-all duration-[var(--duration-fast)]
                ">
                  <span className="flex-1 text-sm text-text-secondary font-mono truncate">
                    {settings.saveLocation}
                  </span>
                  <button
                    onClick={handleChangeSaveLocation}
                    className="
                      px-4 py-2
                      bg-accent/90 hover:bg-accent
                      text-gray-900 font-semibold text-sm
                      rounded-lg
                      transition-all duration-200
                      hover:-translate-y-0.5
                      active:translate-y-0
                      shadow-[0_4px_12px_rgba(255,153,0,0.3)]
                      hover:shadow-[0_6px_16px_rgba(255,153,0,0.4)]
                    "
                  >
                    Change
                  </button>
                </div>
              </div>
            </div>

            {/* System Section */}
            <div>
              <SectionHeader title="Permissions" />
              
              <div className="space-y-3">
                {/* Screen Recording */}
                <button
                  onClick={handleOpenScreenRecordingSettings}
                  className="
                    group
                    w-full
                    flex items-center gap-3
                    px-4 py-3
                    bg-white/5 hover:bg-white/10
                    border border-white/10 hover:border-accent/30
                    rounded-xl
                    transition-all duration-[var(--duration-fast)]
                    hover:scale-[1.02]
                    active:scale-[0.98]
                    hover:shadow-[0_0_20px_rgba(255,153,0,0.1)]
                  "
                >
                  <Monitor className="w-5 h-5 text-text-tertiary group-hover:text-accent transition-colors" />
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-text-primary group-hover:text-accent transition-colors">
                      Screen Recording
                    </div>
                    <div className="text-xs text-text-tertiary mt-0.5">
                      Record your screen
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors" />
                </button>

                {/* Accessibility */}
                <button
                  onClick={handleOpenAccessibilitySettings}
                  className="
                    group
                    w-full
                    flex items-center gap-3
                    px-4 py-3
                    bg-white/5 hover:bg-white/10
                    border border-white/10 hover:border-accent/30
                    rounded-xl
                    transition-all duration-[var(--duration-fast)]
                    hover:scale-[1.02]
                    active:scale-[0.98]
                    hover:shadow-[0_0_20px_rgba(255,153,0,0.1)]
                  "
                >
                  <MousePointer className="w-5 h-5 text-text-tertiary group-hover:text-accent transition-colors" />
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-text-primary group-hover:text-accent transition-colors">
                      Accessibility
                    </div>
                    <div className="text-xs text-text-tertiary mt-0.5">
                      Capture clicks automatically
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors" />
                </button>

                {/* Input Monitoring */}
                <button
                  onClick={handleOpenInputMonitoringSettings}
                  className="
                    group
                    w-full
                    flex items-center gap-3
                    px-4 py-3
                    bg-white/5 hover:bg-white/10
                    border border-white/10 hover:border-accent/30
                    rounded-xl
                    transition-all duration-[var(--duration-fast)]
                    hover:scale-[1.02]
                    active:scale-[0.98]
                    hover:shadow-[0_0_20px_rgba(255,153,0,0.1)]
                  "
                >
                  <Keyboard className="w-5 h-5 text-text-tertiary group-hover:text-accent transition-colors" />
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-text-primary group-hover:text-accent transition-colors">
                      Input Monitoring
                    </div>
                    <div className="text-xs text-text-tertiary mt-0.5">
                      Use keyboard shortcuts
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-text-tertiary group-hover:text-accent transition-colors" />
                </button>
              </div>
            </div>

            {/* About Section */}
            <div>
              <SectionHeader title="About" />
              
              <div className="space-y-3">
                <div className="text-sm text-text-secondary">
                  FlowScriber v1.0.0
                </div>
                
                <button
                  onClick={handleResetToDefaults}
                  className="
                    w-full
                    px-4 py-3
                    bg-white/5 hover:bg-white/10
                    border border-white/10 hover:border-red-500/30
                    rounded-xl
                    text-sm font-medium text-text-secondary hover:text-red-400
                    transition-all duration-[var(--duration-fast)]
                    hover:scale-[1.02]
                    active:scale-[0.98]
                  "
                >
                  Reset to Default Settings
                </button>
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

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="
      flex items-center gap-2
      mb-4
    ">
      <div className="h-px flex-1 bg-white/10" />
      <h3 className="
        text-sm font-semibold
        text-text-tertiary
        uppercase tracking-wider
      ">
        {title}
      </h3>
      <div className="h-px flex-1 bg-white/10" />
    </div>
  );
}
