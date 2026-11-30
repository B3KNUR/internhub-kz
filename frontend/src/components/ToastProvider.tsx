import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

type ToastVariant = 'success' | 'error';

interface Toast {
  id: number;
  messageKey: string;
  variant: ToastVariant;
}

type ShowToast = (messageKey: string, variant?: ToastVariant) => void;

const TOAST_DURATION_MS = 3500;

const ToastContext = createContext<ShowToast | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const showToast = useCallback<ShowToast>((messageKey, variant = 'success') => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, messageKey, variant }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, TOAST_DURATION_MS);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`rounded-xl border px-4 py-3 text-sm font-medium ${
              toast.variant === 'error'
                ? 'border-danger bg-danger-soft text-danger'
                : 'border-primary bg-primary-soft text-primary'
            }`}
          >
            {t(toast.messageKey)}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ShowToast {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return context;
}
