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

export const createLazyBrowserTracker = (loadAnalytics = () => import('./analytics')) => {
  let resolvedTracker = null;
  let trackerPromise = null;
  let generation = 0;

  const ensureTracker = () => {
    if (resolvedTracker) return Promise.resolve(resolvedTracker);
    if (!trackerPromise) {
      let rawLoad;
      try {
        rawLoad = Promise.resolve(loadAnalytics());
      } catch (err) {
        rawLoad = Promise.reject(err);
      }
      trackerPromise = rawLoad
        .then((mod) => {
          resolvedTracker = mod.portfolioTracker;
          return resolvedTracker;
        })
        .catch(() => {
          trackerPromise = null;
          return null;
        });
    }
    return trackerPromise;
  };

  const enqueue = (fn) => {
    const gen = generation;
    return ensureTracker().then((tracker) => {
      if (!tracker || gen !== generation) return;
      fn(tracker);
    });
  };

  return {
    observeSections(page) {
      return enqueue((t) => t.observeSections(page));
    },
    getDominantSection() {
      return resolvedTracker ? resolvedTracker.getDominantSection() : null;
    },
    scheduleStart(page) {
      return enqueue((t) => t.scheduleStart(page));
    },
    setPage(page) {
      return enqueue((t) => t.setPage(page));
    },
    startItemTimer(kind, itemConfig) {
      return enqueue((t) => t.startItemTimer(kind, itemConfig));
    },
    endItemTimer(kind, keepalive) {
      return enqueue((t) => t.endItemTimer(kind, keepalive));
    },
    flushAllActiveItems(keepalive) {
      return enqueue((t) => t.flushAllActiveItems(keepalive));
    },
    trackEvent(eventType, payload, options) {
      return enqueue((t) => t.trackEvent(eventType, payload, options));
    },
    stop() {
      generation += 1;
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
