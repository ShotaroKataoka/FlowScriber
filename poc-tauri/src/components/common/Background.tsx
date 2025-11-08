export default function Background() {
  return (
    <div 
      className="fixed inset-0 -z-10"
      style={{
        background: 'linear-gradient(to bottom right, #0a0e14, #1a1f2e, #2a1f3e)',
      }}
    >
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 opacity-30">
        <div 
          className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl animate-pulse"
          style={{ backgroundColor: 'rgba(255, 153, 0, 0.2)' }}
        />
        <div 
          className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full blur-3xl animate-pulse"
          style={{ 
            backgroundColor: 'rgba(74, 158, 255, 0.2)',
            animationDelay: '1s',
          }}
        />
      </div>
    </div>
  );
}
