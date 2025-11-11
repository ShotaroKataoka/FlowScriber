import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import WelcomeStep from './WelcomeStep';
import PermissionsStep from './PermissionsStep';
import CompletionStep from './CompletionStep';
import './Onboarding.css';

interface PermissionsStatus {
  screen_recording: boolean;
  accessibility: boolean;
  input_monitoring: boolean;
}

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [permissions, setPermissions] = useState<PermissionsStatus>({
    screen_recording: false,
    accessibility: false,
    input_monitoring: false,
  });

  const checkPermissions = async () => {
    try {
      const status = await invoke<PermissionsStatus>('check_permissions');
      setPermissions(status);
      return status;
    } catch (error) {
      console.error('Failed to check permissions:', error);
      return permissions;
    }
  };

  const requestPermissions = async () => {
    try {
      // Open system preferences for all permissions
      await invoke('open_screen_recording_settings');
      await invoke('open_accessibility_settings');
      await invoke('open_input_monitoring_settings');
      
      // Poll for permission changes
      const interval = setInterval(async () => {
        const status = await checkPermissions();
        if (status.screen_recording && status.accessibility && status.input_monitoring) {
          clearInterval(interval);
          setStep(2); // Move to completion step
        }
      }, 1000);
      
      // Cleanup after 5 minutes
      setTimeout(() => clearInterval(interval), 5 * 60 * 1000);
    } catch (error) {
      console.error('Failed to request permissions:', error);
    }
  };

  useEffect(() => {
    checkPermissions();
  }, []);

  // Auto-advance to completion when all permissions are granted
  useEffect(() => {
    if (step === 1 && permissions.screen_recording && permissions.accessibility && permissions.input_monitoring) {
      // If already granted on mount, proceed quickly (0.8s)
      // If granted after checking, show success message longer (1.5s)
      const delay = 800;
      setTimeout(() => setStep(2), delay);
    }
  }, [step, permissions]);

  const steps = [
    <WelcomeStep key="welcome" onNext={() => setStep(1)} />,
    <PermissionsStep 
      key="permissions"
      permissions={permissions}
      onRequest={requestPermissions}
      onCheck={checkPermissions}
    />,
    <CompletionStep key="completion" onComplete={onComplete} />,
  ];

  return (
    <div className="onboarding">
      <div className="onboarding-container">
        {steps[step]}
      </div>
      
      {/* Progress indicator */}
      <div className="onboarding-progress">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`progress-dot ${i === step ? 'active' : ''} ${i < step ? 'completed' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}
