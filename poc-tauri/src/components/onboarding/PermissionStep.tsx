import { Monitor, MousePointer, Keyboard, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import ProgressDots from './ProgressDots';

type PermissionType = 'screen_recording' | 'accessibility' | 'input_monitoring';

interface PermissionStepProps {
  type: PermissionType;
  onNext: () => void;
  onCelebrate?: () => void;
  onSkip?: () => void;
}

const permissionConfig = {
  screen_recording: {
    icon: Monitor,
    title: 'Screen Recording',
    benefit: 'We need this to capture your screen.',
    detail: 'Don\'t worry, you control when we record.',
    command: 'open_screen_recording_settings',
    step: 1,
  },
  accessibility: {
    icon: MousePointer,
    title: 'Accessibility',
    benefit: 'This lets us capture clicks automatically.',
    detail: 'So you don\'t have to pause recording.',
    command: 'open_accessibility_settings',
    step: 2,
  },
  input_monitoring: {
    icon: Keyboard,
    title: 'Input Monitoring',
    benefit: 'Use Cmd+K shortcuts to control recording.',
    detail: 'Hands-free control while you work.',
    command: 'open_input_monitoring_settings',
    step: 3,
  },
};

export default function PermissionStep({ type, onNext, onCelebrate, onSkip }: PermissionStepProps) {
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

  const handleNext = () => {
    onCelebrate?.();
    setTimeout(onNext, 300);
  };

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    } else {
      onNext();
    }
  };

  return (
    <div className="onboarding-step fade-in">
      <ProgressDots total={5} current={config.step} />
      
      <div className="permission-icon-large hover-float">
        <Icon size={80} strokeWidth={1.5} />
      </div>
      
      <h2 className="gradient-title">{config.title}</h2>
      
      <p className="friendly-text">
        {config.benefit}<br />
        {config.detail}
      </p>
      
      <button
        onClick={handleOpenSettings}
        className="button-3d"
        disabled={isOpening}
        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
      >
        <ExternalLink size={20} />
        Open Settings
      </button>
      
      <button className="button-3d" onClick={handleNext} style={{ marginTop: '1rem' }}>
        I've enabled the permission →
      </button>
      
      <button className="skip-link" onClick={handleSkip}>
        I'll do this later
      </button>
    </div>
  );
}
