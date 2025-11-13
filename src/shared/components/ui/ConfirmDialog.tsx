import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'warning';
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'danger',
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center">
        {/* Backdrop */}
        <div onClick={onCancel} style={{ position: 'absolute', inset: 0 }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          />
        </div>

        {/* Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          style={{ position: 'relative', maxWidth: '28rem', width: '100%', margin: '0 1rem', padding: '1.5rem' }}
        >
          <div className="bg-surface-elevated border border-white/10 rounded-xl shadow-2xl p-6">
          {/* Icon */}
          <div className={`
            w-12 h-12 rounded-full flex items-center justify-center mb-4
            ${variant === 'danger' ? 'bg-status-error/10' : 'bg-status-warning/10'}
          `}>
            <AlertTriangle className={`
              w-6 h-6
              ${variant === 'danger' ? 'text-status-error' : 'text-status-warning'}
            `} />
          </div>

          {/* Title */}
          <h3 className="text-xl font-semibold text-text-primary mb-2">
            {title}
          </h3>

          {/* Message */}
          <p className="text-text-secondary mb-6">
            {message}
          </p>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 text-text-primary rounded-lg transition-colors"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className={`
                flex-1 px-4 py-2 rounded-lg transition-colors
                ${variant === 'danger' 
                  ? 'bg-status-error/10 hover:bg-status-error/20 text-status-error' 
                  : 'bg-status-warning/10 hover:bg-status-warning/20 text-status-warning'
                }
              `}
            >
              {confirmText}
            </button>
          </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
