import Button from '../common/Button';

interface CompletionStepProps {
  onComplete: () => void;
  onCelebrate?: () => void;
}

export default function CompletionStep({ onComplete, onCelebrate }: CompletionStepProps) {
  return (
    <div className="onboarding-step fade-in">
      <div className="step-icon-large celebration">
        <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="40" cy="40" r="40" fill="#10b981" fillOpacity="0.1"/>
          <circle cx="40" cy="40" r="32" fill="#10b981" fillOpacity="0.2"/>
          <path d="M25 40L35 50L55 30" stroke="#10b981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      
      <h1 className="step-title-large">
        You're All Set!
      </h1>
      
      <p className="step-subtitle">
        Ready to create your first tutorial
      </p>
      
      <div className="quick-guide">
        <div className="guide-step">
          <div className="guide-number">1</div>
          <div className="guide-content">
            <div className="guide-title">Start Recording</div>
            <div className="guide-text">Click the record button to begin</div>
          </div>
        </div>
        
        <div className="guide-step">
          <div className="guide-number">2</div>
          <div className="guide-content">
            <div className="guide-title">Capture Moments</div>
            <div className="guide-text">Click anywhere to mark key frames</div>
          </div>
        </div>
        
        <div className="guide-step">
          <div className="guide-number">3</div>
          <div className="guide-content">
            <div className="guide-title">Export</div>
            <div className="guide-text">Generate PowerPoint in seconds</div>
          </div>
        </div>
      </div>
      
      <Button
        onClick={() => {
          onCelebrate?.();
          setTimeout(onComplete, 500);
        }}
        className="step-button-large"
      >
        Start Creating →
      </Button>
    </div>
  );
}
