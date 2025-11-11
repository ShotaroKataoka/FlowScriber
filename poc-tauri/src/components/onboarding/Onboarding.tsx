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
  const [direction, setDirection] = useState<'forward' | 'skip'>('forward');

  const handleNext = () => {
    setDirection('forward');
    setStep(step + 1);
  };

  const handleSkip = () => {
    setDirection('skip');
    setStep(4);
  };

  const handleComplete = async () => {
    await setSetting('onboarding_completed', true);
    onComplete();
  };

  // Determine transition class based on current step and direction
  const getTransitionClass = () => {
    if (step === 0) return 'transition-zoom';
    if (step === 4) return 'transition-ascend';
    if (direction === 'skip') return 'transition-skip';
    return 'transition-slide';
  };

  return (
    <div className="onboarding">
      <div className="onboarding-container">
        <div className={`onboarding-content ${getTransitionClass()}`} key={step}>
          {step === 0 && <WelcomeStep onNext={handleNext} />}
          {step === 1 && <PermissionStep type="screen_recording" onNext={handleNext} onSkip={handleSkip} />}
          {step === 2 && <PermissionStep type="accessibility" onNext={handleNext} onSkip={handleSkip} />}
          {step === 3 && <PermissionStep type="input_monitoring" onNext={handleNext} onSkip={handleSkip} />}
          {step === 4 && <CompletionStep onComplete={handleComplete} />}
        </div>
      </div>
    </div>
  );
}
