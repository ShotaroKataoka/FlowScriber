import { Monitor, MousePointer, Keyboard, Check, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import confetti from 'canvas-confetti';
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
    benefit: 'Record your screen to create step-by-step tutorials',
    command: 'open_screen_recording_settings',
    confettiColors: ['#667eea', '#764ba2', '#a78bfa'],
    grantedAction: 'record your screen',
  },
  accessibility: {
    icon: MousePointer,
    title: 'Accessibility',
    benefit: 'Capture clicks automatically, so you don\'t have to pause recording',
    command: 'open_accessibility_settings',
    confettiColors: ['#10b981', '#059669', '#34d399'],
    grantedAction: 'detect your clicks',
  },
  input_monitoring: {
    icon: Keyboard,
    title: 'Input Monitoring',
    benefit: 'Use Cmd+K shortcuts to control recording hands-free',
    command: 'open_input_monitoring_settings',
    confettiColors: ['#f59e0b', '#d97706', '#fbbf24'],
    grantedAction: 'use keyboard shortcuts',
  },
};

export default function PermissionStep({ type, granted, onCheck }: PermissionStepProps) {
  const [isRequesting, setIsRequesting] = useState(false);
  const [justGranted, setJustGranted] = useState(false);
  const [wasAlreadyGranted, setWasAlreadyGranted] = useState(false);
  const config = permissionConfig[type];
  const Icon = config.icon;

  // Check if permission was already granted on mount
  useEffect(() => {
    if (granted) {
      setWasAlreadyGranted(true);
    }
  }, []);

  // Confetti celebration when permission is granted (only if user just granted it)
  useEffect(() => {
    if (granted && !justGranted && !wasAlreadyGranted) {
      setJustGranted(true);
      
      // Single burst confetti with permission-specific colors
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: config.confettiColors,
        zIndex: 10000,
      });
    }
  }, [granted, justGranted, wasAlreadyGranted, config.confettiColors]);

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
        <div className="permission-granted-icon bounce-in">
          <Check size={64} className="text-green-500" />
        </div>
        
        <h2 className="step-title">{config.title}</h2>
        
        <div className="granted-context">
          <p className="granted-status">
            {wasAlreadyGranted ? '✓ Already configured' : '✓ Permission granted!'}
          </p>
          <p className="granted-description">
            {wasAlreadyGranted 
              ? `${config.title} is ready. Moving to the next step.`
              : `Great! FlowScriber can now ${config.grantedAction}.`
            }
          </p>
        </div>
        
        <div className="transition-countdown">
          <div className="countdown-bar"></div>
          <span className="countdown-text">Next step in a moment...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="onboarding-step fade-in">
      <div className="permission-icon-large hover-float">
        <Icon size={80} strokeWidth={1.5} />
      </div>
      
      <h2 className="step-title-xl">{config.title}</h2>
      
      <p className="step-benefit">
        {config.benefit}
      </p>
      
      <Button
        onClick={handleRequest}
        className="step-button-large button-3d"
        disabled={isRequesting}
      >
        {isRequesting ? (
          <>
            <span className="pulse-dot"></span>
            Waiting for permission...
          </>
        ) : (
          <>
            Open System Preferences <ArrowRight size={20} className="arrow-slide" />
          </>
        )}
      </Button>
      
      {isRequesting && (
        <p className="step-hint fade-in-delayed">
          Grant permission in System Preferences, then return here
        </p>
      )}
    </div>
  );
}
