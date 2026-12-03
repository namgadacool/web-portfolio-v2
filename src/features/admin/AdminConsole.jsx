import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Activity,
  BarChart3,
  Check,
  Copy,
  Download,
  ExternalLink,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import {
  supabase,
  SUPABASE_URL,
  isSupabaseConfigured,
  PRIMARY_ADMIN_EMAIL,
} from '../../lib/supabase';
import { isAnalyticsIgnored, setAnalyticsIgnored } from '../../lib/analyticsPrefs';
import {
  parseDeepLinkState,
  subscribeHistoryNavigation,
  syncAdminTabUrl,
} from '../../lib/router';
import {
  RANGE_OPTIONS,
  buildSessionsCsv,
  computeAdminStats,
  filterAdminSessions,
  formatDateInput,
  formatDuration,
  formatRelativeTime,
  isPausedDatabaseError,
  resolveDateWindow,
  resolveSupabaseDashboardUrl,
} from './adminAnalytics';
import SupabaseRecoveryBanner from './SupabaseRecoveryBanner';
import VisitorInspectorDrawer from './VisitorInspectorDrawer';

const NAV_ITEMS = [
  { id: 'command', label: 'Command Center', icon: Users },
  { id: 'traffic', label: 'Traffic & Funnel', icon: BarChart3 },
  { id: 'health', label: 'Site Status', icon: Activity },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const SESSION_FILTERS = [
  ['all', 'All'],
  ['online', 'Online'],
  ['high_intent', 'High Intent'],
  ['both', 'Both Modes'],
  ['business', 'Business'],
  ['portfolio', 'Creative'],
];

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

const SectionDwellPanel = ({ title, avgMs, sections, accentClass, barClass }) => (
  <div className="rounded-xl bg-[#131722] border border-white/[0.08] p-5 space-y-3">
    <div className="flex items-center justify-between">
      <h2 className="text-sm font-bold">{title}</h2>
      <span className={`font-tabular-mono text-[11px] ${accentClass}`}>
        Avg {formatDuration(avgMs)}
      </span>
    </div>
    {sections.map((sec) => (
      <div key={sec.id} className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-[#CBD5E1]">{sec.label}</span>
          <span className="font-tabular-mono text-[#94A3B8]">
            <strong className="text-white">{sec.sharePct}%</strong> · avg {formatDuration(sec.avgMs)}
          </span>
        </div>
        <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
          <div className={`h-full ${barClass} rounded-full`} style={{ width: `${sec.sharePct}%` }} />
        </div>
      </div>
    ))}
  </div>
);

/**
 * Dark Slate Operator Admin Console (`/admin`) with URL-synced sidebar navigation,
 * visitor section-dwell inspector drawer, endpoint health probes, and offline-safe Supabase recovery.
 */
export default function AdminConsole() {
  const [authStatus, setAuthStatus] = useState(
    isSupabaseConfigured ? 'checking' : 'unconfigured'
  );
  const [user, setUser] = useState(null);
  const [sessionToken, setSessionToken] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState(() =>
    typeof window !== 'undefined'
      ? parseDeepLinkState(window.location.pathname, window.location.search, window.location.hash)
          .adminTab
      : 'command'
  );

  const [range, setRange] = useState('30d');
  const [customStart, setCustomStart] = useState(() =>
    formatDateInput(new Date(Date.now() - 13 * 24 * 3600 * 1000))
  );
  const [customEnd, setCustomEnd] = useState(() => formatDateInput(new Date()));

  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [dataPausedError, setDataPausedError] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [events, setEvents] = useState([]);
  const [admins, setAdmins] = useState([]);

  const [liveEnabled, setLiveEnabled] = useState(true);
  const [realtimeStatus, setRealtimeStatus] = useState('connecting');
  const [lastDbPingAt, setLastDbPingAt] = useState(null);
  const [dbActionState, setDbActionState] = useState('idle'); // idle | pinging | waking | online
  const [dbActionMsg, setDbActionMsg] = useState('');
  const [recoveryDashboardUrl, setRecoveryDashboardUrl] = useState(() =>
    resolveSupabaseDashboardUrl(SUPABASE_URL)
  );
  const [isAutoPollingDb, setIsAutoPollingDb] = useState(false);

  const [healthLoading, setHealthLoading] = useState(false);
  const [healthReport, setHealthReport] = useState(null);

  const [sessionFilter, setSessionFilter] = useState('all');
  const [inspectedSessionId, setInspectedSessionId] = useState(null);

  const [ignoreSelf, setIgnoreSelf] = useState(() => isAnalyticsIgnored());
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminActionMsg, setAdminActionMsg] = useState('');
  const [utmPage, setUtmPage] = useState('business');
  const [utmSource, setUtmSource] = useState('cv_pdf');
  const [utmCampaign, setUtmCampaign] = useState('2027_applications');
  const [copiedId, setCopiedId] = useState('');

  const debounceFetchRef = useRef(null);
  const copyTimerRef = useRef(null);
  const sessionRef = useRef(null);
  const authStatusRef = useRef(authStatus);
  useEffect(() => {
    authStatusRef.current = authStatus;
  }, [authStatus]);

  useEffect(() => {
    const prevTitle = document.title;
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;

    document.title = 'Admin Console · Portfolio Analytics';
    document.documentElement.style.backgroundColor = '#0B0D12';
    document.body.style.backgroundColor = '#0B0D12';

    let meta = document.querySelector('meta[name="robots"]');
    const createdMeta = !meta;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    const prevContent = meta.content;
    meta.content = 'noindex, nofollow';

    return () => {
      document.title = prevTitle;
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
      if (createdMeta && !prevContent) {
        meta.remove();
      } else if (prevContent) {
        meta.content = prevContent;
      }
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    return subscribeHistoryNavigation(() => {
      const nextState = parseDeepLinkState(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      if (nextState.mode === 'admin') {
        setActiveTab(nextState.adminTab);
      }
    });
  }, []);

  const selectTab = useCallback((nextTab) => {
    setActiveTab(nextTab);
    syncAdminTabUrl(nextTab, 'push');
  }, []);

  const rejectUnauthorized = useCallback(async (email) => {
    authStatusRef.current = 'unauthorized';
    setUser(null);
    setSessionToken('');
    setAuthError(
      `Account "${email || 'unknown'}" is not authorized to access this admin console.`
    );
    setAuthStatus('unauthorized');
    await supabase?.auth?.signOut();
  }, []);

  const verifyAdminSession = useCallback(
    async (session) => {
      sessionRef.current = session || null;
      if (!supabase || !session?.user) {
        if (authStatusRef.current === 'unauthorized') return;
        setUser(null);
        setSessionToken('');
        setAuthStatus('signed_out');
        return;
      }

      setSessionToken(session.provider_token || session.access_token || '');
      const email = (session.user.email || '').toLowerCase().trim();
      const provider = session.user.app_metadata?.provider || '';

      try {
        const { data, error } = await supabase
          .from('admin_allowlist')
          .select('email, is_primary, added_by, created_at')
          .order('is_primary', { ascending: false })
          .order('created_at', { ascending: true });

        if (error) {
          if (isPausedDatabaseError(error)) {
            setUser(session.user);
            setAuthError(error.message || 'Database is paused or unreachable.');
            setAuthStatus('paused');
            setIsAutoPollingDb(true);
            return;
          }
          await rejectUnauthorized(email);
          return;
        }

        const isAllowed =
          Array.isArray(data) &&
          provider === 'google' &&
          data.some((row) => row.email === email);

        if (!isAllowed) {
          await rejectUnauthorized(email);
          return;
        }

        if (!isAnalyticsIgnored()) {
          setAnalyticsIgnored(true);
          setIgnoreSelf(true);
        }

        setUser(session.user);
        setAdmins(data);
        setAuthError('');
        setIsAutoPollingDb(false);
        setAuthStatus('authorized');
      } catch (err) {
        if (isPausedDatabaseError(err)) {
          setUser(session.user);
          setAuthError(err?.message || 'Database is paused or unreachable.');
          setAuthStatus('paused');
          setIsAutoPollingDb(true);
        } else {
          await rejectUnauthorized(email);
        }
      }
    },
    [rejectUnauthorized]
  );

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      verifyAdminSession(data?.session || null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT' && authStatusRef.current === 'unauthorized') return;
      verifyAdminSession(session || null);
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  }, [verifyAdminSession]);

  const customRangeInvalid =
    range === 'custom' && Boolean(customStart && customEnd && customStart > customEnd);

  const fetchAnalytics = useCallback(
    async ({ silent = false } = {}) => {
      if (!supabase || authStatus !== 'authorized' || customRangeInvalid) return;
      if (!silent) setLoadingData(true);
      setDataError('');
      setDataPausedError(false);

      try {
        const { fromIso, toIso } = resolveDateWindow(range, customStart, customEnd);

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
        setDataPausedError(false);
      } catch (err) {
        const paused = isPausedDatabaseError(err);
        setDataPausedError(paused);
        if (paused) setIsAutoPollingDb(true);
        setDataError(err?.message || 'Could not load analytics data.');
      } finally {
        if (!silent) setLoadingData(false);
      }
    },
    [authStatus, range, customStart, customEnd, customRangeInvalid]
  );

  useEffect(() => {
    if (authStatus !== 'authorized') return undefined;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) fetchAnalytics({ silent: false });
    });
    return () => {
      cancelled = true;
    };
  }, [authStatus, fetchAnalytics]);

  useEffect(() => {
    if (authStatus !== 'authorized' || !supabase || !liveEnabled) return undefined;

    const triggerDebouncedRefresh = () => {
      if (document.visibilityState !== 'visible') return;
      if (debounceFetchRef.current) clearTimeout(debounceFetchRef.current);
      debounceFetchRef.current = setTimeout(() => {
        fetchAnalytics({ silent: true });
      }, 1200);
    };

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
        if (status === 'SUBSCRIBED') setRealtimeStatus('live');
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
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
          const payload = await res.json().catch(() => null);
          if (payload?.city || payload?.countryCode) {
            extra = ` · Geo: ${[payload.city, payload.countryCode].filter(Boolean).join(', ')}`;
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
          paused: false,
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
          paused: false,
          status: 200,
          ms,
          detail: ms > 1500 ? `Slow response · ${ms}ms` : `Healthy · ${ms}ms`,
          slow: ms > 1500,
        };
      } catch (err) {
        const paused = isPausedDatabaseError(err);
        return {
          id: 'supabase-db',
          label: 'Supabase Database & RLS API',
          url: 'PostgreSQL (Free Tier)',
          ok: false,
          paused,
          status: err?.status || 503,
          ms: Math.round(performance.now() - start),
          detail: err?.message || 'Database unreachable (may be paused)',
        };
      }
    };

    const checks = await Promise.all([
      probeUrl('Business Mode (/business)', '/business', 'GET'),
      probeUrl('Creative Mode (/portfolio)', '/portfolio', 'GET'),
      probeUrl('Geo & Bot API (/api/visit-context)', '/api/visit-context', 'GET', 'json'),
      probeUrl('Resume PDF Download', '/Resume_HoangNamLe.pdf', 'HEAD', 'pdf'),
      probeUrl('Brand Logo Asset', '/logo.svg', 'HEAD'),
      probeSupabase(),
    ]);

    const failedCount = checks.filter((c) => !c.ok).length;
    const slowCount = checks.filter((c) => c.ok && (c.slow || c.ms > 1800)).length;
    const supabasePaused = checks.some((c) => c.id === 'supabase-db' && !c.ok && c.paused);

    setHealthReport({
      checkedAt: new Date(),
      checks,
      failedCount,
      slowCount,
      supabasePaused,
      overall: failedCount > 0 ? 'issue' : slowCount > 0 ? 'degraded' : 'operational',
    });
    if (!supabasePaused) {
      setIsAutoPollingDb(false);
    }
    setHealthLoading(false);
  }, [authStatus]);

  useEffect(() => {
    if (authStatus !== 'authorized') return undefined;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) runHealthChecks();
    });
    return () => {
      cancelled = true;
    };
  }, [authStatus, runHealthChecks]);

  // Auto-poll Supabase whenever DB is paused on auth gate or inside Site Status
  useEffect(() => {
    const shouldPoll =
      authStatus === 'paused' || Boolean(isAutoPollingDb && healthReport?.supabasePaused);
    if (!shouldPoll) return undefined;

    const id = window.setInterval(() => {
      if (authStatus === 'paused') {
        verifyAdminSession(sessionRef.current);
      } else if (authStatus === 'authorized') {
        runHealthChecks();
        fetchAnalytics({ silent: true });
      }
    }, 3500);

    return () => window.clearInterval(id);
  }, [
    authStatus,
    isAutoPollingDb,
    healthReport?.supabasePaused,
    verifyAdminSession,
    runHealthChecks,
    fetchAnalytics,
  ]);

  const handleWakeDatabase = useCallback(async () => {
    setDbActionState('waking');
    setDbActionMsg('');
    setIsAutoPollingDb(true);

    try {
      let token = sessionToken;
      if (!token && supabase?.auth?.getSession) {
        const { data } = await supabase.auth.getSession();
        token = data?.session?.provider_token || data?.session?.access_token || '';
      }

      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch('/api/supabase-reactivate', {
        method: 'POST',
        headers,
      });
      const payload = await res.json().catch(() => null);
      if (payload?.dashboardUrl) {
        setRecoveryDashboardUrl(payload.dashboardUrl);
      }

      if (payload?.ok) {
        setDbActionMsg('Restore request sent. Auto-polling Supabase until online...');
      } else if (payload?.configured === false) {
        setDbActionMsg(
          payload?.message ||
            'Automatic restore token unavailable. Open Supabase Dashboard to resume manually.'
        );
      } else {
        setDbActionMsg(
          payload?.error || 'Could not trigger automatic restore. Use Supabase Dashboard fallback.'
        );
      }
    } catch {
      setDbActionMsg('Network error contacting /api/supabase-reactivate. Polling continues...');
    } finally {
      setDbActionState('idle');
    }
  }, [sessionToken]);

  const handlePingDatabase = useCallback(async () => {
    if (!supabase) return;
    setDbActionState('pinging');
    setDbActionMsg('');
    try {
      const { error } = await supabase
        .from('analytics_sessions')
        .select('session_id', { head: true, count: 'exact' })
        .limit(1);
      if (error) throw error;
      setLastDbPingAt(new Date().toISOString());
      setDbActionState('online');
      setDbActionMsg('Database ping succeeded — 7-day inactivity timer reset.');
      await Promise.all([runHealthChecks(), fetchAnalytics({ silent: true })]);
    } catch (err) {
      if (isPausedDatabaseError(err)) {
        setIsAutoPollingDb(true);
        setHealthReport((prev) => (prev ? { ...prev, supabasePaused: true, overall: 'issue' } : prev));
      }
      setDbActionMsg(err?.message || 'Ping failed.');
      setDbActionState('idle');
    }
  }, [runHealthChecks, fetchAnalytics]);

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
    setSessionToken('');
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
    const { error } = await supabase.from('admin_allowlist').delete().eq('email', email);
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
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedId(''), 1600);
  };

  const stats = useMemo(() => computeAdminStats(sessions, events), [sessions, events]);

  const filteredSessions = useMemo(
    () => filterAdminSessions(stats.enrichedSessions, sessionFilter, stats.sessionsConverted),
    [stats.enrichedSessions, sessionFilter, stats.sessionsConverted]
  );

  const inspectedSession = useMemo(
    () => stats.enrichedSessions.find((s) => s.session_id === inspectedSessionId) || null,
    [stats.enrichedSessions, inspectedSessionId]
  );

  const handleExportCsv = () => {
    const csv = buildSessionsCsv(filteredSessions, stats.sessionsConverted);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-visits-${formatDateInput(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const generatedUtmUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://namlehoang.vercel.app';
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
    if (healthReport.overall === 'degraded' || stats.clientErrors.length > 0) return 'degraded';
    return 'operational';
  }, [healthReport, stats.clientErrors.length]);

  const effectivePausedInHealth = Boolean(healthReport?.supabasePaused || dataPausedError);

  // ==========================================================================
  // RENDER: DARK SLATE AUTH GATES & PAUSED-DB RECOVERY
  // ==========================================================================

  if (authStatus === 'unconfigured') {
    return (
      <div
        data-surface="admin"
        className="min-h-screen bg-[#0B0D12] text-[#F1F5F9] flex items-center justify-center p-6"
      >
        <div className="w-full max-w-lg rounded-2xl bg-[#131722] border border-white/[0.08] p-8 space-y-5">
          <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <p className="font-tabular-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
              Admin Setup Required
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">
              Connect Supabase Environment Variables
            </h1>
            <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
              Add your Supabase credentials to{' '}
              <code className="px-1.5 py-0.5 rounded bg-white/10 text-xs">.env.local</code> and
              Vercel Project Settings to activate Google OAuth login and live telemetry.
            </p>
          </div>
          <pre className="rounded-xl bg-[#0B0D12] border border-white/[0.08] text-[#CBD5E1] p-4 text-xs font-tabular-mono overflow-x-auto leading-relaxed">
{`VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY`}
          </pre>
          <p className="text-xs text-[#7C8599]">
            Authorized primary admin:{' '}
            <strong className="text-[#F1F5F9]">{PRIMARY_ADMIN_EMAIL}</strong>
          </p>
        </div>
      </div>
    );
  }

  if (authStatus === 'checking') {
    return (
      <div
        data-surface="admin"
        className="min-h-screen bg-[#0B0D12] text-[#F1F5F9] flex items-center justify-center p-6"
      >
        <div className="flex items-center gap-3 px-5 py-3 rounded-full bg-[#131722] border border-white/[0.08] text-xs font-medium text-[#CBD5E1]">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
          <span>Verifying administrator session...</span>
        </div>
      </div>
    );
  }

  if (authStatus === 'paused') {
    return (
      <div
        data-surface="admin"
        className="min-h-screen bg-[#0B0D12] text-[#F1F5F9] flex items-center justify-center p-6"
      >
        <div className="w-full max-w-2xl space-y-4">
          <SupabaseRecoveryBanner
            isPaused
            dbActionState={dbActionState}
            statusMessage={dbActionMsg || authError}
            dashboardUrl={recoveryDashboardUrl}
            lastActivityIso={lastDbPingAt}
            onWakeDatabase={handleWakeDatabase}
            onPingDatabase={handlePingDatabase}
          />
          <div className="flex items-center justify-between text-xs text-[#7C8599] px-1">
            <span>Signed in as {user?.email || 'admin'}</span>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-[#CBD5E1] hover:text-white cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (authStatus === 'signed_out' || authStatus === 'unauthorized') {
    return (
      <div
        data-surface="admin"
        className="min-h-screen bg-[#0B0D12] text-[#F1F5F9] flex items-center justify-center p-6"
      >
        <div className="w-full max-w-md rounded-2xl bg-[#131722] border border-white/[0.08] p-8 text-center space-y-6">
          <div className="mx-auto w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>

          <div>
            <p className="font-tabular-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-300">
              Private Admin Console
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight">Sign in to continue</h1>
            <p className="mt-2 text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
              Restricted to authorized Google accounts for managing{' '}
              <span className="font-medium text-[#F1F5F9]">/business</span> &amp;{' '}
              <span className="font-medium text-[#F1F5F9]">/portfolio</span> analytics.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl bg-rose-950/40 border border-rose-500/35 px-4 py-3 text-xs text-rose-200 text-left leading-relaxed">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 min-h-[44px] py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 active:scale-[0.98] text-white text-sm font-semibold transition-all cursor-pointer"
          >
            <GoogleLogo />
            <span>Continue with Google</span>
          </button>

          <p className="text-[11px] text-[#7C8599]">
            Protected by Google OAuth &amp; PostgreSQL Row Level Security.
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: DARK SLATE OPERATOR WORKSPACE
  // ==========================================================================

  return (
    <div
      data-surface="admin"
      data-testid="admin-surface"
      className="min-h-screen bg-[#0B0D12] text-[#F1F5F9] flex flex-col lg:flex-row pb-20 lg:pb-0"
    >
      {/* PERSISTENT DESKTOP SIDEBAR (240px) */}
      <aside className="hidden lg:flex lg:w-60 shrink-0 flex-col justify-between bg-[#0E1118] border-r border-white/[0.08] p-4 sticky top-0 h-screen">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <span className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-tight truncate">Admin Console</p>
              <button
                type="button"
                onClick={() =>
                  setLiveEnabled((prev) => {
                    if (!prev) setRealtimeStatus('connecting');
                    return !prev;
                  })
                }
                className="font-tabular-mono text-[10px] text-emerald-400 flex items-center gap-1 cursor-pointer"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    !liveEnabled
                      ? 'bg-slate-400'
                      : realtimeStatus === 'live'
                      ? 'bg-emerald-400'
                      : 'bg-amber-400 animate-pulse'
                  }`}
                />
                <span>
                  {!liveEnabled
                    ? 'Live Paused'
                    : realtimeStatus === 'live'
                    ? 'Live Sync'
                    : 'Polling'}
                </span>
              </button>
            </div>
          </div>

          <nav aria-label="Admin views" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => selectTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 min-h-[44px] py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#191E2B] text-white border border-white/[0.09]'
                      : 'text-[#94A3B8] hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-indigo-400" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'command' && (
                    <span className="font-tabular-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                      {stats.activeNowCount} live
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-white/[0.08]">
          <div className="flex items-center justify-between px-2 text-[11px] text-[#7C8599]">
            <a
              href="/business"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white inline-flex items-center gap-1 no-underline"
            >
              /business <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="/portfolio"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white inline-flex items-center gap-1 no-underline"
            >
              /portfolio <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="px-2 flex items-center justify-between gap-2 text-[11px]">
            <span className="truncate text-[#94A3B8]">{user?.email || PRIMARY_ADMIN_EMAIL}</span>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#94A3B8] hover:text-rose-400 hover:bg-white/[0.04] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN OPERATOR WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#0B0D12]/95 backdrop-blur-md border-b border-white/[0.08]">
          <div className="px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-3">
              <h1 className="text-sm sm:text-base font-bold tracking-tight">
                {NAV_ITEMS.find((i) => i.id === activeTab)?.label || 'Command Center'}
              </h1>
              {loadingData && (
                <span className="font-tabular-mono text-[10px] text-indigo-300">Syncing...</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Date range presets"
                className="inline-flex rounded-lg bg-[#131722] border border-white/[0.08] p-0.5 text-[11px]"
              >
                {RANGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={range === opt.id}
                    onClick={() => setRange(opt.id)}
                    className={`min-h-[44px] sm:min-h-[34px] px-2.5 py-1 rounded-md cursor-pointer ${
                      range === opt.id
                        ? 'bg-indigo-500 text-white font-semibold'
                        : 'text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {range === 'custom' && (
                <div className="flex items-center gap-1.5 text-[11px]">
                  <input
                    type="date"
                    aria-label="Custom start date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="min-h-[44px] sm:min-h-[36px] px-2 py-1 rounded bg-[#131722] border border-white/10 text-[#CBD5E1]"
                  />
                  <input
                    type="date"
                    aria-label="Custom end date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="min-h-[44px] sm:min-h-[36px] px-2 py-1 rounded bg-[#131722] border border-white/10 text-[#CBD5E1]"
                  />
                </div>
              )}

              <button
                type="button"
                aria-pressed={liveEnabled}
                aria-label="Toggle live realtime sync"
                onClick={() =>
                  setLiveEnabled((prev) => {
                    if (!prev) setRealtimeStatus('connecting');
                    return !prev;
                  })
                }
                className="lg:hidden inline-flex items-center gap-1.5 min-h-[44px] px-2.5 rounded-lg bg-[#131722] border border-white/[0.08] font-tabular-mono text-[11px] text-[#CBD5E1] cursor-pointer"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    !liveEnabled
                      ? 'bg-slate-400'
                      : realtimeStatus === 'live'
                      ? 'bg-emerald-400'
                      : 'bg-amber-400 animate-pulse'
                  }`}
                />
                <span>{liveEnabled ? 'Live' : 'Paused'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3 rounded-lg bg-[#131722] border border-white/[0.08] text-xs text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">CSV</span>
              </button>

              <button
                type="button"
                aria-label="Refresh analytics"
                onClick={() => {
                  fetchAnalytics({ silent: false });
                  if (activeTab === 'health') runHealthChecks();
                }}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] px-2.5 rounded-lg bg-[#131722] border border-white/[0.08] text-xs text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out (mobile)"
                className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2.5 rounded-lg bg-[#131722] border border-white/[0.08] text-xs text-[#CBD5E1] hover:text-rose-400 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* COMPACT MOBILE VIEW SWITCHER (inside same sticky header so wrapped controls never overlap) */}
          <nav
            aria-label="Mobile admin views"
            className="lg:hidden bg-[#0E1118] border-t border-white/[0.08] px-4 py-1.5 flex gap-1.5 overflow-x-auto"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={activeTab === item.id ? 'page' : undefined}
                onClick={() => selectTab(item.id)}
                className={`shrink-0 min-h-[44px] px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-indigo-500 text-white'
                    : 'bg-[#131722] text-[#94A3B8]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </header>

        <main className="p-4 sm:p-6 space-y-5 max-w-6xl w-full">
          {customRangeInvalid && (
            <div className="rounded-xl bg-amber-950/35 border border-amber-500/35 px-4 py-3 text-xs text-amber-200">
              Start date must be on or before end date. Adjust the custom range to refresh metrics.
            </div>
          )}
          {dataError && (
            <div className="rounded-xl bg-rose-950/35 border border-rose-500/35 px-4 py-3 text-xs text-rose-200 flex items-center justify-between gap-3">
              <span>{dataError}</span>
              <button
                type="button"
                onClick={() => selectTab('health')}
                className="min-h-[36px] px-3 py-1 rounded bg-rose-500/20 text-rose-200 font-semibold cursor-pointer shrink-0"
              >
                Inspect Status
              </button>
            </div>
          )}

          {/* VIEW 1: COMMAND CENTER */}
          {activeTab === 'command' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  ['Online Now', stats.activeNowCount, 'text-emerald-400'],
                  ['Unique Visitors', stats.uniqueVisitors, 'text-white'],
                  ['Total Sessions', stats.totalSessions, 'text-white'],
                  ['Avg Stay', formatDuration(stats.avgEngagedMs), 'text-indigo-300'],
                  ['CV / Contact', stats.resumeDownloads + stats.contactCopies, 'text-amber-300'],
                ].map(([label, val, tone]) => (
                  <div
                    key={label}
                    className="rounded-xl bg-[#131722] border border-white/[0.08] p-3.5"
                  >
                    <p className="text-[11px] text-[#7C8599]">{label}</p>
                    <p className={`font-tabular-mono text-2xl font-bold mt-1 ${tone}`}>{val}</p>
                  </div>
                ))}
              </div>

              <section className="rounded-xl bg-[#131722] border border-white/[0.08] overflow-hidden">
                <div className="p-4 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold">Visitor Journeys &amp; UTM Attribution</h2>
                    <p className="text-[11px] text-[#7C8599]">
                      Click any visitor row to inspect active section dwell and timeline
                    </p>
                  </div>

                  <div role="group" aria-label="Visitor filters" className="flex flex-wrap gap-1.5">
                    {SESSION_FILTERS.map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={sessionFilter === id}
                        onClick={() => setSessionFilter(id)}
                        className={`min-h-[36px] px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                          sessionFilter === id
                            ? 'bg-indigo-500 text-white'
                            : 'bg-[#191E2B] text-[#94A3B8] hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredSessions.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#7C8599]">
                    No visitor sessions match this filter.
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.06]">
                    {filteredSessions.map((s) => {
                      const topSec = s.rankedSections[0] || null;
                      const highIntent = stats.sessionsConverted.has(s.session_id);
                      return (
                        <button
                          key={s.session_id}
                          type="button"
                          onClick={() => setInspectedSessionId(s.session_id)}
                          className={`w-full text-left px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors cursor-pointer ${
                            inspectedSessionId === s.session_id ? 'bg-indigo-500/10' : ''
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                s.isOnline ? 'bg-emerald-400' : 'bg-white/20'
                              }`}
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-tabular-mono text-xs font-bold">
                                  Visitor #{s.visitorNum}
                                </span>
                                {s.utm_source && (
                                  <span className="font-tabular-mono text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-400/20">
                                    {s.utm_source}
                                    {s.utm_campaign ? ` · ${s.utm_campaign}` : ''}
                                  </span>
                                )}
                                {topSec && (
                                  <span className="font-tabular-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">
                                    Most stayed: {topSec.label} ({formatDuration(topSec.ms)})
                                  </span>
                                )}
                                {highIntent && (
                                  <span className="font-tabular-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300">
                                    HIGH INTENT
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#7C8599] truncate mt-0.5">
                                {s.loc?.full} · {s.device_type || 'desktop'} ·{' '}
                                {s.browser || 'Unknown'} ·{' '}
                                {s.visited_business && s.visited_portfolio
                                  ? 'Business + Creative'
                                  : `/${s.entry_page || 'business'}`}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 font-tabular-mono text-xs text-[#94A3B8]">
                            <span>{formatDuration(s.total_engaged_ms)}</span>
                            <span className="text-[11px] text-[#7C8599]">
                              {formatRelativeTime(s.started_at)}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}

          {/* VIEW 2: TRAFFIC, ACTIVE SECTION DWELL & CONVERSION FUNNEL */}
          {activeTab === 'traffic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <SectionDwellPanel
                  title="Where Users Stay · Business Mode (/business)"
                  avgMs={stats.avgBizMs}
                  sections={stats.businessSections}
                  accentClass="text-indigo-300"
                  barClass="bg-indigo-500"
                />
                <SectionDwellPanel
                  title="Where Users Stay · Creative Mode (/portfolio)"
                  avgMs={stats.avgPortMs}
                  sections={stats.portfolioSections}
                  accentClass="text-amber-300"
                  barClass="bg-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#131722] border border-white/[0.08] p-5 space-y-3">
                  <h2 className="text-sm font-bold">Conversion Funnel</h2>
                  {stats.funnel.map((step) => {
                    const pct = Math.round(
                      (step.value / Math.max(1, stats.totalSessions)) * 100
                    );
                    return (
                      <div key={step.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-[#CBD5E1]">{step.label}</span>
                          <span className="font-tabular-mono font-bold">
                            {step.value} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                          <div
                            className="h-full bg-emerald-400 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-[#131722] border border-white/[0.08] p-5 space-y-3">
                  <h2 className="text-sm font-bold">Top Locations</h2>
                  {stats.topLocations.length === 0 ? (
                    <p className="text-xs text-[#7C8599]">No location telemetry yet.</p>
                  ) : (
                    stats.topLocations.map((loc) => (
                      <div
                        key={loc.label}
                        className="flex items-center justify-between text-xs py-1.5 border-b border-white/[0.05] last:border-0"
                      >
                        <span className="text-[#CBD5E1]">
                          {loc.flag} {loc.label}
                        </span>
                        <span className="font-tabular-mono text-[#94A3B8]">
                          {loc.visits} visits · {loc.uniqueVisitors} unique
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: SITE STATUS & SUPABASE 7-DAY RECOVERY */}
          {activeTab === 'health' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#131722] border border-white/[0.08] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        effectivePausedInHealth || overallHealthState === 'issue'
                          ? 'bg-rose-400 animate-pulse'
                          : overallHealthState === 'degraded'
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                      }`}
                    />
                    <span>
                      Status:{' '}
                      {effectivePausedInHealth
                        ? 'SUPABASE PAUSED OR UNREACHABLE'
                        : overallHealthState.toUpperCase()}
                    </span>
                  </p>
                  <p className="text-xs text-[#7C8599] mt-0.5">
                    Live probes for routes, Geo API, Resume PDF, brand assets, and Supabase RLS
                  </p>
                </div>

                <button
                  type="button"
                  onClick={runHealthChecks}
                  disabled={healthLoading}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {healthLoading ? 'Probing...' : 'Re-probe'}
                </button>
              </div>

              <SupabaseRecoveryBanner
                isPaused={effectivePausedInHealth}
                dbActionState={dbActionState}
                statusMessage={dbActionMsg}
                dashboardUrl={recoveryDashboardUrl}
                lastActivityIso={lastDbPingAt || stats.latestActivityIso}
                onWakeDatabase={handleWakeDatabase}
                onPingDatabase={handlePingDatabase}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {(healthReport?.checks || []).map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-[#131722] border border-white/[0.08] p-4 space-y-1.5"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xs font-semibold truncate">{c.label}</span>
                      <span
                        className={`font-tabular-mono text-[10px] px-2 py-0.5 rounded shrink-0 ${
                          c.ok
                            ? c.slow
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {c.ok ? (c.slow ? 'SLOW' : 'OK') : c.paused ? 'PAUSED' : 'DOWN'}
                      </span>
                    </div>
                    <p className="font-tabular-mono text-[11px] text-[#7C8599]">{c.detail}</p>
                  </div>
                ))}
              </div>

              <section className="rounded-xl bg-[#131722] border border-white/[0.08] p-5 space-y-3">
                <h2 className="text-sm font-bold">
                  Captured Browser JS Errors ({stats.clientErrors.length})
                </h2>
                {stats.clientErrors.length === 0 ? (
                  <p className="text-xs text-emerald-300">
                    Zero JavaScript runtime errors reported by visitors in the selected timeframe.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {stats.clientErrors.slice(0, 15).map((errEv) => (
                      <div
                        key={errEv.id}
                        className="rounded-lg bg-rose-950/30 border border-rose-500/30 p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between font-tabular-mono text-[10px] text-rose-300">
                          <span>
                            /{errEv.page} · {errEv.target_id}
                          </span>
                          <span>{formatRelativeTime(errEv.created_at)}</span>
                        </div>
                        <p className="text-[#F1F5F9] break-words">{errEv.target_label}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* VIEW 4: SETTINGS, ACCESS CONTROL & UTM BUILDER */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <section className="rounded-xl bg-[#131722] border border-white/[0.08] p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-bold">Trackable UTM Link Builder</h2>
                  <p className="text-[11px] text-[#7C8599] mt-0.5">
                    Tag links placed inside resumes, emails, or social profiles.
                  </p>
                </div>

                <div className="flex gap-2">
                  {['business', 'portfolio'].map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      aria-pressed={utmPage === pg}
                      onClick={() => setUtmPage(pg)}
                      className={`flex-1 min-h-[44px] py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                        utmPage === pg
                          ? 'bg-indigo-500 text-white border-indigo-400'
                          : 'bg-[#0B0D12] text-[#94A3B8] border-white/10'
                      }`}
                    >
                      /{pg}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label
                      htmlFor="admin-utm-source"
                      className="block text-[11px] text-[#7C8599] mb-1"
                    >
                      Source
                    </label>
                    <input
                      id="admin-utm-source"
                      type="text"
                      value={utmSource}
                      onChange={(e) => setUtmSource(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-white/10 text-[#F1F5F9] outline-none focus:border-indigo-400"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-utm-campaign"
                      className="block text-[11px] text-[#7C8599] mb-1"
                    >
                      Campaign
                    </label>
                    <input
                      id="admin-utm-campaign"
                      type="text"
                      value={utmCampaign}
                      onChange={(e) => setUtmCampaign(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-white/10 text-[#F1F5F9] outline-none focus:border-indigo-400"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[#0B0D12] border border-white/[0.07]">
                  <code className="font-tabular-mono text-[11px] text-indigo-300 truncate">
                    {generatedUtmUrl}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(generatedUtmUrl, 'utm')}
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-500 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    {copiedId === 'utm' ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === 'utm' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </section>

              <section className="rounded-xl bg-[#131722] border border-white/[0.08] p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-bold">
                    Authorized Google Admins ({admins.length})
                  </h2>
                  <p className="text-[11px] text-[#7C8599] mt-0.5">
                    Manage PostgreSQL allowlist access and local browser telemetry exclusion.
                  </p>
                </div>

                <div className="space-y-1.5">
                  {admins.map((adm) => (
                    <div
                      key={adm.email}
                      className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#0B0D12] border border-white/[0.06]"
                    >
                      <span className="truncate">{adm.email}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-tabular-mono text-[10px] px-2 py-0.5 rounded bg-white/10">
                          {adm.is_primary ? 'PRIMARY' : 'ADMIN'}
                        </span>
                        {!adm.is_primary && (
                          <button
                            type="button"
                            onClick={() => handleRemoveAdmin(adm.email)}
                            aria-label={`Remove ${adm.email}`}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#7C8599] hover:text-rose-400 hover:bg-white/[0.05] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddAdmin} className="flex gap-2">
                  <label htmlFor="admin-add-email" className="sr-only">
                    Add Google admin email
                  </label>
                  <input
                    id="admin-add-email"
                    type="email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="Add Google email..."
                    className="flex-1 min-h-[44px] px-3 py-2 rounded-lg bg-[#0B0D12] border border-white/10 text-xs text-[#F1F5F9] outline-none focus:border-indigo-400"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </form>

                {adminActionMsg && <p className="text-xs text-indigo-300">{adminActionMsg}</p>}

                <div className="pt-3 border-t border-white/[0.08] space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold">Ignore my visits on this browser</p>
                      <p className="text-[11px] text-[#7C8599]">
                        Prevents owner browsing from skewing public analytics.
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-pressed={ignoreSelf}
                      onClick={handleToggleIgnoreSelf}
                      className={`min-h-[44px] px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                        ignoreSelf
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                          : 'bg-white/10 text-[#CBD5E1]'
                      }`}
                    >
                      {ignoreSelf ? 'Ignored' : 'Tracking ON'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
                    <div>
                      <p className="text-xs font-semibold text-rose-300">Reset analytics records</p>
                      <p className="text-[11px] text-[#7C8599]">
                        Clear test sessions and events from Supabase.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleClearAllAnalytics}
                      className="min-h-[44px] px-4 py-1.5 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-400/25 text-xs font-medium cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      <VisitorInspectorDrawer
        session={inspectedSession}
        events={
          inspectedSession ? stats.eventsBySession[inspectedSession.session_id] || [] : []
        }
        isConverted={
          inspectedSession ? stats.sessionsConverted.has(inspectedSession.session_id) : false
        }
        onClose={() => setInspectedSessionId(null)}
      />
    </div>
  );
}
