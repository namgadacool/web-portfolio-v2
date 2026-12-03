import {
  BOOT_DEFER_MS,
  portfolioTracker,
  isAnalyticsIgnored,
  setAnalyticsIgnored,
} from './analytics';

export { BOOT_DEFER_MS, isAnalyticsIgnored, setAnalyticsIgnored };

const toAnalyticsPage = (mode) => (mode === 'creative' || mode === 'portfolio' ? 'portfolio' : 'business');

export const createTelemetryAdapter = (tracker = portfolioTracker) => ({
  BOOT_DEFER_MS,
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

export const telemetryAdapter = createTelemetryAdapter(portfolioTracker);
