import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  supabase,
  isSupabaseConfigured,
  PRIMARY_ADMIN_EMAIL,
} from '../lib/supabase';
import {
  SECTION_LABELS,
  isAnalyticsIgnored,
  setAnalyticsIgnored,
} from '../lib/analytics';

// ============================================================================
// SELF-CONTAINED MINIMAL SVG ICONS
// ============================================================================

const Icon = ({ className = 'w-4 h-4', children }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {children}
  </svg>
);

const ShieldIcon = (p) => (
  <Icon {...p}>
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
  </Icon>
);
const RefreshIcon = (p) => (
  <Icon {...p}>
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <path d="M16 16h5v5" />
  </Icon>
);
const LogOutIcon = (p) => (
  <Icon {...p}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" x2="9" y1="12" y2="12" />
  </Icon>
);
const CopyIcon = (p) => (
  <Icon {...p}>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </Icon>
);
const CheckIcon = (p) => (
  <Icon {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
);
const TrashIcon = (p) => (
  <Icon {...p}>
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </Icon>
);
const PlusIcon = (p) => (
  <Icon {...p}>
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </Icon>
);
const ExternalIcon = (p) => (
  <Icon {...p}>
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </Icon>
);
const ChevronDownIcon = (p) => (
  <Icon {...p}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
);
const CalendarIcon = (p) => (
  <Icon {...p}>
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <line x1="16" x2="16" y1="2" y2="6" />
    <line x1="8" x2="8" y1="2" y2="6" />
    <line x1="3" x2="21" y1="10" y2="10" />
  </Icon>
);
const ActivityIcon = (p) => (
  <Icon {...p}>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </Icon>
);
const GlobeIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
    <path d="M2 12h20" />
  </Icon>
);
const DownloadIcon = (p) => (
  <Icon {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </Icon>
);

const GoogleLogo = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
    />
  </svg>
);

// ============================================================================
// CATALOG METADATA, GEO & TIME FORMATTING HELPERS
// ============================================================================

const PORTFOLIO_PROJECT_CATALOG = [
  { id: 'viettel-ai-race-2026', title: 'Viettel AI Race 2026', org: 'Viettel Group' },
  { id: 'viettel-talent-ecosystem', title: 'Viettel Talent 2026', org: 'Viettel Group' },
  { id: 'bullseye-in-s19ht', title: 'Bullseye in S19HT', org: 'FTU Forum' },
  { id: 'nhts-ftu-2025', title: 'FTU Open Day 2025', org: 'FTU' },
  { id: 'ftu-admissions-social', title: 'FTU Admissions Social Suite', org: 'FTU' },
  { id: 'ctv-nhts-station-63', title: 'Station 63 - Crew Recruitment', org: 'FTU' },
];

const countryCodeToFlag = (code) => {
  if (!code || code.length !== 2) return '🌐';
  const cc = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return '🌐';
  return String.fromCodePoint(
    127397 + cc.charCodeAt(0),
    127397 + cc.charCodeAt(1)
  );
};

const formatLocation = (s) => {
  const flag = countryCodeToFlag(s.country_code);
  const country = s.country_name || s.country_code || null;
  if (s.city && country) {
    return { flag, label: `${s.city}, ${s.country_code || country}`, full: `${s.city}, ${country}` };
  }
  if (country) {
    return { flag, label: country, full: country };
  }
  if (s.timezone) {
    const cityGuess = s.timezone.split('/').pop()?.replace(/_/g, ' ');
    return { flag: '🌐', label: `${cityGuess} (TZ)`, full: s.timezone };
  }
  return { flag: '🌐', label: 'Unknown', full: 'Unknown' };
};

const formatDateInput = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatClockTime = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
};

const formatDayLabel = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  const todayStr = formatDateInput(new Date());
  const yestStr = formatDateInput(new Date(Date.now() - 86400000));
  const dStr = formatDateInput(d);
  if (dStr === todayStr) return 'Today';
  if (dStr === yestStr) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
};

const formatDuration = (ms) => {
  const sec = Math.max(0, Math.round((ms || 0) / 1000));
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m < 60) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return `${h}h ${rm}m`;
};

const formatRelativeTime = (iso) => {
  if (!iso) return '—';
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  );
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const EVENT_FRIENDLY_LABELS = {
  page_view: 'Viewed page',
  mode_switch: 'Switched mode',
  experience_open: 'Opened experience',
  experience_close: 'Closed experience',
  project_open: 'Clicked portfolio project',
  project_close: 'Closed portfolio project',
  video_play: 'Played video',
  video_close: 'Closed video',
  other_project_open: 'Viewed standalone piece',
  other_project_close: 'Closed standalone piece',
  resume_preview: 'Opened resume preview',
  resume_download: 'Downloaded Resume PDF',
  resume_print: 'Printed Resume',
  contact_copy: 'Copied contact info',
  keyword_filter: 'Clicked skill keyword',
  category_filter: 'Filtered design category',
  client_error: 'Client runtime error',
};

const BUSINESS_SECTION_ORDER = ['biz-hero', 'work', 'education', 'contact'];
const PORTFOLIO_SECTION_ORDER = [
  'creative-hero',
  'creative-works',
  'creative-videos',
  'creative-other',
  'creative-craft',
  'creative-contact',
];

const RANGE_OPTIONS = [
  { id: '24h', label: '24h', ms: 24 * 3600 * 1000 },
  { id: '7d', label: '7d', ms: 7 * 24 * 3600 * 1000 },
  { id: '30d', label: '30d', ms: 30 * 24 * 3600 * 1000 },
  { id: 'all', label: 'All', ms: null },
  { id: 'custom', label: 'Custom', ms: null },
];

// Union-Find helper to deduplicate Unique Visitors across visitor_id (localStorage) + visitor_hash (IP+browser)
const deduplicateVisitors = (sessionsList) => {
  const parent = new Map();
  const find = (x) => {
    if (!parent.has(x)) parent.set(x, x);
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r);
    let curr = x;
    while (curr !== r) {
      const nxt = parent.get(curr);
      parent.set(curr, r);
      curr = nxt;
    }
    return r;
  };
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(rb, ra);
  };

  sessionsList.forEach((s) => {
    const vidKey = `id:${s.visitor_id}`;
    find(vidKey);
    if (s.visitor_hash) {
      const hashKey = `h:${s.visitor_hash}`;
      find(hashKey);
      union(vidKey, hashKey);
    }
  });

  // Assign friendly sequential Visitor # numbers ordered by earliest visit
  const earliestByRoot = new Map();
  sessionsList.forEach((s) => {
    const root = find(`id:${s.visitor_id}`);
    const t = new Date(s.started_at).getTime();
    if (!earliestByRoot.has(root) || t < earliestByRoot.get(root)) {
      earliestByRoot.set(root, t);
    }
  });

  const sortedRoots = [...earliestByRoot.entries()]
    .sort((a, b) => a[1] - b[1])
    .map(([root]) => root);

  const rootToNumber = new Map();
  sortedRoots.forEach((root, idx) => {
    rootToNumber.set(root, idx + 1);
  });

  const sessionToVisitorNum = new Map();
  const sessionToRoot = new Map();
  sessionsList.forEach((s) => {
    const root = find(`id:${s.visitor_id}`);
    sessionToRoot.set(s.session_id, root);
    sessionToVisitorNum.set(s.session_id, rootToNumber.get(root));
  });

  return {
    uniqueCount: sortedRoots.length,
    sessionToVisitorNum,
    sessionToRoot,
  };
};

// ============================================================================
// ADMIN DASHBOARD COMPONENT
// ============================================================================

export default function AdminDashboard() {
  const [authStatus, setAuthStatus] = useState(
    isSupabaseConfigured ? 'checking' : 'unconfigured'
  );
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState('');

  // Range & Custom Timeline State
  const [range, setRange] = useState('30d');
  const [customStart, setCustomStart] = useState(() =>
    formatDateInput(new Date(Date.now() - 13 * 24 * 3600 * 1000))
  );
  const [customEnd, setCustomEnd] = useState(() => formatDateInput(new Date()));

  const [activeTab, setActiveTab] = useState('overview'); // overview | content | sessions | health | settings
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [sessions, setSessions] = useState([]);
  const [events, setEvents] = useState([]);
  const [admins, setAdmins] = useState([]);

  // Real-time Auto-Refresh State (Free Supabase Realtime + 15s visible-tab fallback)
  const [liveEnabled, setLiveEnabled] = useState(true);
  const [realtimeStatus, setRealtimeStatus] = useState('connecting');
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);
  const debounceFetchRef = useRef(null);

  // Website Health Monitor State
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthReport, setHealthReport] = useState(null);

  // Visits & Visitors Controls
  const [ignoreSelf, setIgnoreSelf] = useState(() => isAnalyticsIgnored());
  const [visitViewMode, setVisitViewMode] = useState('log'); // log | grouped
  const [sessionFilter, setSessionFilter] = useState('all'); // all | online | high_intent | both | business | portfolio
  const [expandedSessionId, setExpandedSessionId] = useState(null);
  const [expandedVisitorNum, setExpandedVisitorNum] = useState(null);

  // Admin management + UTM builder state
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminActionMsg, setAdminActionMsg] = useState('');
  const [utmPage, setUtmPage] = useState('business');
  const [utmSource, setUtmSource] = useState('cv_pdf');
  const [utmCampaign, setUtmCampaign] = useState('2027_applications');
  const [copiedId, setCopiedId] = useState('');

  useEffect(() => {
    document.title = 'Admin Console · Portfolio Analytics';
    document.documentElement.style.backgroundColor = '#F5F5F7';
    document.body.style.backgroundColor = '#F5F5F7';

    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    const prevContent = meta.content;
    meta.content = 'noindex, nofollow';

    return () => {
      if (prevContent) meta.content = prevContent;
      else meta.remove();
    };
  }, []);

  const verifyAdminSession = useCallback(async (session) => {
    if (!supabase || !session?.user) {
      setUser(null);
      setAuthStatus('signed_out');
      return;
    }

    const email = (session.user.email || '').toLowerCase().trim();
    const provider = session.user.app_metadata?.provider || '';

    const { data, error } = await supabase
      .from('admin_allowlist')
      .select('email, is_primary, added_by, created_at')
      .order('is_primary', { ascending: false })
      .order('created_at', { ascending: true });

    const isAllowed =
      !error &&
      Array.isArray(data) &&
      provider === 'google' &&
      data.some((row) => row.email === email);

    if (!isAllowed) {
      await supabase.auth.signOut();
      setUser(null);
      setAuthError(
        `Account "${email || 'unknown'}" is not authorized to access this admin console.`
      );
      setAuthStatus('unauthorized');
      return;
    }

    if (!isAnalyticsIgnored()) {
      setAnalyticsIgnored(true);
      setIgnoreSelf(true);
    }

    setUser(session.user);
    setAdmins(data);
    setAuthError('');
    setAuthStatus('authorized');
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      verifyAdminSession(data?.session || null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      verifyAdminSession(session || null);
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  }, [verifyAdminSession]);

  const customRangeInvalid =
    range === 'custom' &&
    Boolean(customStart && customEnd && customStart > customEnd);

  const resolvedWindow = useMemo(() => {
    if (range === 'custom') {
      const fromIso = customStart
        ? new Date(`${customStart}T00:00:00`).toISOString()
        : null;
      const toIso = customEnd
        ? new Date(`${customEnd}T23:59:59.999`).toISOString()
        : null;
      return { fromIso, toIso };
    }
    const opt = RANGE_OPTIONS.find((r) => r.id === range);
    if (!opt?.ms) return { fromIso: null, toIso: null };
    return {
      fromIso: new Date(Date.now() - opt.ms).toISOString(),
      toIso: null,
    };
  }, [range, customStart, customEnd]);

  const fetchAnalytics = useCallback(
    async ({ silent = false } = {}) => {
      if (!supabase || authStatus !== 'authorized') return;
      if (customRangeInvalid) return;
      if (!silent) setLoadingData(true);
      setDataError('');

      try {
        const { fromIso, toIso } = resolvedWindow;

        let sessQuery = supabase
          .from('analytics_sessions')
          .select('*')
          .order('started_at', { ascending: false })
          .limit(2000);

        let evQuery = supabase
          .from('analytics_events')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5000);

        if (fromIso) {
          sessQuery = sessQuery.gte('started_at', fromIso);
          evQuery = evQuery.gte('created_at', fromIso);
        }
        if (toIso) {
          sessQuery = sessQuery.lte('started_at', toIso);
          evQuery = evQuery.lte('created_at', toIso);
        }

        const [sessRes, evRes, admRes] = await Promise.all([
          sessQuery,
          evQuery,
          supabase
            .from('admin_allowlist')
            .select('email, is_primary, added_by, created_at')
            .order('is_primary', { ascending: false })
            .order('created_at', { ascending: true }),
        ]);

        if (sessRes.error) throw sessRes.error;
        if (evRes.error) throw evRes.error;

        setSessions(sessRes.data || []);
        setEvents(evRes.data || []);
        if (!admRes.error && admRes.data) setAdmins(admRes.data);
        setLastUpdatedAt(new Date());
      } catch (err) {
        setDataError(err?.message || 'Could not load analytics data.');
      } finally {
        if (!silent) setLoadingData(false);
      }
    },
    [authStatus, resolvedWindow, customRangeInvalid]
  );

  useEffect(() => {
    if (authStatus === 'authorized') {
      fetchAnalytics({ silent: false });
    }
  }, [authStatus, fetchAnalytics]);

  // Real-time Auto-Refresh
  useEffect(() => {
    if (authStatus !== 'authorized' || !supabase) return;
    if (!liveEnabled) {
      setRealtimeStatus('paused');
      return;
    }

    const triggerDebouncedRefresh = () => {
      if (document.visibilityState !== 'visible') return;
      if (debounceFetchRef.current) clearTimeout(debounceFetchRef.current);
      debounceFetchRef.current = setTimeout(() => {
        fetchAnalytics({ silent: true });
      }, 1200);
    };

    setRealtimeStatus('connecting');

    const channel = supabase
      .channel('portfolio-admin-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'analytics_sessions' },
        triggerDebouncedRefresh
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'analytics_events' },
        triggerDebouncedRefresh
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('live');
        } else if (
          status === 'CHANNEL_ERROR' ||
          status === 'TIMED_OUT' ||
          status === 'CLOSED'
        ) {
          setRealtimeStatus('polling');
        }
      });

    const pollInterval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchAnalytics({ silent: true });
      }
    }, 15_000);

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchAnalytics({ silent: true });
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearInterval(pollInterval);
      document.removeEventListener('visibilitychange', onVisible);
      if (debounceFetchRef.current) clearTimeout(debounceFetchRef.current);
      supabase.removeChannel(channel);
    };
  }, [authStatus, liveEnabled, fetchAnalytics]);

  // ==========================================================================
  // LIVE WEBSITE HEALTH & STATUS MONITOR (INCLUDING /api/visit-context GEO)
  // ==========================================================================

  const runHealthChecks = useCallback(async () => {
    if (authStatus !== 'authorized') return;
    setHealthLoading(true);

    const probeUrl = async (label, url, method = 'HEAD', expectType = null) => {
      const start = performance.now();
      try {
        const res = await fetch(url, { method, cache: 'no-store' });
        const ms = Math.round(performance.now() - start);
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        const typeOk = expectType ? ct.includes(expectType) : true;
        const ok = res.ok && typeOk;
        let extra = '';
        if (ok && expectType === 'json') {
          const j = await res.json().catch(() => null);
          if (j?.city || j?.countryCode) {
            extra = ` · Geo: ${[j.city, j.countryCode].filter(Boolean).join(', ')}`;
          }
        }
        return {
          id: url,
          label,
          url,
          ok,
          status: res.status,
          ms,
          detail: ok
            ? `HTTP ${res.status} · ${ms}ms${extra}`
            : !res.ok
            ? `HTTP ${res.status} error`
            : `Unexpected content-type (${ct || 'none'})`,
        };
      } catch (err) {
        return {
          id: url,
          label,
          url,
          ok: false,
          status: 0,
          ms: Math.round(performance.now() - start),
          detail: err?.message || 'Network unreachable',
        };
      }
    };

    const probeSupabase = async () => {
      if (!supabase) {
        return {
          id: 'supabase-db',
          label: 'Supabase Database & Auth API',
          url: 'PostgreSQL / RLS',
          ok: false,
          status: 0,
          ms: 0,
          detail: 'Supabase not configured',
        };
      }
      const start = performance.now();
      try {
        const { error } = await supabase
          .from('admin_allowlist')
          .select('email', { head: true, count: 'exact' });
        const ms = Math.round(performance.now() - start);
        if (error) throw error;
        return {
          id: 'supabase-db',
          label: 'Supabase Database & RLS API',
          url: 'PostgreSQL (Free Tier)',
          ok: true,
          status: 200,
          ms,
          detail: ms > 1500 ? `Slow response · ${ms}ms` : `Healthy · ${ms}ms`,
          slow: ms > 1500,
        };
      } catch (err) {
        return {
          id: 'supabase-db',
          label: 'Supabase Database & RLS API',
          url: 'PostgreSQL (Free Tier)',
          ok: false,
          status: 500,
          ms: Math.round(performance.now() - start),
          detail: err?.message || 'Database unreachable (may be paused)',
        };
      }
    };

    const checks = await Promise.all([
      probeUrl('Business Page (/business)', '/business', 'GET'),
      probeUrl('Portfolio Page (/portfolio)', '/portfolio', 'GET'),
      probeUrl('Geo & Bot API (/api/visit-context)', '/api/visit-context', 'GET', 'json'),
      probeUrl('Resume PDF Download', '/Resume_HoangNamLe.pdf', 'HEAD', 'pdf'),
      probeUrl('Brand Logo Asset', '/logo.svg', 'HEAD'),
      probeSupabase(),
    ]);

    const failedCount = checks.filter((c) => !c.ok).length;
    const slowCount = checks.filter((c) => c.ok && (c.slow || c.ms > 1800)).length;

    setHealthReport({
      checkedAt: new Date(),
      checks,
      failedCount,
      slowCount,
      overall:
        failedCount > 0 ? 'issue' : slowCount > 0 ? 'degraded' : 'operational',
    });
    setHealthLoading(false);
  }, [authStatus]);

  useEffect(() => {
    if (authStatus === 'authorized') {
      runHealthChecks();
    }
  }, [authStatus, runHealthChecks]);

  // ==========================================================================
  // AUTH & SETTINGS HANDLERS
  // ==========================================================================

  const handleGoogleSignIn = async () => {
    if (!supabase) return;
    setAuthError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/admin`,
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) setAuthError(error.message);
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setSessions([]);
    setEvents([]);
    setAuthStatus('signed_out');
  };

  const handleToggleIgnoreSelf = () => {
    const next = !ignoreSelf;
    setAnalyticsIgnored(next);
    setIgnoreSelf(next);
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    const normalized = newAdminEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setAdminActionMsg('Please enter a valid Google email address.');
      return;
    }
    const { error } = await supabase.from('admin_allowlist').insert({
      email: normalized,
      is_primary: false,
      added_by: user?.email || PRIMARY_ADMIN_EMAIL,
    });
    if (error) {
      setAdminActionMsg(error.message);
      return;
    }
    setNewAdminEmail('');
    setAdminActionMsg(`Added ${normalized} to admin allowlist.`);
    fetchAnalytics({ silent: true });
  };

  const handleRemoveAdmin = async (email) => {
    if (!supabase || email === PRIMARY_ADMIN_EMAIL) return;
    const { error } = await supabase
      .from('admin_allowlist')
      .delete()
      .eq('email', email);
    if (error) {
      setAdminActionMsg(error.message);
      return;
    }
    setAdminActionMsg(`Removed ${email}.`);
    fetchAnalytics({ silent: true });
  };

  const handleClearAllAnalytics = async () => {
    if (!supabase) return;
    const ok = window.confirm(
      'Delete all recorded analytics sessions and events? This cannot be undone.'
    );
    if (!ok) return;
    const { error } = await supabase
      .from('analytics_sessions')
      .delete()
      .neq('session_id', '00000000-0000-0000-0000-000000000000');
    if (error) {
      setAdminActionMsg(error.message);
      return;
    }
    setAdminActionMsg('Cleared all recorded analytics sessions.');
    fetchAnalytics({ silent: false });
  };

  const copyText = (text, id) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1600);
  };

  const applyCustomPreset = (daysBack) => {
    const end = new Date();
    const start = new Date(Date.now() - (daysBack - 1) * 24 * 3600 * 1000);
    setCustomStart(formatDateInput(start));
    setCustomEnd(formatDateInput(end));
  };

  // ==========================================================================
  // COMPUTED INSIGHTS, DEDUPLICATED UNIQUE VISITORS & LEAVE TIMESTAMPS
  // ==========================================================================

  const stats = useMemo(() => {
    const nowMs = Date.now();
    const totalSessions = sessions.length;

    // Union-Find deduplication across localStorage visitor_id + server visitor_hash
    const { uniqueCount, sessionToVisitorNum, sessionToRoot } =
      deduplicateVisitors(sessions);

    const latestActivityIso =
      sessions[0]?.last_seen_at || sessions[0]?.started_at || null;

    let totalEngagedMs = 0;
    let activeNowCount = 0;
    let bizVisits = 0;
    let portVisits = 0;
    let bothVisits = 0;
    let entryBiz = 0;
    let entryPort = 0;
    let bizTotalMs = 0;
    let portTotalMs = 0;
    let bizScrollSum = 0;
    let portScrollSum = 0;
    let scrolledHalfSessions = 0;
    let bounceVisits = 0;

    const sectionTotals = {};
    const sectionSessions = {};
    const referrerMap = {};
    const locationMap = {};
    const deviceMap = { desktop: 0, mobile: 0, tablet: 0 };
    const dailyMap = {};
    const visitorProfilesMap = new Map();

    // Enrich each session with exact Arrive -> Leave timing & online status
    const enrichedSessions = sessions.map((s) => {
      const vNum = sessionToVisitorNum.get(s.session_id) || 1;
      const vRoot = sessionToRoot.get(s.session_id) || s.visitor_id;
      const startMs = new Date(s.started_at).getTime();
      const lastSeenMs = s.last_seen_at ? new Date(s.last_seen_at).getTime() : startMs;
      const endedMs = s.ended_at ? new Date(s.ended_at).getTime() : null;

      // Visitor is considered Online right now if no leave timestamp AND pinged within 60s
      const isOnline = !endedMs && nowMs - lastSeenMs <= 60_000;
      if (isOnline) activeNowCount += 1;

      const effectiveLeaveIso = isOnline
        ? null
        : s.ended_at || s.last_seen_at || s.started_at;
      const isEstimatedLeave = !isOnline && !s.ended_at;
      const effectiveLeaveMs = effectiveLeaveIso
        ? new Date(effectiveLeaveIso).getTime()
        : nowMs;
      const wallSpanMs = Math.max(0, effectiveLeaveMs - startMs);
      const loc = formatLocation(s);

      return {
        ...s,
        visitorNum: vNum,
        visitorRoot: vRoot,
        isOnline,
        effectiveLeaveIso,
        isEstimatedLeave,
        wallSpanMs,
        loc,
      };
    });

    enrichedSessions.forEach((s) => {
      totalEngagedMs += s.total_engaged_ms || 0;
      if ((s.total_engaged_ms || 0) < 5000 && !s.isOnline) bounceVisits += 1;

      if (s.visited_business) {
        bizVisits += 1;
        bizTotalMs += s.business_ms || 0;
        bizScrollSum += s.business_scroll_pct || 0;
      }
      if (s.visited_portfolio) {
        portVisits += 1;
        portTotalMs += s.portfolio_ms || 0;
        portScrollSum += s.portfolio_scroll_pct || 0;
      }
      if (s.visited_business && s.visited_portfolio) bothVisits += 1;
      if (s.entry_page === 'portfolio') entryPort += 1;
      else entryBiz += 1;

      if (
        Math.max(s.business_scroll_pct || 0, s.portfolio_scroll_pct || 0) >= 50
      ) {
        scrolledHalfSessions += 1;
      }

      const dwell = s.section_dwell || {};
      Object.entries(dwell).forEach(([secId, ms]) => {
        const val = Number(ms) || 0;
        if (val > 0) {
          sectionTotals[secId] = (sectionTotals[secId] || 0) + val;
          sectionSessions[secId] = (sectionSessions[secId] || 0) + 1;
        }
      });

      const ref = s.utm_source
        ? `${s.referrer_source} (${s.utm_source})`
        : s.referrer_source || 'Direct';
      referrerMap[ref] = (referrerMap[ref] || 0) + 1;

      // Location aggregation
      const locKey = s.loc.label;
      if (!locationMap[locKey]) {
        locationMap[locKey] = {
          label: locKey,
          full: s.loc.full,
          flag: s.loc.flag,
          visits: 0,
          visitors: new Set(),
          totalMs: 0,
        };
      }
      locationMap[locKey].visits += 1;
      locationMap[locKey].visitors.add(s.visitorRoot);
      locationMap[locKey].totalMs += s.total_engaged_ms || 0;

      const dev = s.device_type || 'desktop';
      deviceMap[dev] = (deviceMap[dev] || 0) + 1;

      const dayKey = new Date(s.started_at).toISOString().slice(0, 10);
      if (!dailyMap[dayKey]) {
        dailyMap[dayKey] = {
          day: dayKey,
          sessions: 0,
          visitors: new Set(),
          engagedMs: 0,
        };
      }
      dailyMap[dayKey].sessions += 1;
      dailyMap[dayKey].visitors.add(s.visitorRoot);
      dailyMap[dayKey].engagedMs += s.total_engaged_ms || 0;

      // Group into Unique Visitor Profile
      if (!visitorProfilesMap.has(s.visitorNum)) {
        visitorProfilesMap.set(s.visitorNum, {
          visitorNum: s.visitorNum,
          visitorRoot: s.visitorRoot,
          sessions: [],
          totalEngagedMs: 0,
          firstVisitIso: s.started_at,
          lastLeaveIso: s.effectiveLeaveIso,
          isOnline: s.isOnline,
          loc: s.loc,
          device: s.device_type,
          browserOs: [s.browser, s.os].filter(Boolean).join(' / ') || null,
          sources: new Set(),
          visitedBusiness: false,
          visitedPortfolio: false,
          converted: false,
          projectsClicked: new Set(),
        });
      }
      const prof = visitorProfilesMap.get(s.visitorNum);
      prof.sessions.push(s);
      prof.totalEngagedMs += s.total_engaged_ms || 0;
      if (new Date(s.started_at) < new Date(prof.firstVisitIso)) {
        prof.firstVisitIso = s.started_at;
      }
      if (s.isOnline) {
        prof.isOnline = true;
        prof.lastLeaveIso = null;
      } else if (
        !prof.isOnline &&
        s.effectiveLeaveIso &&
        (!prof.lastLeaveIso ||
          new Date(s.effectiveLeaveIso) > new Date(prof.lastLeaveIso))
      ) {
        prof.lastLeaveIso = s.effectiveLeaveIso;
      }
      if (s.loc.label !== 'Unknown' && prof.loc.label === 'Unknown') {
        prof.loc = s.loc;
      }
      if (s.visited_business) prof.visitedBusiness = true;
      if (s.visited_portfolio) prof.visitedPortfolio = true;
      prof.sources.add(ref);
    });

    // Returning unique visitors = people with >= 2 visits OR marked is_returning from prior window
    const returningVisitorsCount = [...visitorProfilesMap.values()].filter(
      (p) => p.sessions.length > 1 || p.sessions.some((s) => s.is_returning)
    ).length;

    // Pre-seed all 6 portfolio projects
    const projectMap = {};
    PORTFOLIO_PROJECT_CATALOG.forEach((p) => {
      projectMap[p.id] = {
        id: p.id,
        label: p.title,
        org: p.org,
        opens: 0,
        viewers: new Set(),
        totalMs: 0,
        maxMs: 0,
        closes: 0,
      };
    });

    const eventsBySession = {};
    const expStats = {};
    const videoStats = {};
    const otherProjectStats = {};
    const keywordStats = {};
    const categoryStats = {};
    const contactCopyStats = {};
    const clientErrors = [];

    let resumePreviews = 0;
    let resumeDownloads = 0;
    let resumePrints = 0;
    let contactCopies = 0;
    let switchBizToPort = 0;
    let switchPortToBiz = 0;

    const sessionsOpenedContent = new Set();
    const sessionsPreviewedResume = new Set();
    const sessionsConverted = new Set();

    const ensureProjectBucket = (id, label) => {
      const key =
        id && projectMap[id]
          ? id
          : Object.keys(projectMap).find((k) => projectMap[k].label === label) ||
            id ||
            label;
      if (!projectMap[key]) {
        projectMap[key] = {
          id: key,
          label: label || key,
          org: 'Portfolio',
          opens: 0,
          viewers: new Set(),
          totalMs: 0,
          maxMs: 0,
          closes: 0,
        };
      }
      return projectMap[key];
    };

    events.forEach((ev) => {
      if (!eventsBySession[ev.session_id]) eventsBySession[ev.session_id] = [];
      eventsBySession[ev.session_id].push(ev);

      const vRoot = sessionToRoot.get(ev.session_id) || ev.visitor_id;
      const vNum = sessionToVisitorNum.get(ev.session_id);
      const prof = vNum ? visitorProfilesMap.get(vNum) : null;
      const label = ev.target_label || ev.target_id || 'Unknown';

      switch (ev.event_type) {
        case 'mode_switch':
          if (ev.target_id === 'business_to_portfolio') switchBizToPort += 1;
          if (ev.target_id === 'portfolio_to_business') switchPortToBiz += 1;
          break;
        case 'experience_open':
          sessionsOpenedContent.add(ev.session_id);
          if (!expStats[label]) {
            expStats[label] = {
              label,
              opens: 0,
              viewers: new Set(),
              totalMs: 0,
              maxMs: 0,
              closes: 0,
            };
          }
          expStats[label].opens += 1;
          expStats[label].viewers.add(vRoot);
          break;
        case 'experience_close':
          if (!expStats[label]) {
            expStats[label] = {
              label,
              opens: 0,
              viewers: new Set(),
              totalMs: 0,
              maxMs: 0,
              closes: 0,
            };
          }
          expStats[label].totalMs += ev.duration_ms || 0;
          expStats[label].maxMs = Math.max(expStats[label].maxMs, ev.duration_ms || 0);
          expStats[label].closes += 1;
          break;
        case 'project_open': {
          sessionsOpenedContent.add(ev.session_id);
          const bucket = ensureProjectBucket(ev.target_id, label);
          bucket.opens += 1;
          bucket.viewers.add(vRoot);
          if (prof) prof.projectsClicked.add(bucket.label);
          break;
        }
        case 'project_close': {
          const bucket = ensureProjectBucket(ev.target_id, label);
          const dur = ev.duration_ms || 0;
          bucket.totalMs += dur;
          bucket.maxMs = Math.max(bucket.maxMs, dur);
          bucket.closes += 1;
          break;
        }
        case 'video_play':
          sessionsOpenedContent.add(ev.session_id);
          if (!videoStats[label]) {
            videoStats[label] = { label, plays: 0, totalMs: 0, closes: 0 };
          }
          videoStats[label].plays += 1;
          break;
        case 'video_close':
          if (!videoStats[label]) {
            videoStats[label] = { label, plays: 0, totalMs: 0, closes: 0 };
          }
          videoStats[label].totalMs += ev.duration_ms || 0;
          videoStats[label].closes += 1;
          break;
        case 'other_project_open':
          sessionsOpenedContent.add(ev.session_id);
          if (!otherProjectStats[label]) {
            otherProjectStats[label] = { label, opens: 0, totalMs: 0, closes: 0 };
          }
          otherProjectStats[label].opens += 1;
          break;
        case 'other_project_close':
          if (!otherProjectStats[label]) {
            otherProjectStats[label] = { label, opens: 0, totalMs: 0, closes: 0 };
          }
          otherProjectStats[label].totalMs += ev.duration_ms || 0;
          otherProjectStats[label].closes += 1;
          break;
        case 'resume_preview':
          resumePreviews += 1;
          sessionsPreviewedResume.add(ev.session_id);
          break;
        case 'resume_download':
          resumeDownloads += 1;
          sessionsConverted.add(ev.session_id);
          if (prof) prof.converted = true;
          break;
        case 'resume_print':
          resumePrints += 1;
          sessionsConverted.add(ev.session_id);
          if (prof) prof.converted = true;
          break;
        case 'contact_copy':
          contactCopies += 1;
          sessionsConverted.add(ev.session_id);
          if (prof) prof.converted = true;
          contactCopyStats[label] = (contactCopyStats[label] || 0) + 1;
          break;
        case 'keyword_filter':
          keywordStats[label] = (keywordStats[label] || 0) + 1;
          break;
        case 'category_filter':
          categoryStats[label] = (categoryStats[label] || 0) + 1;
          break;
        case 'client_error':
          clientErrors.push(ev);
          break;
        default:
          break;
      }
    });

    const projectRank = Object.values(projectMap)
      .map((p) => ({
        ...p,
        uniqueViewers: p.viewers.size,
        avgMs: p.closes > 0 ? Math.round(p.totalMs / p.closes) : 0,
      }))
      .sort((a, b) => b.opens - a.opens || b.totalMs - a.totalMs);

    const expRank = Object.values(expStats)
      .map((e) => ({
        ...e,
        uniqueViewers: e.viewers.size,
        avgMs: e.closes > 0 ? Math.round(e.totalMs / e.closes) : 0,
      }))
      .sort((a, b) => b.opens - a.opens || b.totalMs - a.totalMs);

    const videoRank = Object.values(videoStats)
      .map((v) => ({
        ...v,
        avgMs: v.closes > 0 ? Math.round(v.totalMs / v.closes) : 0,
      }))
      .sort((a, b) => b.plays - a.plays);

    const otherProjectRank = Object.values(otherProjectStats)
      .map((o) => ({
        ...o,
        avgMs: o.closes > 0 ? Math.round(o.totalMs / o.closes) : 0,
      }))
      .sort((a, b) => b.opens - a.opens);

    const topLocations = Object.values(locationMap)
      .map((l) => ({
        ...l,
        uniqueVisitors: l.visitors.size,
        avgMs: l.visits > 0 ? Math.round(l.totalMs / l.visits) : 0,
      }))
      .sort((a, b) => b.uniqueVisitors - a.uniqueVisitors || b.visits - a.visits)
      .slice(0, 8);

    const visitorProfiles = [...visitorProfilesMap.values()]
      .map((p) => ({
        ...p,
        sourcesList: [...p.sources],
        projectsList: [...p.projectsClicked],
      }))
      .sort((a, b) => {
        if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
        const tA = new Date(a.sessions[0]?.started_at || 0).getTime();
        const tB = new Date(b.sessions[0]?.started_at || 0).getTime();
        return tB - tA;
      });

    const topClickedProject = projectRank.find((p) => p.opens > 0) || null;
    const longestViewedProject =
      [...projectRank]
        .filter((p) => p.avgMs > 0)
        .sort((a, b) => b.avgMs - a.avgMs)[0] || null;

    const buildSectionRanking = (order) => {
      const rows = order.map((id) => {
        const totalMs = sectionTotals[id] || 0;
        const count = sectionSessions[id] || 0;
        return {
          id,
          label: SECTION_LABELS[id] || id,
          totalMs,
          avgMs: count > 0 ? Math.round(totalMs / count) : 0,
          sessionsCount: count,
        };
      });
      const sumAll = rows.reduce((acc, r) => acc + r.totalMs, 0) || 1;
      return rows
        .map((r) => ({ ...r, sharePct: Math.round((r.totalMs / sumAll) * 100) }))
        .sort((a, b) => b.totalMs - a.totalMs);
    };

    const dailySeries = Object.values(dailyMap)
      .sort((a, b) => a.day.localeCompare(b.day))
      .slice(-31)
      .map((d) => ({
        day: d.day,
        label: d.day.slice(5),
        sessions: d.sessions,
        visitors: d.visitors.size,
        avgMs: d.sessions > 0 ? Math.round(d.engagedMs / d.sessions) : 0,
      }));

    const topReferrers = Object.entries(referrerMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const businessSections = buildSectionRanking(BUSINESS_SECTION_ORDER);
    const portfolioSections = buildSectionRanking(PORTFOLIO_SECTION_ORDER);

    const avgEngagedMs =
      totalSessions > 0 ? Math.round(totalEngagedMs / totalSessions) : 0;
    const avgBizMs = bizVisits > 0 ? Math.round(bizTotalMs / bizVisits) : 0;
    const avgPortMs = portVisits > 0 ? Math.round(portTotalMs / portVisits) : 0;
    const avgBizScroll =
      bizVisits > 0 ? Math.round(bizScrollSum / bizVisits) : 0;
    const avgPortScroll =
      portVisits > 0 ? Math.round(portScrollSum / portVisits) : 0;
    const bounceRatePct =
      totalSessions > 0 ? Math.round((bounceVisits / totalSessions) * 100) : 0;

    return {
      enrichedSessions,
      visitorProfiles,
      totalSessions,
      uniqueVisitors: uniqueCount,
      returningVisitorsCount,
      activeNowCount,
      bounceRatePct,
      latestActivityIso,
      avgEngagedMs,
      bizVisits,
      portVisits,
      bothVisits,
      entryBiz,
      entryPort,
      bizTotalMs,
      portTotalMs,
      avgBizMs,
      avgPortMs,
      avgBizScroll,
      avgPortScroll,
      switchBizToPort,
      switchPortToBiz,
      businessSections,
      portfolioSections,
      topLocations,
      topReferrers,
      deviceMap,
      dailySeries,
      eventsBySession,
      expRank,
      projectRank,
      topClickedProject,
      longestViewedProject,
      videoRank,
      otherProjectRank,
      keywordRank: Object.entries(keywordStats)
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count),
      categoryRank: Object.entries(categoryStats)
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count),
      contactCopyRank: Object.entries(contactCopyStats)
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count),
      clientErrors,
      resumePreviews,
      resumeDownloads,
      resumePrints,
      contactCopies,
      funnel: [
        { label: 'Total Visits', value: totalSessions },
        { label: 'Scrolled ≥ 50%', value: scrolledHalfSessions },
        { label: 'Opened Work / Project / Video', value: sessionsOpenedContent.size },
        { label: 'Previewed Resume', value: sessionsPreviewedResume.size },
        { label: 'Downloaded CV / Copied Contact', value: sessionsConverted.size },
      ],
      sessionsConverted,
    };
  }, [sessions, events]);

  const filteredSessions = useMemo(() => {
    return stats.enrichedSessions.filter((s) => {
      if (sessionFilter === 'online') return s.isOnline;
      if (sessionFilter === 'high_intent') return stats.sessionsConverted.has(s.session_id);
      if (sessionFilter === 'business') return s.visited_business && !s.visited_portfolio;
      if (sessionFilter === 'portfolio') return s.visited_portfolio && !s.visited_business;
      if (sessionFilter === 'both') return s.visited_business && s.visited_portfolio;
      return true;
    });
  }, [stats.enrichedSessions, sessionFilter, stats.sessionsConverted]);

  const handleExportCsv = () => {
    const escCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Visitor #',
      'New/Returning',
      'Location',
      'Arrived',
      'Left',
      'Leave Type',
      'Active Stay (s)',
      'Total Span (s)',
      'Pages Visited',
      'Referrer / UTM',
      'Device',
      'Browser / OS',
      'High Intent',
    ];
    const rows = filteredSessions.map((s) => [
      `Visitor #${s.visitorNum}`,
      s.is_returning ? 'Returning' : 'New',
      s.loc.full,
      new Date(s.started_at).toLocaleString(),
      s.isOnline
        ? 'Online now'
        : s.effectiveLeaveIso
        ? new Date(s.effectiveLeaveIso).toLocaleString()
        : '',
      s.isOnline ? 'active' : s.exit_reason || (s.isEstimatedLeave ? 'estimated' : 'left'),
      Math.round((s.total_engaged_ms || 0) / 1000),
      Math.round((s.wallSpanMs || 0) / 1000),
      s.visited_business && s.visited_portfolio
        ? 'Business + Portfolio'
        : `/${s.entry_page}`,
      s.utm_source ? `${s.referrer_source} (${s.utm_source})` : s.referrer_source,
      s.device_type,
      [s.browser, s.os].filter(Boolean).join(' / '),
      stats.sessionsConverted.has(s.session_id) ? 'Yes' : 'No',
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-visits-${formatDateInput(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const generatedUtmUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://namlehoang.vercel.app';
    const path = utmPage === 'portfolio' ? '/portfolio' : '/business';
    const params = new URLSearchParams();
    if (utmSource.trim()) params.set('utm_source', utmSource.trim());
    if (utmCampaign.trim()) params.set('utm_campaign', utmCampaign.trim());
    const qs = params.toString();
    return `${origin}${path}${qs ? `?${qs}` : ''}`;
  }, [utmPage, utmSource, utmCampaign]);

  const overallHealthState = useMemo(() => {
    if (!healthReport) return 'checking';
    if (healthReport.overall === 'issue') return 'issue';
    if (healthReport.overall === 'degraded' || stats.clientErrors.length > 0) {
      return 'degraded';
    }
    return 'operational';
  }, [healthReport, stats.clientErrors.length]);

  // ==========================================================================
  // RENDER: UNCONFIGURED / AUTH GATES
  // ==========================================================================

  if (authStatus === 'unconfigured') {
    return (
      <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] flex items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-[28px] bg-white border border-black/[0.08] shadow-[0_20px_60px_rgba(15,23,42,0.08)] p-8 space-y-5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
            <ShieldIcon className="w-5 h-5" />
          </div>
          <div>
            <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
              Admin Setup Required
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">
              Connect Supabase Environment Variables
            </h1>
            <p className="mt-2 text-sm text-[#515154] leading-relaxed">
              Add your Supabase credentials to{' '}
              <code className="px-1.5 py-0.5 rounded bg-black/[0.06] text-xs">
                .env.local
              </code>{' '}
              and Vercel Project Settings to activate Google OAuth login and live visitor analytics.
            </p>
          </div>
          <pre className="rounded-2xl bg-[#161619] text-[#E5E7EB] p-4 text-xs font-mono-tech overflow-x-auto leading-relaxed">
{`VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY`}
          </pre>
          <p className="text-xs text-[#6E6E73]">
            Authorized primary admin:{' '}
            <strong className="text-[#1D1D1F]">{PRIMARY_ADMIN_EMAIL}</strong>
          </p>
        </div>
      </div>
    );
  }

  if (authStatus === 'checking') {
    return (
      <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 px-5 py-3 rounded-full bg-white border border-black/[0.08] shadow-sm text-xs font-medium text-[#515154]">
          <span className="w-2 h-2 rounded-full bg-[#4F46E5] animate-pulse" />
          <span>Verifying administrator session...</span>
        </div>
      </div>
    );
  }

  if (authStatus === 'signed_out' || authStatus === 'unauthorized') {
    return (
      <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-[28px] bg-white border border-black/[0.08] shadow-[0_24px_64px_rgba(15,23,42,0.09)] p-8 text-center space-y-6">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-[#1D1D1F] text-white flex items-center justify-center">
            <ShieldIcon className="w-5 h-5" />
          </div>

          <div>
            <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5]">
              Private Admin Console
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1D1D1F]">
              Sign in to continue
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-[#6E6E73] leading-relaxed">
              Restricted to authorized Google accounts for managing{' '}
              <span className="font-medium text-[#1D1D1F]">/business</span> &amp;{' '}
              <span className="font-medium text-[#1D1D1F]">/portfolio</span> analytics.
            </p>
          </div>

          {authError && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700 text-left leading-relaxed">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.98] text-white text-sm font-medium shadow-[0_10px_24px_rgba(0,0,0,0.14)] transition-all cursor-pointer"
          >
            <GoogleLogo />
            <span>Continue with Google</span>
          </button>

          <p className="text-[11px] text-[#86868B]">
            Protected by Google OAuth &amp; PostgreSQL Row Level Security.
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: AUTHORIZED ADMIN ANALYTICS CONSOLE
  // ==========================================================================

  const totalPageVisits = stats.bizVisits + stats.portVisits || 1;
  const bizVisitPct = Math.round((stats.bizVisits / totalPageVisits) * 100);
  const portVisitPct = 100 - bizVisitPct;

  const totalCompareMs = stats.bizTotalMs + stats.portTotalMs || 1;
  const bizTimePct = Math.round((stats.bizTotalMs / totalCompareMs) * 100);
  const portTimePct = 100 - bizTimePct;

  const maxDailySessions = Math.max(
    1,
    ...stats.dailySeries.map((d) => d.sessions)
  );
  const maxProjectOpens = Math.max(
    1,
    ...stats.projectRank.map((p) => p.opens)
  );
  const maxLocationVisits = Math.max(
    1,
    ...stats.topLocations.map((l) => l.visits)
  );

  const healthBadgeStyles = {
    checking: 'bg-black/[0.05] text-[#515154] border-black/[0.08]',
    operational: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    degraded: 'bg-amber-50 text-amber-800 border-amber-200',
    issue: 'bg-red-50 text-red-700 border-red-200',
  };
  const healthDotStyles = {
    checking: 'bg-[#86868B] animate-pulse',
    operational: 'bg-emerald-500',
    degraded: 'bg-amber-500',
    issue: 'bg-red-500',
  };
  const healthBadgeLabel = {
    checking: 'Checking site...',
    operational: 'Site OK',
    degraded:
      stats.clientErrors.length > 0
        ? `${stats.clientErrors.length} JS error${stats.clientErrors.length > 1 ? 's' : ''}`
        : 'Degraded',
    issue: 'Site Issue',
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] pb-20">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-[#F5F5F7]/95 border-b border-black/[0.06]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-2xl bg-[#1D1D1F] text-white flex items-center justify-center shrink-0">
              <ShieldIcon className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold tracking-tight truncate">
                  Portfolio Admin Console
                </h1>
                <button
                  type="button"
                  onClick={() => setActiveTab('health')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold cursor-pointer transition-opacity hover:opacity-85 ${healthBadgeStyles[overallHealthState]}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${healthDotStyles[overallHealthState]}`} />
                  <span>{healthBadgeLabel[overallHealthState]}</span>
                </button>
              </div>
              <p className="text-[11px] text-[#6E6E73] truncate">
                {user?.email}
                {lastUpdatedAt
                  ? ` · Updated ${lastUpdatedAt.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Auto-Refresh Toggle Pill */}
            <button
              type="button"
              onClick={() => setLiveEnabled((v) => !v)}
              title="Toggle free real-time auto-refresh"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer ${
                liveEnabled
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-white text-[#6E6E73] border-black/[0.08]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  !liveEnabled
                    ? 'bg-[#86868B]'
                    : realtimeStatus === 'live'
                    ? 'bg-emerald-500 animate-pulse'
                    : 'bg-amber-500 animate-pulse'
                }`}
              />
              <span>
                {!liveEnabled
                  ? 'Auto: Off'
                  : realtimeStatus === 'live'
                  ? 'Live · Realtime'
                  : 'Live · 15s'}
              </span>
            </button>

            {/* Date Range Pills */}
            <div className="inline-flex items-center rounded-full bg-white border border-black/[0.08] p-0.5 text-xs">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                    range === opt.id
                      ? 'bg-[#1D1D1F] text-white'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                fetchAnalytics({ silent: false });
                runHealthChecks();
              }}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white hover:bg-black/[0.04] border border-black/[0.08] text-xs font-medium text-[#1D1D1F] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshIcon className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 border border-black/[0.08] text-xs font-medium text-[#515154] transition-colors cursor-pointer"
            >
              <LogOutIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        {/* Custom Timeline Date Picker Drawer */}
        {range === 'custom' && (
          <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-3">
            <div className="rounded-2xl bg-white border border-black/[0.08] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#4F46E5]">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  <span>Custom Period</span>
                </span>
                <label className="inline-flex items-center gap-1.5 text-[#515154]">
                  <span>From</span>
                  <input
                    type="date"
                    value={customStart}
                    max={customEnd || undefined}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-[#F5F5F7] border border-black/[0.09] font-mono-tech text-xs text-[#1D1D1F] outline-none focus:border-[#4F46E5]"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 text-[#515154]">
                  <span>To</span>
                  <input
                    type="date"
                    value={customEnd}
                    min={customStart || undefined}
                    max={formatDateInput(new Date())}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-[#F5F5F7] border border-black/[0.09] font-mono-tech text-xs text-[#1D1D1F] outline-none focus:border-[#4F46E5]"
                  />
                </label>
                {customRangeInvalid && (
                  <span className="text-red-600 font-medium">
                    Start date must be on or before end date.
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: 'Last 3d', days: 3 },
                  { label: 'Last 14d', days: 14 },
                  { label: 'Last 60d', days: 60 },
                  { label: 'Last 90d', days: 90 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyCustomPreset(preset.days)}
                    className="px-2.5 py-1 rounded-full bg-[#F5F5F7] hover:bg-indigo-50 hover:text-[#4F46E5] text-[11px] font-medium text-[#515154] transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-2.5 flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview & Locations' },
            { id: 'sessions', label: `Visits & Visitors (${stats.totalSessions})` },
            { id: 'content', label: 'Projects & Funnel' },
            {
              id: 'health',
              label:
                overallHealthState === 'operational'
                  ? 'Site Status · OK'
                  : overallHealthState === 'issue'
                  ? 'Site Status · Issue'
                  : 'Site Status',
            },
            { id: 'settings', label: 'Admins & UTM Links' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#4F46E5] text-white shadow-sm'
                  : 'bg-white/80 hover:bg-white text-[#515154] border border-black/[0.07]'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <div className="ml-auto hidden md:flex items-center gap-2 text-[11px] text-[#6E6E73]">
            <a
              href="/business"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#1D1D1F]"
            >
              <span>/business</span>
              <ExternalIcon className="w-3 h-3" />
            </a>
            <span>·</span>
            <a
              href="/portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#1D1D1F]"
            >
              <span>/portfolio</span>
              <ExternalIcon className="w-3 h-3" />
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 pt-6 space-y-6">
        {dataError && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">
            {dataError}
          </div>
        )}

        {/* ==================================================================
            TAB 1: OVERVIEW, LOCATIONS, PAGE COMPARISON & SECTION DWELL
        ================================================================== */}
        {activeTab === 'overview' && (
          <>
            {/* Top KPI Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
              <div className="rounded-2xl bg-white border border-black/[0.06] p-4 sm:p-5">
                <p className="text-[11px] font-medium text-[#6E6E73]">
                  Online Now
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      stats.activeNowCount > 0
                        ? 'bg-emerald-500 animate-pulse'
                        : 'bg-black/15'
                    }`}
                  />
                  <p className="font-mono-tech text-2xl sm:text-3xl font-bold text-[#1D1D1F]">
                    {stats.activeNowCount}
                  </p>
                </div>
                <p className="mt-1 text-[11px] text-[#6E6E73]">Live on site</p>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.06] p-4 sm:p-5">
                <p className="text-[11px] font-medium text-[#6E6E73]">
                  Unique Visitors
                </p>
                <p className="mt-1.5 font-mono-tech text-2xl sm:text-3xl font-bold text-[#1D1D1F]">
                  {stats.uniqueVisitors}
                </p>
                <p className="mt-1 text-[11px] text-[#6E6E73]">
                  {stats.returningVisitorsCount} returning (deduped)
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.06] p-4 sm:p-5">
                <p className="text-[11px] font-medium text-[#6E6E73]">
                  Total Visits
                </p>
                <p className="mt-1.5 font-mono-tech text-2xl sm:text-3xl font-bold text-[#1D1D1F]">
                  {stats.totalSessions}
                </p>
                <p className="mt-1 text-[11px] text-[#6E6E73]">
                  {stats.bothVisits} viewed both · {stats.bounceRatePct}% quick
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.06] p-4 sm:p-5">
                <p className="text-[11px] font-medium text-[#6E6E73]">
                  Avg. Active Stay
                </p>
                <p className="mt-1.5 font-mono-tech text-2xl sm:text-3xl font-bold text-[#1D1D1F]">
                  {formatDuration(stats.avgEngagedMs)}
                </p>
                <p className="mt-1 text-[11px] text-[#6E6E73]">Idle-filtered</p>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.06] p-4 sm:p-5">
                <p className="text-[11px] font-medium text-[#6E6E73]">
                  Top Location
                </p>
                <p className="mt-1.5 text-sm sm:text-base font-bold text-[#1D1D1F] leading-snug truncate">
                  {stats.topLocations[0]
                    ? `${stats.topLocations[0].flag} ${stats.topLocations[0].label}`
                    : 'Waiting...'}
                </p>
                <p className="mt-1 text-[11px] text-[#6E6E73]">
                  {stats.topLocations[0]
                    ? `${stats.topLocations[0].uniqueVisitors} unique · ${stats.topLocations[0].visits} visits`
                    : 'Geo activates on Vercel'}
                </p>
              </div>

              <div className="rounded-2xl bg-[#161619] text-white p-4 sm:p-5">
                <p className="text-[11px] font-medium text-white/60">
                  Recruiter Intent
                </p>
                <p className="mt-1.5 font-mono-tech text-2xl sm:text-3xl font-bold text-[#FFD147]">
                  {stats.resumeDownloads + stats.contactCopies}
                </p>
                <p className="mt-1 text-[11px] text-white/65">
                  {stats.resumeDownloads} CV · {stats.contactCopies} copies
                </p>
              </div>
            </section>

            {/* Business vs. Portfolio Head-to-Head Comparison */}
            <section className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                    Page Comparison
                  </p>
                  <h2 className="text-lg font-bold tracking-tight">
                    /business (Resume) vs. /portfolio (Design)
                  </h2>
                </div>
                <span className="text-xs text-[#6E6E73]">
                  SWITCH clicks: {stats.switchBizToPort} to Portfolio · {stats.switchPortToBiz} to Business
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-[#4F46E5]">
                      /business · {stats.bizVisits} visits ({bizVisitPct}%)
                    </span>
                    <span className="text-[#FF5E3A]">
                      /portfolio · {stats.portVisits} visits ({portVisitPct}%)
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full overflow-hidden bg-black/[0.06] flex">
                    <div
                      className="h-full bg-[#4F46E5] transition-all"
                      style={{ width: `${bizVisitPct}%` }}
                    />
                    <div
                      className="h-full bg-[#FF5E3A] transition-all"
                      style={{ width: `${portVisitPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#6E6E73]">
                    Entry page: {stats.entryBiz} Business / {stats.entryPort} Portfolio
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-[#4F46E5]">
                      /business · {formatDuration(stats.avgBizMs)} avg ({bizTimePct}% total)
                    </span>
                    <span className="text-[#FF5E3A]">
                      /portfolio · {formatDuration(stats.avgPortMs)} avg ({portTimePct}% total)
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full overflow-hidden bg-black/[0.06] flex">
                    <div
                      className="h-full bg-[#4F46E5] transition-all"
                      style={{ width: `${bizTimePct}%` }}
                    />
                    <div
                      className="h-full bg-[#FF5E3A] transition-all"
                      style={{ width: `${portTimePct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#6E6E73]">
                    Avg scroll: {stats.avgBizScroll}% Business vs {stats.avgPortScroll}% Portfolio
                  </p>
                </div>
              </div>
            </section>

            {/* Visitor Locations + Quick Recent Arrivals */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Top Locations */}
              <div className="lg:col-span-5 rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                      Visitor Locations (Edge GeoIP)
                    </p>
                    <h3 className="text-base font-bold">Where visitors come from</h3>
                  </div>
                  <GlobeIcon className="w-4 h-4 text-[#6E6E73]" />
                </div>

                {stats.topLocations.length === 0 ? (
                  <p className="text-xs text-[#6E6E73] py-4">
                    No location data recorded in this period yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {stats.topLocations.map((loc) => {
                      const pct = Math.max(
                        6,
                        Math.round((loc.visits / maxLocationVisits) * 100)
                      );
                      return (
                        <div key={loc.label} className="space-y-1">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="font-medium text-[#1D1D1F] truncate">
                              {loc.flag} {loc.label}
                            </span>
                            <span className="font-mono-tech text-[11px] text-[#515154] shrink-0">
                              {loc.uniqueVisitors}u · {loc.visits}v · {formatDuration(loc.avgMs)}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-black/[0.05] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#1D1D1F]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Latest 5 Arrivals & Leaves (Quick Glance) */}
              <div className="lg:col-span-7 rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                      Latest Visits
                    </p>
                    <h3 className="text-base font-bold">Arrive → Leave Snapshot</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sessions')}
                    className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                  >
                    View full log →
                  </button>
                </div>

                {stats.enrichedSessions.length === 0 ? (
                  <p className="text-xs text-[#6E6E73] py-4">No visits recorded yet.</p>
                ) : (
                  <div className="divide-y divide-black/[0.05]">
                    {stats.enrichedSessions.slice(0, 5).map((s) => (
                      <button
                        key={s.session_id}
                        type="button"
                        onClick={() => {
                          setExpandedSessionId(s.session_id);
                          setVisitViewMode('log');
                          setActiveTab('sessions');
                        }}
                        className="w-full py-2.5 flex flex-wrap items-center justify-between gap-2 text-left hover:bg-[#F5F5F7]/70 rounded-xl px-2 transition-colors cursor-pointer text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-2 py-0.5 rounded-full bg-[#1D1D1F] text-white font-mono-tech text-[10px] font-semibold shrink-0">
                            #{s.visitorNum}
                          </span>
                          <span className="truncate font-medium text-[#1D1D1F]">
                            {s.loc.flag} {s.loc.label}
                          </span>
                          <span className="text-[11px] text-[#6E6E73] hidden sm:inline">
                            · {s.referrer_source}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 font-mono-tech text-[11px] shrink-0">
                          <span className="text-[#515154]">
                            {formatDayLabel(s.started_at)} {formatClockTime(s.started_at)} →{' '}
                            {s.isOnline ? (
                              <strong className="text-emerald-600">Online</strong>
                            ) : (
                              <span>
                                {s.isEstimatedLeave ? '~' : ''}
                                {formatClockTime(s.effectiveLeaveIso)}
                              </span>
                            )}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] font-semibold">
                            {formatDuration(s.total_engaged_ms)}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Where Visitors Stay Most (Section Dwell Ranking) */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                      /business Dwell Map
                    </p>
                    <h3 className="text-base font-bold">Where visitors stay most</h3>
                  </div>
                  <span className="font-mono-tech text-xs text-[#6E6E73]">
                    Avg scroll {stats.avgBizScroll}%
                  </span>
                </div>

                <div className="space-y-3">
                  {stats.businessSections.map((sec, i) => (
                    <div key={sec.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#1D1D1F]">
                          {i + 1}. {sec.label}
                        </span>
                        <span className="font-mono-tech text-[11px] text-[#515154]">
                          {formatDuration(sec.avgMs)} avg · {sec.sharePct}% share
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-black/[0.05] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#4F46E5]"
                          style={{
                            width: `${Math.max(sec.sharePct, sec.totalMs > 0 ? 4 : 0)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#FF5E3A]">
                      /portfolio Dwell Map
                    </p>
                    <h3 className="text-base font-bold">Where visitors stay most</h3>
                  </div>
                  <span className="font-mono-tech text-xs text-[#6E6E73]">
                    Avg scroll {stats.avgPortScroll}%
                  </span>
                </div>

                <div className="space-y-3">
                  {stats.portfolioSections.map((sec, i) => (
                    <div key={sec.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#1D1D1F]">
                          {i + 1}. {sec.label}
                        </span>
                        <span className="font-mono-tech text-[11px] text-[#515154]">
                          {formatDuration(sec.avgMs)} avg · {sec.sharePct}% share
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-black/[0.05] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#FF5E3A]"
                          style={{
                            width: `${Math.max(sec.sharePct, sec.totalMs > 0 ? 4 : 0)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Daily Traffic Trend */}
            <section className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                    Daily Activity ({stats.dailySeries.length} active days shown)
                  </p>
                  <h3 className="text-base font-bold">Visits &amp; Unique Visitors</h3>
                </div>
                {range === 'custom' && !customRangeInvalid && (
                  <span className="font-mono-tech text-[11px] text-[#6E6E73]">
                    {customStart} → {customEnd}
                  </span>
                )}
              </div>

              {stats.dailySeries.length === 0 ? (
                <p className="text-xs text-[#6E6E73] py-6 text-center">
                  No visits recorded in this period yet.
                </p>
              ) : (
                <div className="flex items-end gap-1.5 sm:gap-2.5 h-40 pt-4 overflow-x-auto">
                  {stats.dailySeries.map((d) => {
                    const hPct = Math.max(
                      8,
                      Math.round((d.sessions / maxDailySessions) * 100)
                    );
                    return (
                      <div
                        key={d.day}
                        title={`${d.day}: ${d.sessions} visits, ${d.visitors} unique visitors, ${formatDuration(d.avgMs)} avg stay`}
                        className="flex-1 min-w-[26px] flex flex-col items-center justify-end gap-1.5 h-full group"
                      >
                        <span className="font-mono-tech text-[10px] text-[#515154] opacity-80 group-hover:opacity-100">
                          {d.sessions}
                        </span>
                        <div className="w-full max-w-[34px] flex-1 flex items-end">
                          <div
                            className="w-full rounded-t-lg bg-gradient-to-t from-[#4F46E5] to-[#6366F1] group-hover:from-[#FF5E3A] group-hover:to-[#FF8E42] transition-colors"
                            style={{ height: `${hPct}%` }}
                          />
                        </div>
                        <span className="font-mono-tech text-[9px] text-[#86868B]">
                          {d.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {/* ==================================================================
            TAB 2: VISITS & UNIQUE VISITORS (ARRIVE -> LEAVE + LOCATION LOG)
        ================================================================== */}
        {activeTab === 'sessions' && (
          <section className="rounded-[24px] bg-white border border-black/[0.06] p-5 sm:p-6 space-y-5">
            {/* Header + View Switcher + CSV Export */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                  Accurate Visitor Inspector
                </p>
                <h2 className="text-lg font-bold">
                  {visitViewMode === 'log'
                    ? 'Visit Log — Exact Arrive & Leave Times'
                    : `Unique Visitors Grouped (${stats.visitorProfiles.length})`}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-full bg-[#F5F5F7] p-0.5 text-xs border border-black/[0.06]">
                  <button
                    type="button"
                    onClick={() => setVisitViewMode('log')}
                    className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                      visitViewMode === 'log'
                        ? 'bg-[#1D1D1F] text-white'
                        : 'text-[#515154]'
                    }`}
                  >
                    Visit Log ({filteredSessions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisitViewMode('grouped')}
                    className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                      visitViewMode === 'grouped'
                        ? 'bg-[#1D1D1F] text-white'
                        : 'text-[#515154]'
                    }`}
                  >
                    Unique Visitors ({stats.visitorProfiles.length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredSessions.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-black/[0.04] border border-black/[0.09] text-xs font-medium text-[#1D1D1F] transition-colors cursor-pointer disabled:opacity-40"
                >
                  <DownloadIcon className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Filter Pills (for Visit Log mode) */}
            {visitViewMode === 'log' && (
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { id: 'all', label: 'All Visits' },
                  { id: 'online', label: `Online Now (${stats.activeNowCount})` },
                  { id: 'high_intent', label: 'CV / Contact' },
                  { id: 'both', label: 'Both Pages' },
                  { id: 'business', label: 'Business Only' },
                  { id: 'portfolio', label: 'Portfolio Only' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSessionFilter(f.id)}
                    className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                      sessionFilter === f.id
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-[#F5F5F7] text-[#515154] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}

            {/* VIEW A: CHRONOLOGICAL VISIT LOG (ARRIVE -> LEAVE) */}
            {visitViewMode === 'log' && (
              <>
                {filteredSessions.length === 0 ? (
                  <p className="text-xs text-[#6E6E73] py-8 text-center">
                    No matching visits found in this period.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {/* Desktop Column Labels */}
                    <div className="hidden lg:grid lg:grid-cols-12 gap-3 px-4 py-2 text-[10.5px] font-mono-tech uppercase tracking-wider text-[#6E6E73] border-b border-black/[0.06]">
                      <span className="col-span-2">Visitor</span>
                      <span className="col-span-3">Location &amp; Device</span>
                      <span className="col-span-3">Arrived → Left</span>
                      <span className="col-span-2">Active / Span</span>
                      <span className="col-span-2 text-right">Pages &amp; Source</span>
                    </div>

                    {filteredSessions.slice(0, 80).map((s) => {
                      const isOpen = expandedSessionId === s.session_id;
                      const sEvents = [
                        ...(stats.eventsBySession[s.session_id] || []),
                      ].sort(
                        (a, b) =>
                          new Date(a.created_at) - new Date(b.created_at)
                      );
                      const isConverted = stats.sessionsConverted.has(s.session_id);
                      const leaveReasonText = s.isOnline
                        ? 'Still browsing'
                        : s.exit_reason === 'tab_closed'
                        ? 'Closed tab'
                        : s.exit_reason === 'tab_hidden'
                        ? 'Switched / hid tab'
                        : s.isEstimatedLeave
                        ? 'Est. from last ping'
                        : 'Left site';

                      return (
                        <div
                          key={s.session_id}
                          className={`rounded-2xl border transition-colors ${
                            isOpen
                              ? 'border-[#4F46E5]/35 bg-[#FAFAFC]'
                              : 'border-black/[0.06] bg-white hover:bg-[#F5F5F7]/50'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSessionId(isOpen ? null : s.session_id)
                            }
                            className="w-full text-left px-4 py-3 grid grid-cols-1 lg:grid-cols-12 gap-2 lg:gap-3 items-center cursor-pointer"
                          >
                            {/* Col 1: Visitor # & Status Badges */}
                            <div className="lg:col-span-2 flex flex-wrap items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-full bg-[#1D1D1F] text-white font-mono-tech text-[10.5px] font-bold">
                                Visitor #{s.visitorNum}
                              </span>
                              {s.isOnline && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Online
                                </span>
                              )}
                              {!s.isOnline && (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                    s.is_returning
                                      ? 'bg-indigo-50 text-indigo-700'
                                      : 'bg-black/[0.05] text-[#515154]'
                                  }`}
                                >
                                  {s.is_returning ? 'Returning' : 'New'}
                                </span>
                              )}
                              {isConverted && (
                                <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                                  CV / Contact
                                </span>
                              )}
                            </div>

                            {/* Col 2: Location & Device / Browser */}
                            <div className="lg:col-span-3 min-w-0">
                              <p className="text-xs font-semibold text-[#1D1D1F] truncate">
                                {s.loc.flag} {s.loc.full}
                              </p>
                              <p className="text-[11px] text-[#6E6E73] truncate capitalize">
                                {s.device_type}
                                {s.browser || s.os
                                  ? ` · ${[s.browser, s.os].filter(Boolean).join(' / ')}`
                                  : ''}
                              </p>
                            </div>

                            {/* Col 3: Exact Arrived -> Left Clock Times */}
                            <div className="lg:col-span-3 min-w-0">
                              <p className="font-mono-tech text-xs font-semibold text-[#1D1D1F]">
                                {formatClockTime(s.started_at)} →{' '}
                                {s.isOnline ? (
                                  <span className="text-emerald-600">Now</span>
                                ) : (
                                  <span>
                                    {s.isEstimatedLeave ? '~' : ''}
                                    {formatClockTime(s.effectiveLeaveIso)}
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-[#6E6E73]">
                                {formatDayLabel(s.started_at)} · {leaveReasonText}
                              </p>
                            </div>

                            {/* Col 4: Active Stay vs Total Span */}
                            <div className="lg:col-span-2">
                              <p className="font-mono-tech text-xs font-bold text-[#4F46E5]">
                                {formatDuration(s.total_engaged_ms)}{' '}
                                <span className="font-normal text-[#6E6E73]">active</span>
                              </p>
                              <p className="font-mono-tech text-[10.5px] text-[#6E6E73]">
                                {formatDuration(s.wallSpanMs)} total span
                              </p>
                            </div>

                            {/* Col 5: Pages + Source + Chevron */}
                            <div className="lg:col-span-2 flex items-center justify-between lg:justify-end gap-2">
                              <div className="lg:text-right min-w-0">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                    s.visited_business && s.visited_portfolio
                                      ? 'bg-purple-50 text-purple-700'
                                      : s.entry_page === 'portfolio'
                                      ? 'bg-orange-50 text-orange-700'
                                      : 'bg-indigo-50 text-indigo-700'
                                  }`}
                                >
                                  {s.visited_business && s.visited_portfolio
                                    ? 'Biz + Port'
                                    : `/${s.entry_page}`}
                                </span>
                                <p className="text-[10.5px] text-[#6E6E73] truncate mt-0.5">
                                  {s.referrer_source}
                                  {s.utm_source ? ` · ${s.utm_source}` : ''}
                                </p>
                              </div>
                              <ChevronDownIcon
                                className={`w-4 h-4 text-[#86868B] shrink-0 transition-transform ${
                                  isOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </div>
                          </button>

                          {/* Expanded Journey Details */}
                          {isOpen && (
                            <div className="px-4 pb-4 pt-1">
                              <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-3 text-xs">
                                <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-[#515154]">
                                  <span>
                                    Business:{' '}
                                    <strong>{formatDuration(s.business_ms)}</strong> (
                                    {s.business_scroll_pct}% scroll)
                                  </span>
                                  <span>
                                    Portfolio:{' '}
                                    <strong>{formatDuration(s.portfolio_ms)}</strong> (
                                    {s.portfolio_scroll_pct}% scroll)
                                  </span>
                                  {s.exit_page && (
                                    <span>
                                      Exit page: <strong>/{s.exit_page}</strong>
                                    </span>
                                  )}
                                  {s.timezone && <span>TZ: {s.timezone}</span>}
                                  {s.viewport_w && (
                                    <span>
                                      Screen: {s.viewport_w}×{s.viewport_h}
                                    </span>
                                  )}
                                </div>

                                {Object.keys(s.section_dwell || {}).length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {Object.entries(s.section_dwell)
                                      .sort((a, b) => b[1] - a[1])
                                      .map(([sec, ms]) => (
                                        <span
                                          key={sec}
                                          className="px-2.5 py-1 rounded-full bg-white border border-black/[0.06] font-mono-tech text-[10.5px]"
                                        >
                                          {SECTION_LABELS[sec] || sec}:{' '}
                                          {formatDuration(ms)}
                                        </span>
                                      ))}
                                  </div>
                                )}

                                {sEvents.length > 0 && (
                                  <div className="pt-2 border-t border-black/[0.07] space-y-1.5">
                                    <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#6E6E73]">
                                      Chronological Action Log ({sEvents.length})
                                    </p>
                                    <ul className="space-y-1">
                                      {sEvents.map((ev) => (
                                        <li
                                          key={ev.id}
                                          className="flex items-center justify-between gap-2 text-[11.5px] text-[#333336]"
                                        >
                                          <span>
                                            <span className="font-semibold">
                                              {EVENT_FRIENDLY_LABELS[ev.event_type] ||
                                                ev.event_type}
                                            </span>
                                            {ev.target_label
                                              ? ` — ${ev.target_label}`
                                              : ''}
                                            {ev.duration_ms
                                              ? ` (${formatDuration(ev.duration_ms)})`
                                              : ''}
                                          </span>
                                          <span className="font-mono-tech text-[10px] text-[#86868B] shrink-0">
                                            {formatClockTime(ev.created_at)}
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* VIEW B: GROUPED BY UNIQUE VISITOR (DEDUPED ACROSS INCOGNITO / DAYS) */}
            {visitViewMode === 'grouped' && (
              <div className="space-y-2.5">
                {stats.visitorProfiles.length === 0 ? (
                  <p className="text-xs text-[#6E6E73] py-8 text-center">
                    No unique visitors recorded in this period yet.
                  </p>
                ) : (
                  stats.visitorProfiles.slice(0, 60).map((prof) => {
                    const isOpen = expandedVisitorNum === prof.visitorNum;
                    return (
                      <div
                        key={prof.visitorNum}
                        className="rounded-2xl border border-black/[0.06] bg-white overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedVisitorNum(isOpen ? null : prof.visitorNum)
                          }
                          className="w-full px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F5F5F7]/60 transition-colors cursor-pointer text-left"
                        >
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span className="px-2.5 py-1 rounded-full bg-[#1D1D1F] text-white font-mono-tech text-xs font-bold">
                              Visitor #{prof.visitorNum}
                            </span>
                            {prof.isOnline && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Online now
                              </span>
                            )}
                            <span className="text-xs font-semibold text-[#1D1D1F]">
                              {prof.loc.flag} {prof.loc.full}
                            </span>
                            {prof.browserOs && (
                              <span className="text-[11px] text-[#6E6E73]">
                                · {prof.browserOs}
                              </span>
                            )}
                            {prof.converted && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                                High Intent
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3 font-mono-tech text-xs shrink-0">
                            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] font-semibold">
                              {prof.sessions.length}{' '}
                              {prof.sessions.length === 1 ? 'visit' : 'visits'}
                            </span>
                            <span className="font-semibold text-[#1D1D1F]">
                              {formatDuration(prof.totalEngagedMs)} total
                            </span>
                            <ChevronDownIcon
                              className={`w-4 h-4 text-[#86868B] transition-transform ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </div>
                        </button>

                        {isOpen && (
                          <div className="px-4 pb-4 pt-1">
                            <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-3 text-xs">
                              <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-[#515154]">
                                <span>
                                  First arrived:{' '}
                                  <strong>
                                    {formatDayLabel(prof.firstVisitIso)}{' '}
                                    {formatClockTime(prof.firstVisitIso)}
                                  </strong>
                                </span>
                                <span>
                                  Last left:{' '}
                                  <strong>
                                    {prof.isOnline
                                      ? 'Online now'
                                      : `${formatDayLabel(prof.lastLeaveIso)} ${formatClockTime(
                                          prof.lastLeaveIso
                                        )}`}
                                  </strong>
                                </span>
                                <span>
                                  Sources: <strong>{prof.sourcesList.join(', ')}</strong>
                                </span>
                              </div>

                              {prof.projectsList.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {prof.projectsList.map((proj) => (
                                    <span
                                      key={proj}
                                      className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200/70 text-[10.5px] font-medium"
                                    >
                                      Project: {proj}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <div className="pt-2 border-t border-black/[0.07] space-y-1.5">
                                <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#6E6E73]">
                                  Individual Visits ({prof.sessions.length})
                                </p>
                                {prof.sessions.map((s) => (
                                  <div
                                    key={s.session_id}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-[11.5px]"
                                  >
                                    <span className="font-mono-tech text-[#1D1D1F]">
                                      {formatDayLabel(s.started_at)}{' '}
                                      {formatClockTime(s.started_at)} →{' '}
                                      {s.isOnline
                                        ? 'Online now'
                                        : formatClockTime(s.effectiveLeaveIso)}
                                    </span>
                                    <span className="text-[#515154]">
                                      {s.visited_business && s.visited_portfolio
                                        ? 'Business + Portfolio'
                                        : `/${s.entry_page}`}{' '}
                                      · <strong>{formatDuration(s.total_engaged_ms)}</strong> active
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </section>
        )}

        {/* ==================================================================
            TAB 3: PORTFOLIO PROJECT CLICKS & STAY TIME, WORK MODALS & FUNNEL
        ================================================================== */}
        {activeTab === 'content' && (
          <>
            {/* Dedicated Portfolio Project Clicks & Stay Time Table */}
            <section className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#FF5E3A]">
                    /portfolio Project Engagement
                  </p>
                  <h2 className="text-lg font-bold">
                    Which Design Projects Visitors Click &amp; How Long They Stay
                  </h2>
                </div>
                {stats.longestViewedProject && (
                  <span className="px-3 py-1 rounded-full bg-orange-50 border border-orange-200/70 text-[11px] font-medium text-orange-800">
                    Longest avg stay:{' '}
                    <strong>{stats.longestViewedProject.label}</strong> (
                    {formatDuration(stats.longestViewedProject.avgMs)})
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-black/[0.07] text-[11px] text-[#6E6E73]">
                      <th className="py-2.5 pr-4 font-semibold">Project</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Clicks</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Unique</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Avg Stay</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Longest</th>
                      <th className="py-2.5 pl-3 font-semibold text-right">Total Stay</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.05]">
                    {stats.projectRank.map((proj) => {
                      const barPct =
                        proj.opens > 0
                          ? Math.max(8, Math.round((proj.opens / maxProjectOpens) * 100))
                          : 0;
                      return (
                        <tr key={proj.id} className="hover:bg-[#F5F5F7]/60">
                          <td className="py-3 pr-4">
                            <div className="font-semibold text-[#1D1D1F]">
                              {proj.label}
                            </div>
                            <div className="mt-1 flex items-center gap-2">
                              <span className="text-[10.5px] text-[#6E6E73]">
                                {proj.org}
                              </span>
                              <div className="w-24 h-1.5 rounded-full bg-black/[0.06] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#FF5E3A]"
                                  style={{ width: `${barPct}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono-tech font-bold text-[#1D1D1F]">
                            {proj.opens}
                          </td>
                          <td className="py-3 px-3 text-right font-mono-tech text-[#515154]">
                            {proj.uniqueViewers}
                          </td>
                          <td className="py-3 px-3 text-right font-mono-tech font-semibold text-[#FF5E3A]">
                            {proj.closes > 0 ? formatDuration(proj.avgMs) : '—'}
                          </td>
                          <td className="py-3 px-3 text-right font-mono-tech text-[#515154]">
                            {proj.maxMs > 0 ? formatDuration(proj.maxMs) : '—'}
                          </td>
                          <td className="py-3 pl-3 text-right font-mono-tech text-[#515154]">
                            {proj.totalMs > 0 ? formatDuration(proj.totalMs) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {(stats.videoRank.length > 0 || stats.otherProjectRank.length > 0) && (
                <div className="pt-4 border-t border-black/[0.06] grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#424245]">
                      Video Production Plays &amp; Watch Time
                    </p>
                    {stats.videoRank.length === 0 ? (
                      <p className="text-xs text-[#86868B]">No video plays yet.</p>
                    ) : (
                      stats.videoRank.map((v) => (
                        <div
                          key={v.label}
                          className="flex items-center justify-between gap-2 rounded-xl bg-amber-50/70 border border-amber-200/60 px-3.5 py-2.5 text-xs"
                        >
                          <span className="font-medium text-[#1D1D1F] truncate">
                            {v.label}
                          </span>
                          <span className="font-mono-tech text-amber-800 shrink-0">
                            {v.plays} plays
                            {v.closes > 0 ? ` · ${formatDuration(v.avgMs)} avg` : ''}
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#424245]">
                      Standalone Pieces &amp; Category Filters
                    </p>
                    {stats.otherProjectRank.map((o) => (
                      <div
                        key={o.label}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[#F5F5F7] px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-medium text-[#1D1D1F] truncate">
                          {o.label}
                        </span>
                        <span className="font-mono-tech text-[#4F46E5] shrink-0">
                          {o.opens} views
                          {o.closes > 0 ? ` · ${formatDuration(o.avgMs)} avg` : ''}
                        </span>
                      </div>
                    ))}
                    {stats.categoryRank.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {stats.categoryRank.map((c) => (
                          <span
                            key={c.label}
                            className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-800 text-[11px] font-medium"
                          >
                            Filter: {c.label} ({c.count})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* Recruiter Conversion Funnel */}
            <section className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
              <div>
                <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                  Conversion Funnel
                </p>
                <h2 className="text-lg font-bold">From First Visit to Recruiter Action</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {stats.funnel.map((step, idx) => {
                  const pct =
                    stats.totalSessions > 0
                      ? Math.round((step.value / stats.totalSessions) * 100)
                      : 0;
                  return (
                    <div
                      key={step.label}
                      className="rounded-2xl bg-[#F5F5F7] border border-black/[0.05] p-4 flex flex-col justify-between"
                    >
                      <span className="font-mono-tech text-[10px] text-[#6E6E73]">
                        Step 0{idx + 1} · {pct}%
                      </span>
                      <p className="mt-2 font-mono-tech text-2xl font-bold text-[#1D1D1F]">
                        {step.value}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#424245] leading-snug">
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Business Work Experiences + Keywords + Sources */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
                <h3 className="text-base font-bold">
                  Work Experience Modals Opened (/business)
                </h3>
                {stats.expRank.length === 0 ? (
                  <p className="text-xs text-[#6E6E73]">No experience modals opened yet.</p>
                ) : (
                  <div className="space-y-3">
                    {stats.expRank.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-3 rounded-xl bg-[#F5F5F7] px-4 py-3 text-xs"
                      >
                        <span className="font-semibold text-[#1D1D1F] truncate">
                          {item.label}
                        </span>
                        <span className="font-mono-tech text-[#4F46E5] shrink-0">
                          {item.opens} clicks
                          {item.closes > 0 ? ` · ${formatDuration(item.avgMs)} avg` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-black/[0.06]">
                  <p className="text-xs font-semibold text-[#424245] mb-2">
                    Most Clicked Skill Keywords
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {stats.keywordRank.length === 0 ? (
                      <span className="text-xs text-[#86868B]">No keyword clicks yet.</span>
                    ) : (
                      stats.keywordRank.map((k) => (
                        <span
                          key={k.label}
                          className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-medium"
                        >
                          {k.label} ({k.count})
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
                <h3 className="text-base font-bold">Traffic Sources, Devices &amp; Intent</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#424245]">Referrers &amp; UTMs</p>
                    {stats.topReferrers.length === 0 ? (
                      <p className="text-xs text-[#86868B]">No traffic yet.</p>
                    ) : (
                      stats.topReferrers.map((r) => (
                        <div key={r.name} className="flex items-center justify-between text-xs">
                          <span className="text-[#424245] truncate pr-2">{r.name}</span>
                          <span className="font-mono-tech font-semibold">{r.count}</span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#424245]">Devices</p>
                    {(['desktop', 'mobile', 'tablet']).map((dev) => {
                      const count = stats.deviceMap[dev] || 0;
                      const pct =
                        stats.totalSessions > 0
                          ? Math.round((count / stats.totalSessions) * 100)
                          : 0;
                      return (
                        <div key={dev} className="flex items-center justify-between text-xs capitalize">
                          <span className="text-[#424245]">{dev}</span>
                          <span className="font-mono-tech text-[#515154]">
                            {count} ({pct}%)
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-black/[0.06] flex flex-wrap gap-2 text-xs">
                  <span className="px-3 py-1 rounded-full bg-black/[0.05]">
                    Resume Previews: <strong>{stats.resumePreviews}</strong>
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
                    PDF Downloads: <strong>{stats.resumeDownloads}</strong>
                  </span>
                  {stats.contactCopyRank.map((c) => (
                    <span
                      key={c.label}
                      className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700"
                    >
                      Copied {c.label}: <strong>{c.count}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ==================================================================
            TAB 4: WEBSITE HEALTH & STATUS MONITOR
        ================================================================== */}
        {activeTab === 'health' && (
          <div className="space-y-5">
            <section className="rounded-[24px] bg-white border border-black/[0.06] p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    overallHealthState === 'operational'
                      ? 'bg-emerald-50 text-emerald-600'
                      : overallHealthState === 'issue'
                      ? 'bg-red-50 text-red-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  <ActivityIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6E6E73]">
                    Live System Status
                  </p>
                  <h2 className="text-xl font-bold tracking-tight">
                    {overallHealthState === 'operational'
                      ? 'All Systems Operational'
                      : overallHealthState === 'issue'
                      ? 'Action Needed: Endpoint Failure Detected'
                      : overallHealthState === 'degraded'
                      ? 'Operational with Minor Warnings'
                      : 'Running Health Checks...'}
                  </h2>
                  <p className="text-xs text-[#6E6E73] mt-0.5">
                    {healthReport?.checkedAt
                      ? `Last probed at ${healthReport.checkedAt.toLocaleTimeString()}`
                      : 'Probing routes, Geo API, assets, and Supabase...'}
                    {' · '}
                    Realtime:{' '}
                    <strong className="text-[#1D1D1F]">{realtimeStatus}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={runHealthChecks}
                disabled={healthLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1D1D1F] hover:bg-[#333336] text-white text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                <RefreshIcon className={`w-3.5 h-3.5 ${healthLoading ? 'animate-spin' : ''}`} />
                <span>Run Health Check</span>
              </button>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(healthReport?.checks || []).map((chk) => (
                <div
                  key={chk.id}
                  className="rounded-2xl bg-white border border-black/[0.06] p-5 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1D1D1F] truncate">
                        {chk.label}
                      </p>
                      <p className="font-mono-tech text-[10.5px] text-[#6E6E73] truncate mt-0.5">
                        {chk.url}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                        chk.ok
                          ? chk.slow
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {chk.ok ? (chk.slow ? 'Slow' : 'OK') : 'Down'}
                    </span>
                  </div>
                  <p className="font-mono-tech text-xs text-[#424245]">
                    {chk.detail}
                  </p>
                </div>
              ))}
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
                <div>
                  <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                    Real Visitor Error Log
                  </p>
                  <h3 className="text-base font-bold">
                    Captured Browser JS Errors ({stats.clientErrors.length})
                  </h3>
                </div>

                {stats.clientErrors.length === 0 ? (
                  <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/70 p-4 text-xs text-emerald-800">
                    Zero JavaScript runtime errors reported by visitors in the selected timeframe.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {stats.clientErrors.slice(0, 15).map((errEv) => (
                      <div
                        key={errEv.id}
                        className="rounded-xl bg-red-50/70 border border-red-200/70 p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] text-red-700">
                          <span>/{errEv.page} · {errEv.target_id}</span>
                          <span>{formatRelativeTime(errEv.created_at)}</span>
                        </div>
                        <p className="text-red-900 font-medium break-words">
                          {errEv.target_label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
                <div>
                  <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                    Free-Tier Safeguard
                  </p>
                  <h3 className="text-base font-bold">Supabase 7-Day Activity Status</h3>
                </div>
                <p className="text-xs text-[#515154] leading-relaxed">
                  Supabase Free Tier projects automatically pause after 7 consecutive days of zero database activity. Any visitor ping or opening{' '}
                  <code className="px-1.5 py-0.5 rounded bg-black/[0.06]">/admin</code> resets that 7-day timer.
                </p>
                <div className="rounded-2xl bg-[#F5F5F7] p-4 flex items-center justify-between text-xs">
                  <span className="text-[#515154]">Last recorded visitor ping</span>
                  <span className="font-mono-tech font-semibold text-[#1D1D1F]">
                    {stats.latestActivityIso
                      ? formatRelativeTime(stats.latestActivityIso)
                      : 'No visitor pings yet'}
                  </span>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ==================================================================
            TAB 5: ADMIN ACCESS MANAGEMENT, SELF-IGNORE & UTM LINK BUILDER
        ================================================================== */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-5">
              <div>
                <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                  Access Control
                </p>
                <h2 className="text-base font-bold">Authorized Google Admins</h2>
                <p className="mt-1 text-xs text-[#6E6E73]">
                  Only Google accounts listed here can sign in and read analytics via RLS.
                </p>
              </div>

              <div className="space-y-2">
                {admins.map((adm) => (
                  <div
                    key={adm.email}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#F5F5F7] px-4 py-3 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium text-[#1D1D1F] truncate">
                        {adm.email}
                      </span>
                      {adm.is_primary && (
                        <span className="px-2 py-0.5 rounded-full bg-[#1D1D1F] text-white text-[10px] font-semibold">
                          Primary
                        </span>
                      )}
                    </div>
                    {!adm.is_primary && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAdmin(adm.email)}
                        className="text-[#6E6E73] hover:text-red-600 transition-colors cursor-pointer"
                        aria-label={`Remove ${adm.email}`}
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAdmin} className="flex gap-2">
                <input
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="Add Google email..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] focus:border-[#4F46E5] outline-none text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1D1D1F] hover:bg-[#333336] text-white text-xs font-medium cursor-pointer"
                >
                  <PlusIcon className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>

              {adminActionMsg && (
                <p className="text-xs text-[#4F46E5] font-medium">{adminActionMsg}</p>
              )}

              <div className="pt-4 border-t border-black/[0.06] space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#1D1D1F]">
                      Ignore my visits on this browser
                    </p>
                    <p className="text-[11px] text-[#6E6E73]">
                      Turn off temporarily if you want to test tracking yourself.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleIgnoreSelf}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      ignoreSelf
                        ? 'bg-emerald-600 text-white'
                        : 'bg-black/[0.07] text-[#424245]'
                    }`}
                  >
                    {ignoreSelf ? 'Ignored' : 'Tracking ON'}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-black/[0.06]">
                  <div>
                    <p className="text-xs font-semibold text-red-700">
                      Reset analytics records
                    </p>
                    <p className="text-[11px] text-[#6E6E73]">
                      Clear test sessions before launching your CV.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearAllAnalytics}
                    className="px-3.5 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-medium cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </section>

            {/* Recruiter UTM Link Generator */}
            <section className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-5">
              <div>
                <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                  Recruiter Attribution
                </p>
                <h2 className="text-base font-bold">Trackable Link Builder</h2>
                <p className="mt-1 text-xs text-[#6E6E73]">
                  Use custom tagged links on your PDF CV, LinkedIn bio, or company applications so you know exactly who opened your portfolio.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex gap-2">
                  {(['business', 'portfolio']).map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setUtmPage(pg)}
                      className={`flex-1 py-2 rounded-xl text-xs font-medium border cursor-pointer ${
                        utmPage === pg
                          ? 'bg-[#1D1D1F] text-white border-[#1D1D1F]'
                          : 'bg-[#F5F5F7] text-[#424245] border-black/[0.07]'
                      }`}
                    >
                      /{pg}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                      Source (e.g., cv_pdf, linkedin, email)
                    </label>
                    <input
                      type="text"
                      value={utmSource}
                      onChange={(e) => setUtmSource(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-xs outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                      Campaign / Company (optional)
                    </label>
                    <input
                      type="text"
                      value={utmCampaign}
                      onChange={(e) => setUtmCampaign(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-xs outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-[#161619] text-white p-4 flex items-center justify-between gap-3">
                  <code className="font-mono-tech text-[11px] text-indigo-200 break-all">
                    {generatedUtmUrl}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(generatedUtmUrl, 'utm')}
                    className="px-3 py-1.5 rounded-full bg-white text-[#1D1D1F] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedId === 'utm' ? (
                      <CheckIcon className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <CopyIcon className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === 'utm' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
