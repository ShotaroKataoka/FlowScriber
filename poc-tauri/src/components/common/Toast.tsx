import { useEffect } from 'react';
import { CheckCircle, XCircle, Info } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, type = 'success', onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-status-success" />,
    error: <XCircle className="w-5 h-5 text-status-error" />,
    info: <Info className="w-5 h-5 text-status-info" />,
  };

  const colors = {
    success: 'border-status-success/30 bg-status-success/10',
    error: 'border-status-error/30 bg-status-error/10',
    info: 'border-status-info/30 bg-status-info/10',
  };

  return (
    <div className={`
      fixed top-6 right-6
      ${colors[type]}
      border
      px-6 py-4
      rounded-xl
      shadow-[0_8px_32px_rgba(0,0,0,0.4)]
      backdrop-blur-xl
      flex items-center gap-3
      z-50
      animate-in slide-in-from-right-5 fade-in
      duration-300
    `}>
      {icons[type]}
      <span className="text-text-primary font-medium">{message}</span>
    </div>
  );
}
