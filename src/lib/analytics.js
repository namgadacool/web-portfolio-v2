import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from './supabase';

const VISITOR_STORAGE_KEY = '__lhn_vid_v1';
const SESSION_STORAGE_KEY = '__lhn_sid_v1';
const IGNORE_STORAGE_KEY = '__lhn_ignore_analytics';

const IDLE_TIMEOUT_MS = 45_000; // Stop counting dwell time if user is idle for 45s
const HEARTBEAT_MS = 15_000; // Send lightweight heartbeat every 15s when active

export const SECTION_LABELS = {
  // Business (/business)
  'biz-hero': 'Hero & Summary',
  work: 'Work Experience',
  education: 'Education & IELTS',
  contact: 'Contact Footer',
  // Portfolio (/portfolio)
  'creative-hero': 'Hero & Studio Bio',
  'creative-works': 'Featured Works',
  'creative-videos': 'Video Production',
  'creative-other': 'Other Projects',
  'creative-craft': 'Tools & Craft',
  'creative-contact': 'Studio Contact',
};

const BUSINESS_SECTIONS = ['biz-hero', 'work', 'education', 'contact'];
const PORTFOLIO_SECTIONS = [
  'creative-hero',
  'creative-works',
  'creative-videos',
  'creative-other',
  'creative-craft',
  'creative-contact',
];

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

const postRpc = (fnName, payload, { keepalive = false } = {}) => {
  if (!isSupabaseConfigured || typeof fetch === 'undefined') return Promise.resolve();
  const headers = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY,
  };
  if (!SUPABASE_ANON_KEY.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  return fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    keepalive,
  }).catch(() => {});
};

class PortfolioAnalyticsTracker {
  constructor() {
    this.started = false;
    this.sessionBootstrapped = false;
    this.pendingEvents = [];
    this.sessionId = null;
    this.visitorId = null;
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
    this.lastActivityAt = Date.now();
    this.dirty = false;
    this.tickTimer = null;
    this.heartbeatTimer = null;
    this.observer = null;
    this.scrollRaf = null;
    this.meta = {};
  }

  shouldTrack() {
    if (typeof window === 'undefined') return false;
    if (!isSupabaseConfigured) return false;
    if (isAnalyticsIgnored()) return false;
    const p = window.location.pathname.toLowerCase();
    if (p === '/admin' || p.startsWith('/admin/')) return false;
    return true;
  }

  start(initialPage = 'business') {
    if (this.started || !this.shouldTrack()) return;
    this.started = true;

    const page = initialPage === 'portfolio' ? 'portfolio' : 'business';
    this.entryPage = page;
    this.currentPage = page;
    this.visitedBusiness = page === 'business';
    this.visitedPortfolio = page === 'portfolio';

    // Identify returning vs new visitor
    try {
      const existingVid = window.localStorage.getItem(VISITOR_STORAGE_KEY);
      if (existingVid && existingVid.length >= 8) {
        this.visitorId = existingVid;
        this.isReturning = true;
      } else {
        this.visitorId = generateUuid();
        this.isReturning = false;
        window.localStorage.setItem(VISITOR_STORAGE_KEY, this.visitorId);
      }
    } catch {
      this.visitorId = generateUuid();
      this.isReturning = false;
    }

    // Reuse session ID across soft refreshes in the same browser tab
    try {
      const existingSid = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (existingSid && /^[0-9a-f-]{36}$/i.test(existingSid)) {
        this.sessionId = existingSid;
      } else {
        this.sessionId = generateUuid();
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, this.sessionId);
      }
    } catch {
      this.sessionId = generateUuid();
    }

    const params = new URLSearchParams(window.location.search || '');
    const utmSource = params.get('utm_source') || null;
    const utmMedium = params.get('utm_medium') || null;
    const utmCampaign = params.get('utm_campaign') || null;
    const referrerUrl = document.referrer || null;

    this.meta = {
      referrerSource: classifyReferrer(referrerUrl, utmSource),
      referrerUrl: referrerUrl && !referrerUrl.startsWith(window.location.origin) ? referrerUrl : null,
      utmSource,
      utmMedium,
      utmCampaign,
      deviceType: detectDeviceType(),
      viewportW: window.innerWidth || null,
      viewportH: window.innerHeight || null,
      timezone:
        typeof Intl !== 'undefined'
          ? Intl.DateTimeFormat().resolvedOptions().timeZone || null
          : null,
      language: navigator.language || null,
    };

    this.bindListeners();
    this.observeSections(page);

    // Bootstrap session row first, then flush any early queued events
    this.flush(false).then(() => {
      this.sessionBootstrapped = true;
      this.trackEvent('page_view', {
        targetId: page,
        targetLabel: page === 'portfolio' ? '/portfolio' : '/business',
      });
      while (this.pendingEvents.length > 0) {
        const queued = this.pendingEvents.shift();
        postRpc('track_visit_event', queued);
      }
    });

    // 1-second active-engaged tick (zero layout reads, pure memory increment)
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
      this.dirty = true;
    }, 1000);

    // Periodic lightweight heartbeat
    this.heartbeatTimer = window.setInterval(() => {
      if (this.dirty && document.visibilityState === 'visible') {
        this.flush(false);
      }
    }, HEARTBEAT_MS);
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
        const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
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
        this.flush(true);
      } else {
        this.lastActivityAt = Date.now();
      }
    };

    const onPageHide = () => {
      this.flush(true);
    };

    window.addEventListener('pointerdown', markActive, { passive: true });
    window.addEventListener('keydown', markActive, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);

    this._cleanupListeners = () => {
      window.removeEventListener('pointerdown', markActive);
      window.removeEventListener('keydown', markActive);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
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

    // Wait one tick for React to mount the active page's sections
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
      this.start(normalized);
      return;
    }
    if (this.currentPage === normalized) return;
    this.currentPage = normalized;
    if (normalized === 'portfolio') this.visitedPortfolio = true;
    if (normalized === 'business') this.visitedBusiness = true;
    this.lastActivityAt = Date.now();
    this.dirty = true;
    this.observeSections(normalized);
    this.flush(false);
    this.trackEvent('page_view', {
      targetId: normalized,
      targetLabel: normalized === 'portfolio' ? '/portfolio' : '/business',
    });
  }

  trackEvent(eventType, { targetId = null, targetLabel = null, durationMs = null, meta = {} } = {}) {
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
    if (!this.sessionBootstrapped) {
      this.pendingEvents.push(payload);
      return;
    }
    postRpc('track_visit_event', payload);
  }

  flush(keepalive = false) {
    if (!this.started || !this.shouldTrack()) return Promise.resolve();
    this.dirty = false;
    return postRpc(
      'track_session_ping',
      {
        p_session_id: this.sessionId,
        p_visitor_id: this.visitorId,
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
      },
      { keepalive }
    );
  }

  stop() {
    if (!this.started) return;
    this.flush(true);
    this.started = false;
    if (this.tickTimer) clearInterval(this.tickTimer);
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    if (this.observer) this.observer.disconnect();
    if (this.scrollRaf !== null) window.cancelAnimationFrame(this.scrollRaf);
    if (this._cleanupListeners) this._cleanupListeners();
  }
}

export const portfolioTracker = new PortfolioAnalyticsTracker();
