import React from 'react';
import { useStore } from '../context/StoreContext';
import Icon from './Icon';

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  const iconName =
    toast.variant === 'error'
      ? 'error'
      : toast.variant === 'warning'
      ? 'warning'
      : 'check_circle';

  const iconColor =
    toast.variant === 'error'
      ? 'text-light-error-container'
      : 'text-gold-accent';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-5 left-4 right-4 sm:right-auto sm:left-5 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-4 py-3 rounded shadow-xl flex items-center gap-2.5 text-body-sm max-w-sm border border-gold-accent/30 animate-fade-in"
    >
      <Icon name={iconName} className={`text-title-md shrink-0 ${iconColor}`} />
      <span>{toast.message}</span>
    </div>
  );
}
