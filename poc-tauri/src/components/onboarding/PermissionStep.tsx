import { Monitor, MousePointer, Keyboard, ExternalLink, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import ProgressDots from './ProgressDots';

type PermissionType = 'screen_recording' | 'accessibility' | 'input_monitoring';

interface PermissionStepProps {
  type: PermissionType;
  onNext: () => void;
  onSkip?: () => void;
}

const permissionConfig = {
  screen_recording: {
    icon: Monitor,
    title: 'Screen Recording',
    description: 'We need this to capture your screen. Don\'t worry, you control when we record.',
    command: 'open_screen_recording_settings',
    step: 1,
  },
  accessibility: {
    icon: MousePointer,
    title: 'Accessibility',
    description: 'This lets us capture clicks automatically. So you don\'t have to pause recording.',
    command: 'open_accessibility_settings',
    step: 2,
  },
  input_monitoring: {
    icon: Keyboard,
    title: 'Input Monitoring',
    description: 'Use Cmd+K shortcuts to control recording. Hands-free control while you work.',
    command: 'open_input_monitoring_settings',
    step: 3,
  },
};

export default function PermissionStep({ type, onNext, onSkip }: PermissionStepProps) {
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

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    } else {
      onNext();
    }
  };

  return (
    <div className="onboarding-step">
      <ProgressDots total={5} current={config.step} />
      
      <div className="permission-icon">
        <Icon size={64} strokeWidth={1.5} />
      </div>
      
      <h2 className="permission-title">{config.title}</h2>
      
      <p className="permission-description">
        {config.description}
      </p>
      
      <button
        onClick={handleOpenSettings}
        className="cta-button"
        disabled={isOpening}
      >
        <ExternalLink size={18} strokeWidth={2.5} />
        Open Settings
      </button>
      
      <button className="cta-button secondary" onClick={onNext}>
        I've enabled the permission
        <ArrowRight size={18} strokeWidth={2.5} />
      </button>
      
      <button className="skip-link" onClick={handleSkip}>
        I'll do this later
      </button>
    </div>
  );
}
