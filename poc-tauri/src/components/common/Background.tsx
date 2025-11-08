export default function Background() {
  return (
    <>
      {/* Base gradient - subtle and sophisticated */}
      <div 
        className="fixed inset-0 -z-10"
        style={{
          background: 'linear-gradient(135deg, #0f1419 0%, #1a1f2e 50%, #0f1419 100%)',
        }}
      />
      
      {/* Subtle noise texture for depth */}
      <div 
        className="fixed inset-0 -z-10 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' /%3E%3C/svg%3E")`,
        }}
      />
      
      {/* Subtle accent glow - bottom right */}
      <div 
        className="fixed bottom-0 right-0 w-[600px] h-[600px] -z-10 opacity-20 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(255, 106, 60, 0.15) 0%, transparent 70%)',
        }}
      />
    </>
  );
}
