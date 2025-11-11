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
  const baseStyles = 'group relative overflow-hidden px-6 py-3 rounded-lg font-medium transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 hover:scale-[1.02] active:translate-y-0 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-base will-change-transform';
  
  if (variant === 'primary') {
    return (
      <button 
        className={`${baseStyles} text-white shadow-md hover:shadow-lg focus:ring-accent ${className}`}
        style={{
          backgroundColor: '#FF6A3C',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#FF8A5C';
          e.currentTarget.style.boxShadow = '0 10px 25px rgba(255, 106, 60, 0.5), 0 0 40px rgba(255, 106, 60, 0.3)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#FF6A3C';
          e.currentTarget.style.boxShadow = '';
        }}
        {...props}
      >
        {/* Shine effect */}
        <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <span className="relative z-10">{children}</span>
      </button>
    );
  }

  return (
    <button 
      className={`${baseStyles} bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white backdrop-blur-xl hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] focus:ring-white/30 ${className}`}
      {...props}
    >
      {/* Shine effect */}
      <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <span className="relative z-10">{children}</span>
    </button>
  );
}
