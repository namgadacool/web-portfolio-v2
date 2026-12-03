export const BOOT_DEFER_MS = 1200;

const IGNORE_STORAGE_KEY = '__lhn_ignore_analytics';

export const isAnalyticsIgnored = () => {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(IGNORE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
};

export const setAnalyticsIgnored = (ignored) => {
  if (typeof window === 'undefined') return;
  try {
    if (ignored) {
      window.localStorage.setItem(IGNORE_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(IGNORE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in private browsing
  }
};
