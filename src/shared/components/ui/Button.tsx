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
  const baseStyles = 'group relative overflow-hidden px-6 py-3 rounded-lg font-medium transition-all duration-[250ms] ease-out disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-1 active:translate-y-0 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-base will-change-transform';
  
  if (variant === 'primary') {
    return (
      <button 
        className={`${baseStyles} bg-white text-gray-900 shadow-md hover:shadow-lg focus:ring-accent ${className}`}
        {...props}
      >
        <span className="relative z-10">{children}</span>
      </button>
    );
  }

  return (
    <button 
      className={`${baseStyles} bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white backdrop-blur-xl hover:shadow-lg focus:ring-white/30 ${className}`}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </button>
  );
}
