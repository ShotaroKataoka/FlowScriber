import type { InputHTMLAttributes } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

export default function Checkbox({ label, className = '', ...props }: CheckboxProps) {
  return (
    <label className={`flex items-center gap-2 cursor-pointer group ${className}`}>
      <input 
        type="checkbox"
        className="w-5 h-5 rounded border-2 border-white/20 bg-white/5 checked:bg-accent checked:border-accent transition-all duration-200 cursor-pointer hover:border-white/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 focus:ring-offset-bg-base checked:scale-110"
        {...props}
      />
      {label && <span className="text-text-primary group-hover:text-white transition-colors">{label}</span>}
    </label>
  );
}
