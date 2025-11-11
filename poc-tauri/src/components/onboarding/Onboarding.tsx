import { useState } from 'react';
import confetti from 'canvas-confetti';
import WelcomeStep from './WelcomeStep';
import PermissionStep from './PermissionStep';
import CompletionStep from './CompletionStep';
import { setSetting } from '../../utils/store';
import './Onboarding.css';

interface OnboardingProps {
  onComplete: () => void;
}

// Celebration functions
const celebrateLight = () => {
  confetti({
    particleCount: 50,
    angle: 90,
    spread: 45,
    origin: { y: 0.3 },
    colors: ['#FF9900', '#FFB84D']
  });
};

const celebrateColorful = () => {
  confetti({
    particleCount: 100,
    angle: 60,
    spread: 55,
    origin: { x: 0 },
    colors: ['#FF9900', '#4CAF50', '#2196F3']
  });
  confetti({
    particleCount: 100,
    angle: 120,
    spread: 55,
    origin: { x: 1 },
    colors: ['#FF9900', '#4CAF50', '#2196F3']
  });
};

const celebrateStrong = () => {
  confetti({
    particleCount: 150,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#FF9900', '#FFD700', '#FF69B4', '#00CED1']
  });
};

const celebrateGrandFinale = () => {
  const duration = 3000;
  const end = Date.now() + duration;
  const colors = ['#FF9900', '#FFD700', '#FF1493', '#00CED1', '#4CAF50'];
  
  (function frame() {
    confetti({
      particleCount: 7,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors
    });
    confetti({
      particleCount: 7,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors
    });
    
    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());
};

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
          {step === 1 && <PermissionStep type="screen_recording" onNext={handleNext} onCelebrate={celebrateLight} />}
          {step === 2 && <PermissionStep type="accessibility" onNext={handleNext} onCelebrate={celebrateColorful} />}
          {step === 3 && <PermissionStep type="input_monitoring" onNext={handleNext} onCelebrate={celebrateStrong} />}
          {step === 4 && <CompletionStep onComplete={handleComplete} onCelebrate={celebrateGrandFinale} />}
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
