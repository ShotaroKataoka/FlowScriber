import { useState } from 'react';
import WelcomeStep from './WelcomeStep';
import PermissionStep from './PermissionStep';
import CompletionStep from './CompletionStep';
import { setSetting } from '../../utils/store';
import './Onboarding.css';

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);

  const handleNext = () => {
    setStep(step + 1);
  };

  const handleComplete = async () => {
    await setSetting('onboarding_completed', true);
    onComplete();
  };

  return (
    <div className="onboarding">
      <div className="onboarding-container">
        <div className="onboarding-content">
          {step === 0 && <WelcomeStep onNext={handleNext} />}
          {step === 1 && <PermissionStep type="screen_recording" onNext={handleNext} />}
          {step === 2 && <PermissionStep type="accessibility" onNext={handleNext} />}
          {step === 3 && <PermissionStep type="input_monitoring" onNext={handleNext} />}
          {step === 4 && <CompletionStep onComplete={handleComplete} />}
        </div>
        
        <div className="onboarding-progress">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`progress-dot ${i === step ? 'active' : ''} ${i < step ? 'completed' : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
