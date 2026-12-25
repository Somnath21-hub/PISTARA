import { useEffect } from 'react';

/**
 * Shared accessible dialog/drawer behavior:
 * - Moves focus to closeRef on open and restores previous focus on close
 * - Locks body scroll while open
 * - Closes on Escape key
 */
export default function useDialogBehavior(isOpen, onClose, closeRef) {
  useEffect(() => {
    if (!isOpen) return;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef?.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [isOpen, onClose, closeRef]);
}
