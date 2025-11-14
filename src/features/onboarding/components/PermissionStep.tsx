import { Monitor, MousePointer, Keyboard, ExternalLink, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';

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
    requestCommand: 'request_screen_recording_permission',
    settingsCommand: 'open_screen_recording_settings',
    step: 1,
  },
  accessibility: {
    icon: MousePointer,
    title: 'Accessibility',
    description: 'This lets us capture clicks automatically. So you don\'t have to pause recording.',
    requestCommand: 'request_accessibility_permission',
    settingsCommand: 'open_accessibility_settings',
    step: 2,
  },
  input_monitoring: {
    icon: Keyboard,
    title: 'Input Monitoring',
    description: 'Use Cmd+K shortcuts to control recording. Hands-free control while you work.',
    requestCommand: 'request_input_monitoring_permission',
    settingsCommand: 'open_input_monitoring_settings',
    step: 3,
  },
};

export default function PermissionStep({ type, onNext, onSkip }: PermissionStepProps) {
  const [isRequesting, setIsRequesting] = useState(false);
  const config = permissionConfig[type];
  const Icon = config.icon;

  const handleRequestPermission = async () => {
    setIsRequesting(true);
    try {
      // 1. Request permission (triggers system dialog)
      await invoke(config.requestCommand);
      
      // 2. Wait 500ms for dialog to close
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 3. Open settings screen
      await invoke(config.settingsCommand);
    } catch (error) {
      console.error('Failed to request permission:', error);
      // Still try to open settings even if request fails
      try {
        await invoke(config.settingsCommand);
      } catch (settingsError) {
        console.error('Failed to open settings:', settingsError);
      }
    } finally {
      setIsRequesting(false);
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
      <div className="permission-icon">
        <Icon size={64} strokeWidth={1.5} />
      </div>
      
      <h2 className="permission-title">{config.title}</h2>
      
      <p className="permission-description">
        {config.description}
      </p>
      
      <button
        onClick={handleRequestPermission}
        className="cta-button"
        disabled={isRequesting}
      >
        <ExternalLink size={18} strokeWidth={2.5} />
        Request Permission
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
