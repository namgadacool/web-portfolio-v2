import { useEffect } from 'react';

/**
 * Shared keydown + scroll-lock lifecycle for modals and drawers.
 * Compensates body paddingRight for classic scrollbars to prevent horizontal layout jumps.
 */
export const useModalBodyLock = (isOpen, onKeyDown) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      typeof window !== 'undefined'
        ? window.innerWidth - document.documentElement.clientWidth
        : 0;

    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [isOpen, onKeyDown]);
};
