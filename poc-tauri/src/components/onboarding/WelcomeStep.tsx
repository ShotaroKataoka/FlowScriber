import Button from '../common/Button';

interface WelcomeStepProps {
  onNext: () => void;
}

export default function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <div className="onboarding-step fade-in">
      <div className="step-icon-large">
        <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="40" cy="40" r="40" fill="url(#gradient1)"/>
          <path d="M30 25L55 40L30 55V25Z" fill="white"/>
          <defs>
            <linearGradient id="gradient1" x1="0" y1="0" x2="80" y2="80">
              <stop offset="0%" stopColor="#667eea"/>
              <stop offset="100%" stopColor="#764ba2"/>
            </linearGradient>
          </defs>
        </svg>
      </div>
      
      <h1 className="step-title-large">
        Welcome to FlowScriber
      </h1>
      
      <p className="step-subtitle">
        Create beautiful screen recording tutorials in minutes
      </p>
      
      <div className="step-features-grid">
        <div className="feature-card">
          <div className="feature-icon-circle">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2"/>
              <path d="M8 21h8"/>
              <path d="M12 17v4"/>
            </svg>
          </div>
          <div className="feature-title">Record</div>
          <div className="feature-desc">Capture your screen</div>
        </div>
        
        <div className="feature-card">
          <div className="feature-icon-circle">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </div>
          <div className="feature-title">Capture</div>
          <div className="feature-desc">Key moments</div>
        </div>
        
        <div className="feature-card">
          <div className="feature-icon-circle">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
          </div>
          <div className="feature-title">Export</div>
          <div className="feature-desc">To PowerPoint</div>
        </div>
      </div>
      
      <Button
        onClick={onNext}
        className="step-button-large"
      >
        Get Started →
      </Button>
      
      <p className="step-hint">Takes less than a minute</p>
    </div>
  );
}
