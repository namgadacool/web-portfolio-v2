import {
  BUSINESS_SECTION_ORDER,
  PORTFOLIO_SECTION_ORDER,
  SECTION_LABELS,
} from '../data/coreCatalog';
import {
  BOOT_DEFER_MS,
  isAnalyticsIgnored,
  setAnalyticsIgnored,
} from './analyticsPrefs';

export { BOOT_DEFER_MS, SECTION_LABELS, isAnalyticsIgnored, setAnalyticsIgnored };

const toAnalyticsPage = (mode) =>
  mode === 'creative' || mode === 'portfolio' ? 'portfolio' : 'business';

export const getSectionOrder = (mode = 'business') =>
  toAnalyticsPage(mode) === 'portfolio' ? PORTFOLIO_SECTION_ORDER : BUSINESS_SECTION_ORDER;

const createLazyBrowserTracker = () => {
  let resolvedTracker = null;
  let trackerPromise = null;
  let stopped = false;

  const ensureTracker = () => {
    if (resolvedTracker) return Promise.resolve(resolvedTracker);
    if (!trackerPromise) {
      trackerPromise = import('./analytics').then((mod) => {
        resolvedTracker = mod.portfolioTracker;
        return resolvedTracker;
      });
    }
    return trackerPromise;
  };

  return {
    observeSections(page) {
      ensureTracker().then((t) => {
        if (!stopped) t.observeSections(page);
      });
    },
    getDominantSection() {
      return resolvedTracker ? resolvedTracker.getDominantSection() : null;
    },
    scheduleStart(page) {
      stopped = false;
      ensureTracker().then((t) => {
        if (!stopped) t.scheduleStart(page);
      });
    },
    setPage(page) {
      stopped = false;
      ensureTracker().then((t) => {
        if (!stopped) t.setPage(page);
      });
    },
    startItemTimer(kind, itemConfig) {
      ensureTracker().then((t) => {
        if (!stopped) t.startItemTimer(kind, itemConfig);
      });
    },
    endItemTimer(kind, keepalive) {
      resolvedTracker?.endItemTimer(kind, keepalive);
    },
    flushAllActiveItems(keepalive) {
      resolvedTracker?.flushAllActiveItems(keepalive);
    },
    trackEvent(eventType, payload, options) {
      ensureTracker().then((t) => {
        if (!stopped) t.trackEvent(eventType, payload, options);
      });
    },
    stop() {
      stopped = true;
      resolvedTracker?.stop();
    },
  };
};

export const createTelemetryAdapter = (tracker = createLazyBrowserTracker()) => ({
  BOOT_DEFER_MS,
  getSectionOrder,
  observeSections(mode = 'business') {
    tracker.observeSections(toAnalyticsPage(mode));
    return getSectionOrder(mode);
  },
  getDominantSection() {
    return tracker.getDominantSection();
  },
  startDeferred(mode = 'business') {
    tracker.scheduleStart(toAnalyticsPage(mode));
  },
  switchMode(mode) {
    tracker.setPage(toAnalyticsPage(mode));
  },
  openItem(kind, itemConfig) {
    tracker.startItemTimer(kind, itemConfig);
  },
  closeItem(kind, keepalive = false) {
    tracker.endItemTimer(kind, keepalive);
  },
  flushAllActiveItems(keepalive = false) {
    tracker.flushAllActiveItems(keepalive);
  },
  trackAction(eventType, payload = {}, options = {}) {
    tracker.trackEvent(eventType, payload, options);
  },
  stop() {
    tracker.stop();
  },
});

export const telemetryAdapter = createTelemetryAdapter();
