import { useEffect, useState } from 'react';

const getCompactMediaQuery = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(max-width: 1023px)')
    : null;

export const useCompactTouchViewport = () => {
  const [isCompact, setIsCompact] = useState(() => Boolean(getCompactMediaQuery()?.matches));

  useEffect(() => {
    const mq = getCompactMediaQuery();
    if (!mq) return undefined;
    const onChange = (e) => setIsCompact(e.matches);
    setIsCompact(mq.matches);
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  return isCompact;
};
