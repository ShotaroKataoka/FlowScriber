import { Video, Scissors, FileDown, ArrowRight } from 'lucide-react';
import ProgressDots from './ProgressDots';

interface WelcomeStepProps {
  onNext: () => void;
}

const features = [
  {
    icon: <Video size={32} strokeWidth={2} />,
    title: 'Record',
    subtitle: '1 click'
  },
  {
    icon: <Scissors size={32} strokeWidth={2} />,
    title: 'Edit',
    subtitle: '1 click'
  },
  {
    icon: <FileDown size={32} strokeWidth={2} />,
    title: 'Export',
    subtitle: '1 click'
  }
];

export default function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <div className="onboarding-step">
      <ProgressDots total={5} current={0} />
      
      <h1 className="hero-title">
        FlowScriber
      </h1>
      
      <p className="hero-subtitle">
        Screen recordings → PowerPoint.<br />
        In 3 clicks.
      </p>
      
      <div className="feature-cards">
        {features.map((feature, i) => (
          <div key={i} className="feature-card">
            <div className="feature-icon">
              {feature.icon}
            </div>
            <div className="feature-title">{feature.title}</div>
            <div className="feature-subtitle">{feature.subtitle}</div>
          </div>
        ))}
      </div>
      
      <button className="cta-button" onClick={onNext}>
        Let's Go
        <ArrowRight size={18} strokeWidth={2.5} />
      </button>
    </div>
  );
}
