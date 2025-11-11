import { CheckCircle2 } from 'lucide-react';
import Button from '../ui/Button';

interface CompletionStepProps {
  onComplete: () => void;
}

export default function CompletionStep({ onComplete }: CompletionStepProps) {
  return (
    <div className="onboarding-step fade-in">
      <div className="step-icon celebration">
        <CheckCircle2 size={64} className="text-green-500" />
      </div>
      
      <h1 className="step-title">
        All Set!
      </h1>
      
      <p className="step-description">
        You're ready to start creating amazing tutorials.
        <br />
        Click below to begin your first recording.
      </p>
      
      <div className="completion-tips">
        <div className="tip-item">
          <span className="tip-number">1</span>
          <span className="tip-text">Click "Start Recording" to begin</span>
        </div>
        <div className="tip-item">
          <span className="tip-number">2</span>
          <span className="tip-text">Click anywhere to capture key moments</span>
        </div>
        <div className="tip-item">
          <span className="tip-number">3</span>
          <span className="tip-text">Export to PowerPoint when done</span>
        </div>
      </div>
      
      <Button
        onClick={onComplete}
        className="step-button"
        size="lg"
      >
        Start Recording
      </Button>
    </div>
  );
}
