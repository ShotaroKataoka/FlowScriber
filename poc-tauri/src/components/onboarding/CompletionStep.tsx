import ProgressDots from './ProgressDots';

interface CompletionStepProps {
  onComplete: () => void;
  onCelebrate?: () => void;
}

export default function CompletionStep({ onComplete, onCelebrate }: CompletionStepProps) {
  const handleComplete = () => {
    onCelebrate?.();
    setTimeout(onComplete, 500);
  };

  return (
    <div className="onboarding-step fade-in">
      <ProgressDots total={5} current={4} />
      
      <div className="animated-checkmark">
        <svg viewBox="0 0 100 100" className="checkmark-svg">
          <circle 
            cx="50" 
            cy="50" 
            r="45" 
            fill="url(#successGradient)"
            className="checkmark-circle"
          />
          <path 
            d="M30 50 L45 65 L70 35" 
            stroke="white"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="checkmark-path"
          />
          <defs>
            <linearGradient id="successGradient">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      
      <h1 className="gradient-title">
        You're Ready!
      </h1>
      
      <p className="encouraging-text">
        Let's create your first tutorial.<br />
        It takes less than 2 minutes.
      </p>
      
      <button className="button-3d" onClick={handleComplete}>
        Start Creating →
      </button>
    </div>
  );
}
