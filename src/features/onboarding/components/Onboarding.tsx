import { useState } from 'react';
import WelcomeStep from './WelcomeStep';
import PermissionStep from './PermissionStep';
import CompletionStep from './CompletionStep';
import ProgressDots from './ProgressDots';
import { setSetting } from '@/shared/utils/store';
import './Onboarding.css';

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'skip'>('forward');
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleNext = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setDirection('forward');
      setStep(step + 1);
      setIsTransitioning(false);
    }, 50);
  };

  const handleSkip = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setDirection('skip');
      setStep(4);
      setIsTransitioning(false);
    }, 50);
  };

  const handleComplete = async () => {
    await setSetting('onboarding_completed', true);
    onComplete();
  };

  const getTransitionClass = () => {
    if (step === 0) return 'transition-zoom';
    if (step === 4) return 'transition-ascend';
    if (direction === 'skip') return 'transition-skip';
    return 'transition-slide';
  };

  return (
    <div className="onboarding">
      <div className="onboarding-background" />
      
      {/* Fixed Progress Dots */}
      <div className="progress-dots-fixed">
        <ProgressDots total={5} current={step} />
      </div>
      
      <div className="onboarding-container">
        {!isTransitioning && (
          <div className={`onboarding-content ${getTransitionClass()}`}>
            {step === 0 && <WelcomeStep onNext={handleNext} />}
            {step === 1 && <PermissionStep type="screen_recording" onNext={handleNext} onSkip={handleSkip} />}
            {step === 2 && <PermissionStep type="accessibility" onNext={handleNext} onSkip={handleSkip} />}
            {step === 3 && <PermissionStep type="input_monitoring" onNext={handleNext} onSkip={handleSkip} />}
            {step === 4 && <CompletionStep onComplete={handleComplete} />}
          </div>
        )}
      </div>
    </div>
  );
}
