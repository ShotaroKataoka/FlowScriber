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
          className="absolute -top-[20%] -left-[10%] w-[600px] h-[600px] rounded-full opacity-40"
          style={{
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.6) 0%, rgba(59, 130, 246, 0.4) 40%, transparent 70%)',
            filter: 'blur(100px)',
            animation: 'float 20s ease-in-out infinite',
          }}
        />
        
        {/* Orange-Red orb - right */}
        <div 
          className="absolute top-[20%] -right-[5%] w-[500px] h-[500px] rounded-full opacity-35"
          style={{
            background: 'radial-gradient(circle, rgba(255, 106, 60, 0.5) 0%, rgba(251, 146, 60, 0.35) 50%, transparent 70%)',
            filter: 'blur(90px)',
            animation: 'float 25s ease-in-out infinite reverse',
          }}
        />
        
        {/* Cyan-Teal orb - bottom left */}
        <div 
          className="absolute -bottom-[10%] left-[15%] w-[550px] h-[550px] rounded-full opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(34, 211, 238, 0.45) 0%, rgba(20, 184, 166, 0.3) 50%, transparent 70%)',
            filter: 'blur(95px)',
            animation: 'float 30s ease-in-out infinite',
          }}
        />
        
        {/* Pink-Purple orb - bottom right */}
        <div 
          className="absolute bottom-[10%] right-[20%] w-[450px] h-[450px] rounded-full opacity-35"
          style={{
            background: 'radial-gradient(circle, rgba(236, 72, 153, 0.45) 0%, rgba(168, 85, 247, 0.35) 50%, transparent 70%)',
            filter: 'blur(90px)',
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
