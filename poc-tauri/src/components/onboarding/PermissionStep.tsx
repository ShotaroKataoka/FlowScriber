import { Monitor, MousePointer, Keyboard, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import Button from '../common/Button';

type PermissionType = 'screen_recording' | 'accessibility' | 'input_monitoring';

interface PermissionStepProps {
  type: PermissionType;
  onNext: () => void;
  onCelebrate?: () => void;
}

const permissionConfig = {
  screen_recording: {
    icon: Monitor,
    title: 'Screen Recording',
    benefit: 'Record your screen to create step-by-step tutorials',
    command: 'open_screen_recording_settings',
  },
  accessibility: {
    icon: MousePointer,
    title: 'Accessibility',
    benefit: 'Capture clicks automatically, so you don\'t have to pause recording',
    command: 'open_accessibility_settings',
  },
  input_monitoring: {
    icon: Keyboard,
    title: 'Input Monitoring',
    benefit: 'Use Cmd+K shortcuts to control recording hands-free',
    command: 'open_input_monitoring_settings',
  },
};

export default function PermissionStep({ type, onNext, onCelebrate }: PermissionStepProps) {
  const [isOpening, setIsOpening] = useState(false);
  const config = permissionConfig[type];
  const Icon = config.icon;

  const handleOpenSettings = async () => {
    setIsOpening(true);
    try {
      await invoke(config.command);
    } catch (error) {
      console.error('Failed to open settings:', error);
    } finally {
      setIsOpening(false);
    }
  };

  return (
    <div className="onboarding-step fade-in">
      <div className="permission-icon-large hover-float">
        <Icon size={80} strokeWidth={1.5} />
      </div>
      
      <h2 className="step-title-xl">{config.title}</h2>
      
      <p className="step-benefit">
        {config.benefit}
      </p>
      
      <div className="permission-manual-setup">
        <button
          onClick={handleOpenSettings}
          className="settings-link-button"
          disabled={isOpening}
        >
          <ExternalLink size={18} />
          Open System Preferences
        </button>
        
        <p className="setup-instruction">
          Enable <strong>{config.title}</strong> permission for FlowScriber
        </p>
      </div>
      
      <Button
        onClick={() => {
          onCelebrate?.();
          setTimeout(onNext, 300);
        }}
        className="step-button-large button-3d"
      >
        I've enabled the permission →
      </Button>
    </div>
  );
}
