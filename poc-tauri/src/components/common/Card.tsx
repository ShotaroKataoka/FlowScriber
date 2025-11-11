import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
}

export default function Card({ children, hover = false, className = '', ...props }: CardProps) {
  return (
    <div 
      className={`glass-card transition-all duration-300 ${hover ? 'glass-hover cursor-pointer hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.3),0_0_30px_rgba(255,255,255,0.05)]' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
