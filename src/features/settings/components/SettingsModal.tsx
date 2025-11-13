import { useState, useEffect } from 'react';
import { X, Check, ExternalLink, Monitor, MousePointer, Keyboard, Circle } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';
import { loadSettings, saveSettings as saveSettingsToStore } from '@/shared/utils/store';

interface Settings {
  saveLocation: string;
  includeExternalClicks: boolean;
}

const defaultSettings: Settings = {
  saveLocation: '~/Movies/FlowScriber',
  includeExternalClicks: false,
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsSaved?: () => void;
  onViewTutorial?: () => void;
}

export default function SettingsModal({ isOpen, onClose, onSettingsSaved, onViewTutorial }: SettingsModalProps) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [showSaved, setShowSaved] = useState(false);

  // Load settings from Tauri Store
  useEffect(() => {
    if (isOpen) {
      loadSettings().then(stored => {
        setSettings({
          saveLocation: stored.saveLocation,
          includeExternalClicks: stored.includeExternalClicks,
        });
      });
    }
  }, [isOpen]);

  // Save settings to Tauri Store
  const saveSettings = async (newSettings: Settings) => {
    setSettings(newSettings);
    await saveSettingsToStore(newSettings);
    
    // Update backend base_dir
    try {
      await invoke('update_base_dir', { newPath: newSettings.saveLocation });
    } catch (error) {
      console.error('Failed to update base_dir:', error);
    }
    
    // Notify parent that settings changed
    onSettingsSaved?.();
    
    // Show saved feedback
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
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
              
              <div className="space-y-3">
                <div className="
                  group
                  flex items-center justify-between gap-4
                  px-4 py-3
                  bg-white/5
                  border border-white/10
                  rounded-xl
                  hover:border-accent/30
                  hover:bg-white/10
                  transition-all duration-[var(--duration-fast)]
                ">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-text-primary">
                      Include External Display Clicks
                    </div>
                    <div className="text-xs text-text-tertiary mt-1">
                      Generate frames from clicks outside the recording display
                    </div>
                  </div>
                  
                  {/* Toggle Switch */}
                  <button
                    onClick={() => saveSettings({ ...settings, includeExternalClicks: !settings.includeExternalClicks })}
                    className={`
                      relative
                      w-12 h-6
                      rounded-full
                      transition-all duration-300
                      ${settings.includeExternalClicks 
                        ? 'bg-accent shadow-[0_0_12px_rgba(255,153,0,0.4)]' 
                        : 'bg-white/10'
                      }
                    `}
                  >
                    <div className={`
                      absolute top-0.5 left-0.5
                      w-5 h-5
                      bg-white
                      rounded-full
                      transition-all duration-300
                      shadow-lg
                      ${settings.includeExternalClicks ? 'translate-x-6' : 'translate-x-0'}
                    `} />
                  </button>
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

            {/* Help Section */}
            <div>
              <SectionHeader title="Help" />
              
              <div className="space-y-3">
                <button
                  onClick={() => {
                    onClose();
                    onViewTutorial?.();
                  }}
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
                  <Circle className="w-5 h-5 text-text-tertiary group-hover:text-accent transition-colors" />
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-text-primary group-hover:text-accent transition-colors">
                      View Tutorial
                    </div>
                    <div className="text-xs text-text-tertiary mt-0.5">
                      Replay the onboarding tutorial
                    </div>
                  </div>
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
