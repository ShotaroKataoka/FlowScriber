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
  const [justGranted, setJustGranted] = useState(false);
  const config = permissionConfig[type];
  const Icon = config.icon;

  // Confetti celebration when permission is granted
  useEffect(() => {
    if (granted && !justGranted) {
      setJustGranted(true);
      
      // Confetti animation
      const duration = 2000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10000 };

      function randomInRange(min: number, max: number) {
        return Math.random() * (max - min) + min;
      }

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        });
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        });
      }, 250);
    }
  }, [granted, justGranted]);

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
        
        <h2 className="step-title">{config.title} Granted</h2>
        
        <p className="step-subtitle">
          Moving to next step...
        </p>
      </div>
    );
  }

  return (
    <div className="onboarding-step fade-in">
      <div className="permission-icon-large hover-float">
        <Icon size={64} strokeWidth={1.5} />
      </div>
      
      <h2 className="step-title">{config.title}</h2>
      
      <p className="step-description-large">
        {config.description}
      </p>
      
      <div className="permission-details">
        <div className="detail-section slide-in-left">
          <div className="detail-label">Why we need this</div>
          <div className="detail-text">{config.why}</div>
        </div>
        
        <div className="detail-section slide-in-right">
          <div className="detail-label">How it works</div>
          <div className="detail-text">{config.example}</div>
        </div>
      </div>
      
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
          Please grant permission in System Preferences, then return here
        </p>
      )}
    </div>
  );
}
