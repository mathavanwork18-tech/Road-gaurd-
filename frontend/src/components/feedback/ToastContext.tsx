import React, { createContext, useContext, useState, useCallback } from 'react';
import { AppIcon } from '../icons/AppIcon';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  title?: string;
  duration?: number;
}

interface ToastContextType {
  toasts: ToastItem[];
  showToast: (toast: Omit<ToastItem, 'id'>) => void;
  removeToast: (id: string) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
}

const ToastContext = createContext<ToastContextType>({
  toasts: [],
  showToast: () => {},
  removeToast: () => {},
  success: () => {},
  error: () => {},
  info: () => {},
  warning: () => {},
});

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type, message, title, duration = 3500 }: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random()}`;
      const newToast: ToastItem = { id, type, message, title, duration };

      setToasts((prev) => [newToast, ...prev.slice(0, 3)]); // Keep at most 4 toasts

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const success = useCallback((message: string, title?: string) => {
    showToast({ type: 'success', message, title: title || 'Success' });
  }, [showToast]);

  const error = useCallback((message: string, title?: string) => {
    showToast({ type: 'error', message, title: title || 'Error' });
  }, [showToast]);

  const info = useCallback((message: string, title?: string) => {
    showToast({ type: 'info', message, title: title || 'Notice' });
  }, [showToast]);

  const warning = useCallback((message: string, title?: string) => {
    showToast({ type: 'warning', message, title: title || 'Attention' });
  }, [showToast]);

  const iconMap: Record<ToastType, { icon: string; bg: string; text: string; border: string }> = {
    success: {
      icon: 'CheckCircle2',
      bg: 'bg-emerald-50 text-emerald-900',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
    },
    error: {
      icon: 'AlertCircle',
      bg: 'bg-rose-50 text-rose-900',
      border: 'border-rose-200',
      text: 'text-rose-700',
    },
    warning: {
      icon: 'AlertTriangle',
      bg: 'bg-amber-50 text-amber-900',
      border: 'border-amber-200',
      text: 'text-amber-700',
    },
    info: {
      icon: 'Info',
      bg: 'bg-blue-50 text-blue-900',
      border: 'border-blue-200',
      text: 'text-blue-700',
    },
  };

  return (
    <ToastContext.Provider
      value={{ toasts, showToast, removeToast, success, error, info, warning }}
    >
      {children}

      {/* Floating Toast Notification Container */}
      <div
        aria-live="polite"
        className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 max-w-sm w-[92%] sm:w-full pointer-events-none"
      >
        {toasts.map((toast) => {
          const style = iconMap[toast.type];
          return (
            <div
              key={toast.id}
              role="alert"
              className={`pointer-events-auto p-3.5 sm:p-4 rounded-2xl shadow-xl border backdrop-blur-md flex items-start gap-3 animate-toast-enter transition-all ${style.bg} ${style.border}`}
            >
              <div className={`p-1 rounded-lg shrink-0 mt-0.5 ${style.text}`}>
                <AppIcon name={style.icon} size={20} />
              </div>
              <div className="flex-1 min-w-0">
                {toast.title && (
                  <h4 className="text-xs sm:text-sm font-bold tracking-tight text-slate-900">
                    {toast.title}
                  </h4>
                )}
                <p className="text-xs text-slate-700 mt-0.5 leading-relaxed break-words">
                  {toast.message}
                </p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg transition-colors shrink-0"
                aria-label="Dismiss toast"
              >
                <AppIcon name="X" size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
