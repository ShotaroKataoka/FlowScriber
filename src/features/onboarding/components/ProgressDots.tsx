interface ProgressDotsProps {
  total: number;
  current: number;
}

export default function ProgressDots({ total, current }: ProgressDotsProps) {
  return (
    <div className="progress-dots">
      {Array.from({ length: total }).map((_, i) => (
        <div 
          key={i}
          className={`dot ${i === current ? 'active' : ''} ${i < current ? 'completed' : ''}`}
        />
      ))}
    </div>
  );
}
