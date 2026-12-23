import React, { createContext, useContext, useState, useCallback } from 'react';
import { HiCheckCircle, HiExclamationCircle, HiInformationCircle, HiX, HiExclamation } from 'react-icons/hi';

const ToastContext = createContext();

const TOAST_STYLES = {
  success: 'bg-emerald-600 text-white border-emerald-700 shadow-glow-emerald',
  error: 'bg-rose-600 text-white border-rose-700 shadow-glow-rose',
  warning: 'bg-amber-600 text-white border-amber-700 shadow-amber-500/20',
  info: 'bg-brand-600 text-white border-brand-700 shadow-glow',
};

const TOAST_ICONS = {
  success: HiCheckCircle,
  error: HiExclamationCircle,
  warning: HiExclamation,
  info: HiInformationCircle,
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const showToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    if (duration > 0) setTimeout(() => removeToast(id), duration);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-3 max-w-sm w-full pointer-events-none">
        {toasts.map(({ id, message, type }) => {
          const Icon = TOAST_ICONS[type] || HiInformationCircle;
          return (
            <div
              key={id}
              className={`pointer-events-auto flex items-center justify-between p-4 rounded-xl shadow-lg border text-sm font-medium animate-slide-up transition-all ${TOAST_STYLES[type] || TOAST_STYLES.info}`}
            >
              <div className="flex items-center space-x-3">
                <Icon className="w-5 h-5 shrink-0" />
                <span>{message}</span>
              </div>
              <button onClick={() => removeToast(id)} className="p-1 hover:bg-white/20 rounded-lg transition-colors ml-2 shrink-0">
                <HiX className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
};
