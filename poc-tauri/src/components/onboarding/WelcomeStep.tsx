import { Video, Scissors, FileDown } from 'lucide-react';
import ProgressDots from './ProgressDots';

interface WelcomeStepProps {
  onNext: () => void;
}

const features = [
  {
    icon: <Video size={28} />,
    title: 'Record',
    subtitle: '1 click'
  },
  {
    icon: <Scissors size={28} />,
    title: 'Edit',
    subtitle: '1 click'
  },
  {
    icon: <FileDown size={28} />,
    title: 'Export',
    subtitle: '1 click'
  }
];

export default function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <div className="onboarding-step fade-in">
      <ProgressDots total={5} current={0} />
      
      <h1 className="onboarding-title">
        FlowScriber
      </h1>
      
      <p className="onboarding-subtitle">
        Screen recordings → PowerPoint<br />
        In 3 clicks.
      </p>
      
      <div className="feature-cards">
        {features.map((feature, i) => (
          <div key={i} className="feature-card">
            <div className="feature-icon-simple">
              {feature.icon}
            </div>
            <div className="feature-title">{feature.title}</div>
            <div className="feature-subtitle">{feature.subtitle}</div>
          </div>
        ))}
      </div>
      
      <button className="button-simple" onClick={onNext}>
        Let's Go →
      </button>
    </div>
  );
}
