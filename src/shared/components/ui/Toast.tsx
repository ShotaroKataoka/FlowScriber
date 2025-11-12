import { useEffect } from 'react';
import { CheckCircle, XCircle, Info, ExternalLink } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  onClose: () => void;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export default function Toast({ message, type = 'success', onClose, duration = 2000, action }: ToastProps) {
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
    <div 
      data-toast
      className={`
        fixed top-6 right-6
        ${colors[type]}
        border
        px-6 py-4
        rounded-xl
        shadow-[0_8px_32px_rgba(0,0,0,0.4)]
        backdrop-blur-xl
        flex items-center gap-4
        z-[9999]
        animate-in slide-in-from-right-5 fade-in
        duration-300
        pointer-events-auto
        min-w-[320px]
      `}>
      {icons[type]}
      <div className="flex-1 flex flex-col gap-3">
        <span className="text-text-primary font-medium text-sm">{message}</span>
        {action && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              action.onClick();
            }}
            className="
              group
              flex items-center justify-center gap-2
              px-4 py-2
              bg-surface-elevated hover:bg-surface-elevated-hover
              text-text-primary
              font-semibold text-sm
              rounded-xl
              border border-border-subtle
              shadow-sm
              transition-all duration-200 ease-out
              hover:-translate-y-0.5
              hover:shadow-md
              active:translate-y-0
              cursor-pointer
              pointer-events-auto
            "
          >
            <span>{action.label}</span>
            <ExternalLink className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        )}
      </div>
    </div>
  );
}
