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
            fill="#ff9900"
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
        </svg>
      </div>
      
      <h1 className="onboarding-title">
        You're Ready!
      </h1>
      
      <p className="onboarding-subtitle">
        Let's create your first tutorial.<br />
        It takes less than 2 minutes.
      </p>
      
      <button className="button-simple" onClick={handleComplete}>
        Start Creating →
      </button>
    </div>
  );
}
