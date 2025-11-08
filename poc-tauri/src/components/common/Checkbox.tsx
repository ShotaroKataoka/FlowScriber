import { InputHTMLAttributes } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

export default function Checkbox({ label, className = '', ...props }: CheckboxProps) {
  return (
    <label className={`flex items-center gap-2 cursor-pointer ${className}`}>
      <input 
        type="checkbox"
        className="w-5 h-5 rounded border-2 border-white/20 bg-white/5 checked:bg-accent checked:border-accent transition-colors cursor-pointer"
        {...props}
      />
      {label && <span className="text-text-primary">{label}</span>}
    </label>
  );
}
