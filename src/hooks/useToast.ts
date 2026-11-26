import { useContext } from 'react';
import { ToastContext, type ToastContextValue } from '@/contexts/toastContextValue';

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast harus digunakan di dalam ToastProvider.');
  }
  return ctx;
}
