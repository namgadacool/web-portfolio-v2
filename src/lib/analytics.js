import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from './supabase';
import {
  BUSINESS_SECTION_ORDER,
  PORTFOLIO_SECTION_ORDER,
  SECTION_LABELS,
} from '../data/portfolioCatalog';

export { SECTION_LABELS };

// Strictly session-scoped tab identifiers (cleared when browser tab closes).
// Zero cookies & zero persistent localStorage visitor tracking IDs.
const SESSION_STORAGE_KEY = '__lhn_sid_v1';
const SESSION_LAST_TS_KEY = '__lhn_sid_ts_v1';
// Explicit owner opt-out preference flag only (set manually inside /admin)
const IGNORE_STORAGE_KEY = '__lhn_ignore_analytics';

const IDLE_TIMEOUT_MS = 45_000; // Pause engaged reading timer after 45s inactivity
const HEARTBEAT_MS = 12_000; // Lightweight heartbeat every 12s while active
const SESSION_ROLLOVER_MS = 30 * 60 * 1000; // Start a fresh visit after 30 min away
export const BOOT_DEFER_MS = 1200; // Defer telemetry past initial paint & short iOS Haptic Touch link previews
const MAX_ERRORS_PER_SESSION = 3;

const CLIENT_BOT_PATTERN =
  /bot|crawler|spider|headless|puppeteer|playwright|lighthouse|pagespeed|slurp|facebookexternalhit|linkedinbot|slackbot|discordbot|telegrambot/i;

const BUSINESS_SECTIONS = BUSINESS_SECTION_ORDER;
const PORTFOLIO_SECTIONS = PORTFOLIO_SECTION_ORDER;

const generateUuid = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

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

const isLikelyClientBot = () => {
  if (typeof navigator === 'undefined') return true;
  if (navigator.webdriver) return true;
  const ua = navigator.userAgent || '';
  if (!ua || CLIENT_BOT_PATTERN.test(ua)) return true;
  return false;
};

const parseClientBrowserOs = () => {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  let browser = 'Other';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(ua)) browser = 'Opera';
  else if (/FBAN|FBAV/i.test(ua)) browser = 'Facebook In-App';
  else if (/Zalo/i.test(ua)) browser = 'Zalo In-App';
  else if (/LinkedInApp/i.test(ua)) browser = 'LinkedIn In-App';
  else if (/Chrome|CriOS/i.test(ua)) browser = 'Chrome';
  else if (/Firefox|FxiOS/i.test(ua)) browser = 'Firefox';
  else if (/Safari/i.test(ua)) browser = 'Safari';

  let os = 'Other';
  if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Linux/i.test(ua)) os = 'Linux';

  return { browser, os };
};

const classifyReferrer = (referrerUrl, utmSource) => {
  if (utmSource) {
    const clean = utmSource.toLowerCase();
    if (clean.includes('cv') || clean.includes('resume')) return 'Resume / CV Link';
    if (clean.includes('linkedin')) return 'LinkedIn';
    if (clean.includes('facebook') || clean.includes('fb')) return 'Facebook';
    if (clean.includes('zalo')) return 'Zalo';
    if (clean.includes('email') || clean.includes('mail')) return 'Email';
    return utmSource.slice(0, 48);
  }
  if (!referrerUrl) return 'Direct';
  try {
    const u = new URL(referrerUrl);
    const host = u.hostname.toLowerCase();
    if (typeof window !== 'undefined' && host === window.location.hostname.toLowerCase()) {
      return 'Direct';
    }
    if (host.includes('linkedin.')) return 'LinkedIn';
    if (host.includes('facebook.') || host.includes('fb.com') || host.includes('messenger.')) {
      return 'Facebook';
    }
    if (host.includes('google.')) return 'Google';
    if (host.includes('github.')) return 'GitHub';
    if (host.includes('t.co') || host.includes('twitter.') || host.includes('x.com')) {
      return 'X / Twitter';
    }
    if (host.includes('zalo.')) return 'Zalo';
    if (host.includes('youtube.') || host.includes('youtu.be')) return 'YouTube';
    if (host.includes('instagram.')) return 'Instagram';
    if (host.includes('tiktok.')) return 'TikTok';
    return host.replace(/^www\./, '').slice(0, 48);
  } catch {
    return 'Direct';
  }
};

const detectDeviceType = () => {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth || 1280;
  const ua = (navigator.userAgent || '').toLowerCase();
  if (/ipad|tablet/.test(ua) || (w >= 768 && w < 1024 && 'ontouchstart' in window)) {
    return 'tablet';
  }
  if (/mobi|android|iphone|ipod/.test(ua) || w < 768) {
    return 'mobile';
  }
  return 'desktop';
};

const fetchServerVisitContext = async (fetchFn = globalThis.fetch) => {
  if (typeof fetchFn !== 'function') return null;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 2400) : null;
  try {
    const res = await fetchFn('/api/visit-context', {
      method: 'GET',
      cache: 'no-store',
      signal: controller?.signal,
    });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('application/json')) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
};

const postRpc = (
  fnName,
  payload,
  { keepalive = false, fetchFn = globalThis.fetch, configured = isSupabaseConfigured } = {}
) => {
  if (!configured || typeof fetchFn !== 'function') return Promise.resolve();
  const baseUrl = SUPABASE_URL || 'https://placeholder.supabase.co';
  const anonKey = SUPABASE_ANON_KEY || 'anon-key';
  const headers = {
    'Content-Type': 'application/json',
    apikey: anonKey,
  };
  if (!anonKey.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return fetchFn(`${baseUrl}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    keepalive,
  }).catch(() => {
    // Analytics must never interrupt UX
  });
};

export class PortfolioAnalyticsTracker {
  constructor(options = {}) {
    this.isConfigured =
      typeof options.isConfigured === 'function'
        ? options.isConfigured
        : () => isSupabaseConfigured;
    this.fetchFn =
      typeof options.fetchFn === 'function'
        ? options.fetchFn
        : (...args) => globalThis.fetch(...args);
    this.started = false;
    this.starting = false;
    this.bootTimer = null;
    this.visibilityBootHandler = null;
    this.sessionBootstrapped = false;
    this.pendingEvents = [];
    this.sessionId = null;
    this.visitorId = null;
    this.visitorHash = null;
    this.isReturning = false;
    this.entryPage = 'business';
    this.currentPage = 'business';
    this.visitedBusiness = false;
    this.visitedPortfolio = false;
    this.businessMs = 0;
    this.portfolioMs = 0;
    this.businessScrollPct = 0;
    this.portfolioScrollPct = 0;
    this.sectionDwell = {};
    this.visibleRatios = new Map();
    this.activeItems = new Map();
    this.errorCount = 0;
    this.lastActivityAt = Date.now();
    this.hiddenAt = null;
    this.dirty = false;
    this.tickTimer = null;
    this.heartbeatTimer = null;
    this.observer = null;
    this.scrollRaf = null;
    this.meta = {};
  }

  shouldTrack() {
    if (typeof window === 'undefined') return false;
    if (!this.isConfigured()) return false;
    if (isAnalyticsIgnored()) return false;
    if (isLikelyClientBot()) return false;
    const p = window.location.pathname.toLowerCase();
    if (p === '/admin' || p.startsWith('/admin/')) return false;
    return true;
  }

  // Clean up any legacy persistent visitor key from earlier versions
  purgeLegacyPersistentId() {
    try {
      window.localStorage.removeItem('__lhn_vid_v1');
    } catch {
      // Ignore private browsing restrictions
    }
  }

  initSessionIdentifiers(forceNewSession = false, serverVisitorHash = null) {
    this.purgeLegacyPersistentId();

    // Ephemeral session ID in sessionStorage only (cleared when tab closes)
    try {
      const existingSid = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      const lastTs = Number(window.sessionStorage.getItem(SESSION_LAST_TS_KEY) || '0');
      const isExpired = !lastTs || Date.now() - lastTs > SESSION_ROLLOVER_MS;

      if (!forceNewSession && !isExpired && existingSid && /^[0-9a-f-]{36}$/i.test(existingSid)) {
        this.sessionId = existingSid;
      } else {
        this.sessionId = generateUuid();
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, this.sessionId);
      }
      window.sessionStorage.setItem(SESSION_LAST_TS_KEY, String(Date.now()));
    } catch {
      this.sessionId = generateUuid();
    }

    // Daily-rotating anonymous hash (never stored persistently on client device)
    this.visitorHash = serverVisitorHash || this.visitorHash || null;
    this.visitorId = this.visitorHash || this.sessionId;
    this.isReturning = false;
  }

  touchSessionTimestamp() {
    try {
      window.sessionStorage.setItem(SESSION_LAST_TS_KEY, String(Date.now()));
    } catch {
      // Ignore private mode errors
    }
  }

  scheduleStart(initialPage = 'business') {
    if (this.started || this.starting || this.bootTimer || !this.shouldTrack()) return;
    this.currentPage = initialPage === 'portfolio' ? 'portfolio' : 'business';

    const kickOff = () => {
      if (this.bootTimer) {
        clearTimeout(this.bootTimer);
        this.bootTimer = null;
      }
      if (!this.shouldTrack() || document.visibilityState !== 'visible') return;
      this.bootTimer = window.setTimeout(() => {
        this.bootTimer = null;
        if (document.visibilityState === 'visible') {
          this.start(this.currentPage);
        }
      }, BOOT_DEFER_MS);
    };

    if (document.visibilityState === 'visible') {
      kickOff();
    } else if (!this.visibilityBootHandler) {
      this.visibilityBootHandler = () => {
        if (document.visibilityState === 'visible') {
          document.removeEventListener('visibilitychange', this.visibilityBootHandler);
          this.visibilityBootHandler = null;
          kickOff();
        }
      };
      document.addEventListener('visibilitychange', this.visibilityBootHandler);
    }
  }

  async start(initialPage = 'business') {
    if (this.started || this.starting || !this.shouldTrack()) return;
    this.starting = true;

    const serverCtx = await fetchServerVisitContext(this.fetchFn);
    this.starting = false;

    if (!this.shouldTrack() || document.visibilityState !== 'visible') return;
    if (serverCtx?.isBot) return;

    this.started = true;
    const page = initialPage === 'portfolio' ? 'portfolio' : 'business';
    this.entryPage = page;
    this.currentPage = page;
    this.visitedBusiness = page === 'business';
    this.visitedPortfolio = page === 'portfolio';

    this.initSessionIdentifiers(false, serverCtx?.visitorHash || null);

    const params = new URLSearchParams(window.location.search || '');
    const utmSource = params.get('utm_source') || null;
    const utmMedium = params.get('utm_medium') || null;
    const utmCampaign = params.get('utm_campaign') || null;
    const referrerUrl = document.referrer || null;
    const clientUa = parseClientBrowserOs();

    this.meta = {
      referrerSource: classifyReferrer(referrerUrl, utmSource),
      referrerUrl:
        referrerUrl && !referrerUrl.startsWith(window.location.origin)
          ? referrerUrl
          : null,
      utmSource,
      utmMedium,
      utmCampaign,
      deviceType: detectDeviceType(),
      viewportW: window.innerWidth || null,
      viewportH: window.innerHeight || null,
      timezone:
        serverCtx?.timezone ||
        (typeof Intl !== 'undefined'
          ? Intl.DateTimeFormat().resolvedOptions().timeZone || null
          : null),
      language: navigator.language || null,
      countryCode: serverCtx?.countryCode || null,
      countryName: serverCtx?.countryName || null,
      region: serverCtx?.region || null,
      city: serverCtx?.city || null,
      browser: serverCtx?.browser || clientUa.browser,
      os: serverCtx?.os || clientUa.os,
    };

    this.bindListeners();
    this.observeSections(page);

    this.flush({ keepalive: false, isLeaving: false }).then(() => {
      this.sessionBootstrapped = true;
      this.trackEvent('page_view', {
        targetId: page,
        targetLabel: page === 'portfolio' ? '/portfolio' : '/business',
      });
      while (this.pendingEvents.length > 0) {
        const queued = this.pendingEvents.shift();
        postRpc('track_visit_event', queued, {
          fetchFn: this.fetchFn,
          configured: this.isConfigured(),
        });
      }
    });

    this.tickTimer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - this.lastActivityAt > IDLE_TIMEOUT_MS) return;

      if (this.currentPage === 'portfolio') {
        this.portfolioMs += 1000;
      } else {
        this.businessMs += 1000;
      }

      const topSection = this.getDominantSection();
      if (topSection) {
        this.sectionDwell[topSection] = (this.sectionDwell[topSection] || 0) + 1000;
      }

      this.activeItems.forEach((entry) => {
        entry.engagedMs += 1000;
      });

      this.dirty = true;
      this.touchSessionTimestamp();
    }, 1000);

    this.heartbeatTimer = window.setInterval(() => {
      if (this.dirty && document.visibilityState === 'visible') {
        this.flush({ keepalive: false, isLeaving: false });
      }
    }, HEARTBEAT_MS);
  }

  rolloverNewSession() {
    this.sessionBootstrapped = false;
    this.businessMs = 0;
    this.portfolioMs = 0;
    this.businessScrollPct = 0;
    this.portfolioScrollPct = 0;
    this.sectionDwell = {};
    this.entryPage = this.currentPage;
    this.visitedBusiness = this.currentPage === 'business';
    this.visitedPortfolio = this.currentPage === 'portfolio';
    this.initSessionIdentifiers(true, this.visitorHash);

    this.flush({ keepalive: false, isLeaving: false }).then(() => {
      this.sessionBootstrapped = true;
      this.trackEvent('page_view', {
        targetId: this.currentPage,
        targetLabel: this.currentPage === 'portfolio' ? '/portfolio' : '/business',
      });
    });
  }

  bindListeners() {
    const markActive = () => {
      this.lastActivityAt = Date.now();
    };

    const onScroll = () => {
      this.lastActivityAt = Date.now();
      if (this.scrollRaf !== null) return;
      this.scrollRaf = window.requestAnimationFrame(() => {
        this.scrollRaf = null;
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const pct = Math.min(
          100,
          Math.max(0, Math.round((window.scrollY / maxScroll) * 100))
        );
        if (this.currentPage === 'portfolio') {
          if (pct > this.portfolioScrollPct) {
            this.portfolioScrollPct = pct;
            this.dirty = true;
          }
        } else if (pct > this.businessScrollPct) {
          this.businessScrollPct = pct;
          this.dirty = true;
        }
      });
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        this.hiddenAt = Date.now();
        this.touchSessionTimestamp();
        this.flush({ keepalive: true, isLeaving: true, exitReason: 'tab_hidden' });
      } else {
        const awayMs = this.hiddenAt ? Date.now() - this.hiddenAt : 0;
        this.hiddenAt = null;
        this.lastActivityAt = Date.now();
        if (awayMs > SESSION_ROLLOVER_MS) {
          this.rolloverNewSession();
        } else {
          this.flush({ keepalive: false, isLeaving: false });
        }
      }
    };

    const onPageHide = () => {
      this.flushAllActiveItems(true);
      this.flush({ keepalive: true, isLeaving: true, exitReason: 'tab_closed' });
    };

    const onRuntimeError = (e) => {
      if (this.errorCount >= MAX_ERRORS_PER_SESSION) return;
      this.errorCount += 1;
      const msg = String(e?.message || 'Script error').slice(0, 180);
      this.trackEvent('client_error', {
        targetId: 'window_error',
        targetLabel: msg,
        meta: {
          source: e?.filename ? String(e.filename).slice(0, 140) : null,
          line: e?.lineno || null,
        },
      });
    };

    const onPromiseRejection = (e) => {
      if (this.errorCount >= MAX_ERRORS_PER_SESSION) return;
      this.errorCount += 1;
      const reason =
        e?.reason?.message ||
        (typeof e?.reason === 'string' ? e.reason : 'Unhandled promise rejection');
      this.trackEvent('client_error', {
        targetId: 'unhandled_rejection',
        targetLabel: String(reason).slice(0, 180),
      });
    };

    window.addEventListener('pointerdown', markActive, { passive: true });
    window.addEventListener('pointermove', markActive, { passive: true });
    window.addEventListener('keydown', markActive, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('error', onRuntimeError);
    window.addEventListener('unhandledrejection', onPromiseRejection);

    this._cleanupListeners = () => {
      window.removeEventListener('pointerdown', markActive);
      window.removeEventListener('pointermove', markActive);
      window.removeEventListener('keydown', markActive);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('error', onRuntimeError);
      window.removeEventListener('unhandledrejection', onPromiseRejection);
    };
  }

  observeSections(page) {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    this.visibleRatios.clear();
    if (typeof IntersectionObserver === 'undefined') return;

    const ids = page === 'portfolio' ? PORTFOLIO_SECTIONS : BUSINESS_SECTIONS;

    window.setTimeout(() => {
      if (!this.started) return;
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const id = entry.target.id;
            if (!id) return;
            if (entry.isIntersecting) {
              this.visibleRatios.set(id, entry.intersectionRatio);
            } else {
              this.visibleRatios.delete(id);
            }
          });
        },
        { threshold: [0.1, 0.25, 0.45, 0.65, 0.85] }
      );

      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) io.observe(el);
      });
      this.observer = io;
    }, 120);
  }

  getDominantSection() {
    let bestId = null;
    let bestRatio = 0;
    this.visibleRatios.forEach((ratio, id) => {
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestId = id;
      }
    });
    return bestId;
  }

  setPage(nextPage) {
    const normalized = nextPage === 'portfolio' ? 'portfolio' : 'business';
    if (!this.started) {
      this.scheduleStart(normalized);
      return;
    }
    if (this.currentPage === normalized) return;
    this.flushAllActiveItems(false);
    this.currentPage = normalized;
    if (normalized === 'portfolio') this.visitedPortfolio = true;
    if (normalized === 'business') this.visitedBusiness = true;
    this.lastActivityAt = Date.now();
    this.dirty = true;
    this.observeSections(normalized);
    this.flush({ keepalive: false, isLeaving: false });
    this.trackEvent('page_view', {
      targetId: normalized,
      targetLabel: normalized === 'portfolio' ? '/portfolio' : '/business',
    });
  }

  startItemTimer(kind, { targetId, targetLabel, openEvent, closeEvent }) {
    if (!this.started || !this.shouldTrack() || !targetId) return;
    if (this.activeItems.has(kind)) {
      this.endItemTimer(kind, false);
    }
    this.lastActivityAt = Date.now();
    this.activeItems.set(kind, {
      targetId,
      targetLabel: targetLabel || targetId,
      closeEvent: closeEvent || `${kind}_close`,
      engagedMs: 0,
      openedAt: Date.now(),
    });
    this.trackEvent(openEvent || `${kind}_open`, {
      targetId,
      targetLabel: targetLabel || targetId,
    });
  }

  endItemTimer(kind, keepalive = false) {
    const entry = this.activeItems.get(kind);
    if (!entry) return;
    this.activeItems.delete(kind);
    const wallElapsed = Math.max(0, Date.now() - entry.openedAt);
    const durationMs =
      entry.engagedMs > 0 ? entry.engagedMs : Math.min(wallElapsed, 1000);
    this.trackEvent(
      entry.closeEvent,
      {
        targetId: entry.targetId,
        targetLabel: entry.targetLabel,
        durationMs,
      },
      { keepalive }
    );
  }

  flushAllActiveItems(keepalive = false) {
    Array.from(this.activeItems.keys()).forEach((kind) => {
      this.endItemTimer(kind, keepalive);
    });
  }

  trackEvent(
    eventType,
    { targetId = null, targetLabel = null, durationMs = null, meta = {} } = {},
    { keepalive = false } = {}
  ) {
    if (!this.started || !this.shouldTrack()) return;
    this.lastActivityAt = Date.now();
    const payload = {
      p_session_id: this.sessionId,
      p_visitor_id: this.visitorId,
      p_page: this.currentPage,
      p_event_type: eventType,
      p_target_id: targetId,
      p_target_label: targetLabel,
      p_duration_ms: durationMs !== null ? Math.round(durationMs) : null,
      p_meta: meta || {},
    };
    if (!this.sessionBootstrapped && !keepalive) {
      this.pendingEvents.push(payload);
      return;
    }
    postRpc('track_visit_event', payload, {
      keepalive,
      fetchFn: this.fetchFn,
      configured: this.isConfigured(),
    });
  }

  flush({ keepalive = false, isLeaving = false, exitReason = null } = {}) {
    if (!this.started || !this.shouldTrack()) return Promise.resolve();
    this.dirty = false;
    return postRpc(
      'track_session_ping',
      {
        p_session_id: this.sessionId,
        p_visitor_id: this.visitorId,
        p_visitor_hash: this.visitorHash,
        p_is_returning: this.isReturning,
        p_entry_page: this.entryPage,
        p_current_page: this.currentPage,
        p_visited_business: this.visitedBusiness,
        p_visited_portfolio: this.visitedPortfolio,
        p_business_ms: this.businessMs,
        p_portfolio_ms: this.portfolioMs,
        p_business_scroll_pct: this.businessScrollPct,
        p_portfolio_scroll_pct: this.portfolioScrollPct,
        p_section_dwell: this.sectionDwell,
        p_referrer_source: this.meta.referrerSource,
        p_referrer_url: this.meta.referrerUrl,
        p_utm_source: this.meta.utmSource,
        p_utm_medium: this.meta.utmMedium,
        p_utm_campaign: this.meta.utmCampaign,
        p_device_type: this.meta.deviceType,
        p_viewport_w: this.meta.viewportW,
        p_viewport_h: this.meta.viewportH,
        p_timezone: this.meta.timezone,
        p_language: this.meta.language,
        p_country_code: this.meta.countryCode,
        p_country_name: this.meta.countryName,
        p_region: this.meta.region,
        p_city: this.meta.city,
        p_browser: this.meta.browser,
        p_os: this.meta.os,
        p_is_leaving: isLeaving,
        p_exit_reason: exitReason,
      },
      {
        keepalive,
        fetchFn: this.fetchFn,
        configured: this.isConfigured(),
      }
    );
  }

  stop() {
    if (this.bootTimer) {
      clearTimeout(this.bootTimer);
      this.bootTimer = null;
    }
    if (this.visibilityBootHandler) {
      document.removeEventListener('visibilitychange', this.visibilityBootHandler);
      this.visibilityBootHandler = null;
    }
    if (!this.started) return;
    this.flushAllActiveItems(true);
    this.flush({ keepalive: true, isLeaving: true, exitReason: 'navigated_away' });
    this.started = false;
    if (this.tickTimer) clearInterval(this.tickTimer);
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    if (this.observer) this.observer.disconnect();
    if (this.scrollRaf !== null) window.cancelAnimationFrame(this.scrollRaf);
    if (this._cleanupListeners) this._cleanupListeners();
  }
}

export const portfolioTracker = new PortfolioAnalyticsTracker();
