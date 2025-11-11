import { Monitor, MousePointer, Keyboard, Check, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import Button from '../common/Button';

type PermissionType = 'screen_recording' | 'accessibility' | 'input_monitoring';

interface PermissionStepProps {
  type: PermissionType;
  granted: boolean;
  onCheck: () => void;
}

const permissionConfig = {
  screen_recording: {
    icon: Monitor,
    title: 'Screen Recording',
    description: 'FlowScriber needs permission to record your screen',
    why: 'This allows you to capture your screen activity and create tutorials',
    example: 'When you click "Start Recording", we\'ll capture everything on your screen',
    command: 'open_screen_recording_settings',
  },
  accessibility: {
    icon: MousePointer,
    title: 'Accessibility',
    description: 'FlowScriber needs permission to detect your clicks',
    why: 'This allows us to automatically capture key moments when you click',
    example: 'Every time you click, we\'ll save that frame for your tutorial',
    command: 'open_accessibility_settings',
  },
  input_monitoring: {
    icon: Keyboard,
    title: 'Input Monitoring',
    description: 'FlowScriber needs permission to use keyboard shortcuts',
    why: 'This allows you to control the app with shortcuts like Cmd+K',
    example: 'Press Cmd+K anytime to open the command palette',
    command: 'open_input_monitoring_settings',
  },
};

export default function PermissionStep({ type, granted, onCheck }: PermissionStepProps) {
  const [isRequesting, setIsRequesting] = useState(false);
  const config = permissionConfig[type];
  const Icon = config.icon;

  const handleRequest = async () => {
    setIsRequesting(true);
    try {
      await invoke(config.command);
      
      // Poll for permission
      const interval = setInterval(async () => {
        onCheck();
      }, 1000);
      
      // Cleanup after 5 minutes
      setTimeout(() => {
        clearInterval(interval);
        setIsRequesting(false);
      }, 5 * 60 * 1000);
    } catch (error) {
      console.error('Failed to open settings:', error);
      setIsRequesting(false);
    }
  };

  if (granted) {
    return (
      <div className="onboarding-step fade-in">
        <div className="permission-granted-icon">
          <Check size={64} className="text-green-500" />
        </div>
        
        <h2 className="step-title">{config.title} Granted</h2>
        
        <p className="step-subtitle">
          Moving to next step...
        </p>
      </div>
    );
  }

  return (
    <div className="onboarding-step fade-in">
      <div className="permission-icon-large">
        <Icon size={64} strokeWidth={1.5} />
      </div>
      
      <h2 className="step-title">{config.title}</h2>
      
      <p className="step-description-large">
        {config.description}
      </p>
      
      <div className="permission-details">
        <div className="detail-section">
          <div className="detail-label">Why we need this</div>
          <div className="detail-text">{config.why}</div>
        </div>
        
        <div className="detail-section">
          <div className="detail-label">How it works</div>
          <div className="detail-text">{config.example}</div>
        </div>
      </div>
      
      <Button
        onClick={handleRequest}
        className="step-button-large"
        disabled={isRequesting}
      >
        {isRequesting ? 'Waiting for permission...' : (
          <>
            Open System Preferences <ArrowRight size={20} />
          </>
        )}
      </Button>
      
      {isRequesting && (
        <p className="step-hint">
          Please grant permission in System Preferences, then return here
        </p>
      )}
    </div>
  );
}
