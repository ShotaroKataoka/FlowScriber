export default function Background() {
  return (
    <>
      {/* Base dark background */}
      <div 
        className="fixed inset-0 -z-10 bg-[#0a0e14]"
      />
      
      {/* Mesh gradient orbs */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        {/* Purple-Blue orb - top left */}
        <div 
          className="absolute -top-[20%] -left-[10%] w-[600px] h-[600px] rounded-full blur-[120px] opacity-30 animate-pulse-slow"
          style={{
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, rgba(59, 130, 246, 0.3) 40%, transparent 70%)',
            animation: 'float 20s ease-in-out infinite',
          }}
        />
        
        {/* Orange-Red orb - right */}
        <div 
          className="absolute top-[20%] -right-[5%] w-[500px] h-[500px] rounded-full blur-[100px] opacity-25"
          style={{
            background: 'radial-gradient(circle, rgba(255, 106, 60, 0.35) 0%, rgba(251, 146, 60, 0.25) 50%, transparent 70%)',
            animation: 'float 25s ease-in-out infinite reverse',
          }}
        />
        
        {/* Cyan-Teal orb - bottom left */}
        <div 
          className="absolute -bottom-[10%] left-[15%] w-[550px] h-[550px] rounded-full blur-[110px] opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(34, 211, 238, 0.3) 0%, rgba(20, 184, 166, 0.2) 50%, transparent 70%)',
            animation: 'float 30s ease-in-out infinite',
          }}
        />
        
        {/* Pink-Purple orb - bottom right */}
        <div 
          className="absolute bottom-[10%] right-[20%] w-[450px] h-[450px] rounded-full blur-[100px] opacity-25"
          style={{
            background: 'radial-gradient(circle, rgba(236, 72, 153, 0.3) 0%, rgba(168, 85, 247, 0.25) 50%, transparent 70%)',
            animation: 'float 22s ease-in-out infinite reverse',
          }}
        />
      </div>
      
      {/* Grain texture overlay */}
      <div 
        className="fixed inset-0 -z-10 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' /%3E%3C/svg%3E")`,
        }}
      />
    </>
  );
}
