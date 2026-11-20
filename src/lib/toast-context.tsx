'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  onRetry?: () => void;
}

interface ToastContextType {
  showToast: (toast: Omit<ToastItem, 'id'>) => string;
  removeToast: (id: string) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string, onRetry?: () => void) => void;
  warning: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: ToastItem = { ...toast, id, duration: toast.duration ?? 4500 };
      setToasts((prev) => [...prev, newToast]);

      if (newToast.duration && newToast.duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, newToast.duration);
      }
      return id;
    },
    [removeToast]
  );

  const success = useCallback(
    (title: string, message?: string) => {
      showToast({ type: 'success', title, message });
    },
    [showToast]
  );

  const error = useCallback(
    (title: string, message?: string, onRetry?: () => void) => {
      showToast({ type: 'error', title, message, duration: 6000, onRetry });
    },
    [showToast]
  );

  const warning = useCallback(
    (title: string, message?: string) => {
      showToast({ type: 'warning', title, message });
    },
    [showToast]
  );

  const info = useCallback(
    (title: string, message?: string) => {
      showToast({ type: 'info', title, message });
    },
    [showToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, removeToast, success, error, warning, info }}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className={`pointer-events-auto relative overflow-hidden rounded-xl border p-4 shadow-xl transition-all ${
                toast.type === 'error'
                  ? 'bg-white dark:bg-obsidian-card border-rose-300 dark:border-semantic-crimson/50 border-l-4 border-l-rose-500 shadow-rose-950/10 dark:shadow-rose-950/30'
                  : toast.type === 'success'
                  ? 'bg-white dark:bg-obsidian-card border-emerald-300 dark:border-semantic-emerald/50 border-l-4 border-l-emerald-500 shadow-emerald-950/10 dark:shadow-emerald-950/30'
                  : toast.type === 'warning'
                  ? 'bg-white dark:bg-obsidian-card border-amber-300 dark:border-semantic-amber/50 border-l-4 border-l-amber-500 shadow-amber-950/10 dark:shadow-amber-950/30'
                  : 'bg-white dark:bg-obsidian-card border-indigo-300 dark:border-brand/50 border-l-4 border-l-brand shadow-indigo-950/10 dark:shadow-indigo-950/30'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-600 dark:text-semantic-crimson" />}
                  {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-semantic-emerald" />}
                  {toast.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-semantic-amber" />}
                  {toast.type === 'info' && <Info className="w-5 h-5 text-indigo-600 dark:text-brand" />}
                </div>

                <div className="flex-1 min-w-0 pr-2">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">{toast.title}</h4>
                  {toast.message && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed font-medium">
                      {toast.message}
                    </p>
                  )}

                  {toast.onRetry && (
                    <button
                      onClick={() => {
                        toast.onRetry?.();
                        removeToast(toast.id);
                      }}
                      className="mt-2 text-xs font-bold text-brand hover:underline flex items-center gap-1"
                    >
                      Retry action
                    </button>
                  )}
                </div>

                <button
                  onClick={() => removeToast(toast.id)}
                  className="shrink-0 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                  aria-label="Close notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Progress bar */}
              {toast.duration && toast.duration > 0 && (
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{ duration: toast.duration / 1000, ease: 'linear' }}
                  className={`absolute bottom-0 left-0 h-1 ${
                    toast.type === 'error'
                      ? 'bg-rose-500 dark:bg-semantic-crimson'
                      : toast.type === 'success'
                      ? 'bg-emerald-500 dark:bg-semantic-emerald'
                      : toast.type === 'warning'
                      ? 'bg-amber-500 dark:bg-semantic-amber'
                      : 'bg-brand'
                  }`}
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
