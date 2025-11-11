import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import ProgressDots from './ProgressDots';

interface CompletionStepProps {
  onComplete: () => void;
}

export default function CompletionStep({ onComplete }: CompletionStepProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2000);
    
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="onboarding-step">
      <ProgressDots total={5} current={4} />
      
      <div className="checkmark-container">
        <svg viewBox="0 0 100 100" className="checkmark-svg">
          <circle 
            cx="50" 
            cy="50" 
            r="45" 
            fill="url(#gradient)"
            className="checkmark-circle"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff9900" />
              <stop offset="100%" stopColor="#ffac31" />
            </linearGradient>
          </defs>
          <path 
            d="M30 50 L45 65 L70 35" 
            stroke="white"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="checkmark-path"
          />
        </svg>
      </div>
      
      <h1 className="completion-title">
        You're Ready!
      </h1>
      
      <p className="completion-subtitle">
        Let's create your first tutorial.<br />
        It takes less than 2 minutes.
      </p>
      
      <button className="cta-button" onClick={onComplete}>
        Start Creating
        <ArrowRight size={18} strokeWidth={2.5} />
      </button>
    </div>
  );
}
