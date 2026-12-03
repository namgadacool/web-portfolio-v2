import { useEffect } from 'react';

/**
 * Shared keydown + scroll-lock lifecycle for modals and drawers.
 */
export const useModalBodyLock = (isOpen, onKeyDown) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onKeyDown]);
};
