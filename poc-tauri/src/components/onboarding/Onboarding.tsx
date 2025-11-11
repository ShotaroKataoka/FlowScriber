import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import WelcomeStep from './WelcomeStep';
import PermissionStep from './PermissionStep';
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

  useEffect(() => {
    checkPermissions();
  }, []);

  // Auto-advance when permission is granted (slower for better UX)
  useEffect(() => {
    if (step === 1 && permissions.screen_recording) {
      setTimeout(() => setStep(2), 1800);
    } else if (step === 2 && permissions.accessibility) {
      setTimeout(() => setStep(3), 1800);
    } else if (step === 3 && permissions.input_monitoring) {
      setTimeout(() => setStep(4), 1800);
    }
  }, [step, permissions]);

  const handleNext = () => {
    setStep(step + 1);
  };

  const steps = [
    <WelcomeStep key="welcome" onNext={handleNext} />,
    <PermissionStep
      key="screen-recording"
      type="screen_recording"
      granted={permissions.screen_recording}
      onCheck={checkPermissions}
    />,
    <PermissionStep
      key="accessibility"
      type="accessibility"
      granted={permissions.accessibility}
      onCheck={checkPermissions}
    />,
    <PermissionStep
      key="input-monitoring"
      type="input_monitoring"
      granted={permissions.input_monitoring}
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
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`progress-dot ${i === step ? 'active' : ''} ${i < step ? 'completed' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}
