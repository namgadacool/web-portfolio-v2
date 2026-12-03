import {
  BUSINESS_SECTION_ORDER,
  PORTFOLIO_SECTION_ORDER,
  SECTION_LABELS,
} from '../data/portfolioCatalog';
import {
  BOOT_DEFER_MS,
  portfolioTracker,
  isAnalyticsIgnored,
  setAnalyticsIgnored,
} from './analytics';

export { BOOT_DEFER_MS, SECTION_LABELS, isAnalyticsIgnored, setAnalyticsIgnored };

const toAnalyticsPage = (mode) =>
  mode === 'creative' || mode === 'portfolio' ? 'portfolio' : 'business';

export const getSectionOrder = (mode = 'business') =>
  toAnalyticsPage(mode) === 'portfolio' ? PORTFOLIO_SECTION_ORDER : BUSINESS_SECTION_ORDER;

export const createTelemetryAdapter = (tracker = portfolioTracker) => ({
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

export const telemetryAdapter = createTelemetryAdapter(portfolioTracker);
