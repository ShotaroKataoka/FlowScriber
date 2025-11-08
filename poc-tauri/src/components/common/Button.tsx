import { ButtonHTMLAttributes, ReactNode } from 'react';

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
  const baseStyles = 'relative overflow-hidden px-6 py-3 rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0';
  
  if (variant === 'primary') {
    return (
      <button 
        className={`${baseStyles} text-white shadow-md hover:shadow-lg ${className}`}
        style={{
          backgroundColor: '#e67e22', // More sophisticated orange
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#f39c12';
          e.currentTarget.style.boxShadow = '0 10px 25px rgba(230, 126, 34, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#e67e22';
          e.currentTarget.style.boxShadow = '';
        }}
        {...props}
      >
        <span className="relative z-10">{children}</span>
      </button>
    );
  }

  return (
    <button 
      className={`${baseStyles} bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white backdrop-blur-xl ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
