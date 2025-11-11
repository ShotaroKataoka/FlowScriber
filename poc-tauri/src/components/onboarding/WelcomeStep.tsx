import { Sparkles } from 'lucide-react';
import Button from '../ui/Button';

interface WelcomeStepProps {
  onNext: () => void;
}

export default function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <div className="onboarding-step fade-in">
      <div className="step-icon">
        <Sparkles size={64} className="text-purple-500" />
      </div>
      
      <h1 className="step-title">
        Welcome to FlowScriber
      </h1>
      
      <p className="step-description">
        Create beautiful screen recording tutorials in minutes.
        <br />
        Let's get you set up with the permissions you need.
      </p>
      
      <div className="step-features">
        <div className="feature-item">
          <span className="feature-icon">🎬</span>
          <span className="feature-text">Record your screen</span>
        </div>
        <div className="feature-item">
          <span className="feature-icon">🖱️</span>
          <span className="feature-text">Capture key moments</span>
        </div>
        <div className="feature-item">
          <span className="feature-icon">📊</span>
          <span className="feature-text">Export to PowerPoint</span>
        </div>
      </div>
      
      <Button
        onClick={onNext}
        className="step-button"
        size="lg"
      >
        Get Started
      </Button>
    </div>
  );
}
