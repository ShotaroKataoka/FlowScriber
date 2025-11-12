import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
}

export default function Card({ children, hover = false, className = '', ...props }: CardProps) {
  const baseStyles = 'bg-white/3 backdrop-blur-[32px] border border-white/8 rounded-3xl shadow-[0_0_40px_rgba(255,255,255,0.05)] transition-all duration-300';
  
  const hoverStyles = hover 
    ? 'cursor-pointer hover:-translate-y-1 hover:bg-white/5 hover:border-white/12 hover:shadow-[0_0_60px_rgba(255,255,255,0.08)]' 
    : '';

  return (
    <div 
      className={`${baseStyles} ${hoverStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
