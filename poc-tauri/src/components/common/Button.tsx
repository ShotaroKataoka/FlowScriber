import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  children: ReactNode;
}

export default function Button({ 
  variant = 'primary', 
  children, 
  className = '',
  ...props 
}: ButtonProps) {
  const baseStyles = 'group relative overflow-hidden px-6 py-3 rounded-full font-medium transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 hover:scale-[1.02] active:translate-y-0 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-base will-change-transform';
  
  if (variant === 'primary') {
    return (
      <button 
        className={`${baseStyles} text-white shadow-[0_4px_12px_rgba(255,153,0,0.3)] hover:shadow-[0_6px_20px_rgba(255,153,0,0.4),0_0_30px_rgba(255,153,0,0.3)] focus:ring-accent ${className}`}
        style={{
          background: 'linear-gradient(135deg, #ff9900 0%, #ff3b30 100%)',
        }}
        {...props}
      >
        <span className="relative z-10">{children}</span>
      </button>
    );
  }

  return (
    <button 
      className={`${baseStyles} bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white backdrop-blur-xl hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] focus:ring-white/30 ${className}`}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </button>
  );
}
