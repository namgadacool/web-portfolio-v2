import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
// FORMATTING HELPERS
// ============================================================================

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
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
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
  experience_close: 'Finished reading experience',
  project_open: 'Opened design project',
  project_close: 'Finished viewing project',
  video_play: 'Played video',
  other_project_open: 'Viewed standalone piece',
  resume_preview: 'Opened resume preview',
  resume_download: 'Downloaded Resume PDF',
  resume_print: 'Printed Resume',
  contact_copy: 'Copied contact info',
  keyword_filter: 'Clicked skill keyword',
  category_filter: 'Filtered design category',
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
  { id: '7d', label: '7 days', ms: 7 * 24 * 3600 * 1000 },
  { id: '30d', label: '30 days', ms: 30 * 24 * 3600 * 1000 },
  { id: 'all', label: 'All time', ms: null },
];

// ============================================================================
// ADMIN DASHBOARD COMPONENT
// ============================================================================

export default function AdminDashboard() {
  const [authStatus, setAuthStatus] = useState(
    isSupabaseConfigured ? 'checking' : 'unconfigured'
  ); // checking | unconfigured | signed_out | unauthorized | authorized
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState('');

  const [range, setRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview'); // overview | content | sessions | settings
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [sessions, setSessions] = useState([]);
  const [events, setEvents] = useState([]);
  const [admins, setAdmins] = useState([]);

  const [ignoreSelf, setIgnoreSelf] = useState(() => isAnalyticsIgnored());
  const [sessionFilter, setSessionFilter] = useState('all'); // all | high_intent | business | portfolio | both
  const [expandedSessionId, setExpandedSessionId] = useState(null);

  // Admin management + UTM builder state
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminActionMsg, setAdminActionMsg] = useState('');
  const [utmPage, setUtmPage] = useState('business');
  const [utmSource, setUtmSource] = useState('cv_pdf');
  const [utmCampaign, setUtmCampaign] = useState('2027_applications');
  const [copiedId, setCopiedId] = useState('');

  // Ensure /admin is never indexed & uses clean light canvas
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

    // Verify against Supabase RLS-protected admin_allowlist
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

    // Automatically exclude this admin browser from future visitor tracking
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

  const fetchAnalytics = useCallback(async () => {
    if (!supabase || authStatus !== 'authorized') return;
    setLoadingData(true);
    setDataError('');

    try {
      const rangeSpec = RANGE_OPTIONS.find((r) => r.id === range);
      const sinceIso = rangeSpec?.ms
        ? new Date(Date.now() - rangeSpec.ms).toISOString()
        : null;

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

      if (sinceIso) {
        sessQuery = sessQuery.gte('started_at', sinceIso);
        evQuery = evQuery.gte('created_at', sinceIso);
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
    } catch (err) {
      setDataError(err?.message || 'Could not load analytics data.');
    } finally {
      setLoadingData(false);
    }
  }, [authStatus, range]);

  useEffect(() => {
    if (authStatus === 'authorized') {
      fetchAnalytics();
    }
  }, [authStatus, fetchAnalytics]);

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
    if (error) {
      setAuthError(error.message);
    }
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
    fetchAnalytics();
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
    fetchAnalytics();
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
    fetchAnalytics();
  };

  const copyText = (text, id) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1600);
  };

  // ==========================================================================
  // COMPUTED INSIGHTS & AGGREGATIONS
  // ==========================================================================

  const stats = useMemo(() => {
    const totalSessions = sessions.length;
    const uniqueVisitorsSet = new Set(sessions.map((s) => s.visitor_id));
    const uniqueVisitors = uniqueVisitorsSet.size;
    const returningSessions = sessions.filter((s) => s.is_returning).length;

    let totalEngagedMs = 0;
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

    const sectionTotals = {};
    const sectionSessions = {};
    const referrerMap = {};
    const deviceMap = { desktop: 0, mobile: 0, tablet: 0 };
    const timezoneMap = {};
    const dailyMap = {};

    sessions.forEach((s) => {
      totalEngagedMs += s.total_engaged_ms || 0;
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

      if (Math.max(s.business_scroll_pct || 0, s.portfolio_scroll_pct || 0) >= 50) {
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

      const dev = s.device_type || 'desktop';
      deviceMap[dev] = (deviceMap[dev] || 0) + 1;

      if (s.timezone) {
        timezoneMap[s.timezone] = (timezoneMap[s.timezone] || 0) + 1;
      }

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
      dailyMap[dayKey].visitors.add(s.visitor_id);
      dailyMap[dayKey].engagedMs += s.total_engaged_ms || 0;
    });

    // Event aggregations
    const eventsBySession = {};
    const expStats = {};
    const projectStats = {};
    const videoStats = {};
    const keywordStats = {};
    const categoryStats = {};
    const contactCopyStats = {};

    let resumePreviews = 0;
    let resumeDownloads = 0;
    let resumePrints = 0;
    let contactCopies = 0;
    let switchBizToPort = 0;
    let switchPortToBiz = 0;

    const sessionsOpenedContent = new Set();
    const sessionsPreviewedResume = new Set();
    const sessionsConverted = new Set();

    events.forEach((ev) => {
      if (!eventsBySession[ev.session_id]) eventsBySession[ev.session_id] = [];
      eventsBySession[ev.session_id].push(ev);

      const label = ev.target_label || ev.target_id || 'Unknown';
      switch (ev.event_type) {
        case 'mode_switch':
          if (ev.target_id === 'business_to_portfolio') switchBizToPort += 1;
          if (ev.target_id === 'portfolio_to_business') switchPortToBiz += 1;
          break;
        case 'experience_open':
          sessionsOpenedContent.add(ev.session_id);
          if (!expStats[label]) expStats[label] = { label, opens: 0, totalMs: 0, closes: 0 };
          expStats[label].opens += 1;
          break;
        case 'experience_close':
          if (!expStats[label]) expStats[label] = { label, opens: 0, totalMs: 0, closes: 0 };
          expStats[label].totalMs += ev.duration_ms || 0;
          expStats[label].closes += 1;
          break;
        case 'project_open':
          sessionsOpenedContent.add(ev.session_id);
          if (!projectStats[label])
            projectStats[label] = { label, opens: 0, totalMs: 0, closes: 0 };
          projectStats[label].opens += 1;
          break;
        case 'project_close':
          if (!projectStats[label])
            projectStats[label] = { label, opens: 0, totalMs: 0, closes: 0 };
          projectStats[label].totalMs += ev.duration_ms || 0;
          projectStats[label].closes += 1;
          break;
        case 'video_play':
          sessionsOpenedContent.add(ev.session_id);
          videoStats[label] = (videoStats[label] || 0) + 1;
          break;
        case 'resume_preview':
          resumePreviews += 1;
          sessionsPreviewedResume.add(ev.session_id);
          break;
        case 'resume_download':
          resumeDownloads += 1;
          sessionsConverted.add(ev.session_id);
          break;
        case 'resume_print':
          resumePrints += 1;
          sessionsConverted.add(ev.session_id);
          break;
        case 'contact_copy':
          contactCopies += 1;
          sessionsConverted.add(ev.session_id);
          contactCopyStats[label] = (contactCopyStats[label] || 0) + 1;
          break;
        case 'keyword_filter':
          keywordStats[label] = (keywordStats[label] || 0) + 1;
          break;
        case 'category_filter':
          categoryStats[label] = (categoryStats[label] || 0) + 1;
          break;
        default:
          break;
      }
    });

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
      .slice(-14)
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

    const topTimezones = Object.entries(timezoneMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const businessSections = buildSectionRanking(BUSINESS_SECTION_ORDER);
    const portfolioSections = buildSectionRanking(PORTFOLIO_SECTION_ORDER);
    const allTopSection = [...businessSections, ...portfolioSections].sort(
      (a, b) => b.totalMs - a.totalMs
    )[0];

    const avgEngagedMs = totalSessions > 0 ? Math.round(totalEngagedMs / totalSessions) : 0;
    const avgBizMs = bizVisits > 0 ? Math.round(bizTotalMs / bizVisits) : 0;
    const avgPortMs = portVisits > 0 ? Math.round(portTotalMs / portVisits) : 0;
    const avgBizScroll = bizVisits > 0 ? Math.round(bizScrollSum / bizVisits) : 0;
    const avgPortScroll = portVisits > 0 ? Math.round(portScrollSum / portVisits) : 0;

    return {
      totalSessions,
      uniqueVisitors,
      returningSessions,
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
      allTopSection,
      topReferrers,
      deviceMap,
      topTimezones,
      dailySeries,
      eventsBySession,
      expRank: Object.values(expStats).sort((a, b) => b.opens - a.opens),
      projectRank: Object.values(projectStats).sort((a, b) => b.opens - a.opens),
      videoRank: Object.entries(videoStats)
        .map(([label, plays]) => ({ label, plays }))
        .sort((a, b) => b.plays - a.plays),
      keywordRank: Object.entries(keywordStats)
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count),
      categoryRank: Object.entries(categoryStats)
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count),
      contactCopyRank: Object.entries(contactCopyStats)
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count),
      resumePreviews,
      resumeDownloads,
      resumePrints,
      contactCopies,
      funnel: [
        { label: 'Total Sessions', value: totalSessions },
        { label: 'Scrolled ≥ 50%', value: scrolledHalfSessions },
        { label: 'Opened Work / Project / Video', value: sessionsOpenedContent.size },
        { label: 'Previewed Resume', value: sessionsPreviewedResume.size },
        { label: 'Downloaded CV / Copied Contact', value: sessionsConverted.size },
      ],
      sessionsConverted,
    };
  }, [sessions, events]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (sessionFilter === 'high_intent') return stats.sessionsConverted.has(s.session_id);
      if (sessionFilter === 'business') return s.visited_business && !s.visited_portfolio;
      if (sessionFilter === 'portfolio') return s.visited_portfolio && !s.visited_business;
      if (sessionFilter === 'both') return s.visited_business && s.visited_portfolio;
      return true;
    });
  }, [sessions, sessionFilter, stats.sessionsConverted]);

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
              Add your Supabase project credentials to{' '}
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

  const maxDailySessions = Math.max(1, ...stats.dailySeries.map((d) => d.sessions));

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] pb-20">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-[#F5F5F7]/92 backdrop-blur-md border-b border-black/[0.06]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-2xl bg-[#1D1D1F] text-white flex items-center justify-center shrink-0">
              <ShieldIcon className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold tracking-tight truncate">
                Portfolio Admin Console
              </h1>
              <p className="text-[11px] text-[#6E6E73] truncate">
                Signed in as {user?.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Date Range Pills */}
            <div className="inline-flex items-center rounded-full bg-white border border-black/[0.08] p-0.5 text-xs">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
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
              onClick={fetchAnalytics}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-black/[0.04] border border-black/[0.08] text-xs font-medium text-[#1D1D1F] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshIcon className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 border border-black/[0.08] text-xs font-medium text-[#515154] transition-colors cursor-pointer"
            >
              <LogOutIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-2.5 flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview & Dwell' },
            { id: 'content', label: 'Content & Funnel' },
            { id: 'sessions', label: `Sessions (${sessions.length})` },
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
            TAB 1: OVERVIEW, BUSINESS VS PORTFOLIO & SECTION DWELL HEATMAP
        ================================================================== */}
        {activeTab === 'overview' && (
          <>
            {/* Top KPI Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
              <div className="rounded-2xl bg-white border border-black/[0.06] p-5">
                <p className="text-[11px] font-medium text-[#6E6E73]">
                  Unique Visitors
                </p>
                <p className="mt-1.5 font-mono-tech text-2xl sm:text-3xl font-bold text-[#1D1D1F]">
                  {stats.uniqueVisitors}
                </p>
                <p className="mt-1 text-[11px] text-[#6E6E73]">
                  {stats.returningSessions} returning visits
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.06] p-5">
                <p className="text-[11px] font-medium text-[#6E6E73]">
                  Total Sessions
                </p>
                <p className="mt-1.5 font-mono-tech text-2xl sm:text-3xl font-bold text-[#1D1D1F]">
                  {stats.totalSessions}
                </p>
                <p className="mt-1 text-[11px] text-[#6E6E73]">
                  {stats.bothVisits} viewed both modes
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.06] p-5">
                <p className="text-[11px] font-medium text-[#6E6E73]">
                  Avg. Active Stay
                </p>
                <p className="mt-1.5 font-mono-tech text-2xl sm:text-3xl font-bold text-[#1D1D1F]">
                  {formatDuration(stats.avgEngagedMs)}
                </p>
                <p className="mt-1 text-[11px] text-[#6E6E73]">
                  Idle-filtered engaged time
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-black/[0.06] p-5">
                <p className="text-[11px] font-medium text-[#6E6E73]">
                  Most Attention
                </p>
                <p className="mt-1.5 text-base sm:text-lg font-bold text-[#4F46E5] leading-snug truncate">
                  {stats.allTopSection && stats.allTopSection.totalMs > 0
                    ? stats.allTopSection.label
                    : 'No data yet'}
                </p>
                <p className="mt-1 text-[11px] text-[#6E6E73]">
                  {stats.allTopSection && stats.allTopSection.totalMs > 0
                    ? `${formatDuration(stats.allTopSection.avgMs)} avg dwell`
                    : 'Waiting for visits'}
                </p>
              </div>

              <div className="col-span-2 lg:col-span-1 rounded-2xl bg-[#161619] text-white p-5">
                <p className="text-[11px] font-medium text-white/60">
                  Recruiter Intent
                </p>
                <p className="mt-1.5 font-mono-tech text-2xl sm:text-3xl font-bold text-[#FFD147]">
                  {stats.resumeDownloads + stats.contactCopies}
                </p>
                <p className="mt-1 text-[11px] text-white/65">
                  {stats.resumeDownloads} CV downloads · {stats.contactCopies} copies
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

              {/* Dual Split Comparison Bars */}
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
                    Which page gets visited more (Entry page: {stats.entryBiz} Business / {stats.entryPort} Portfolio)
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
                    Which page holds attention longer (Avg scroll: {stats.avgBizScroll}% Business vs {stats.avgPortScroll}% Portfolio)
                  </p>
                </div>
              </div>
            </section>

            {/* Where Visitors Stay Most (Section Dwell Ranking) */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Business Sections */}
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
                          style={{ width: `${Math.max(sec.sharePct, sec.totalMs > 0 ? 4 : 0)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Portfolio Sections */}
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
                          style={{ width: `${Math.max(sec.sharePct, sec.totalMs > 0 ? 4 : 0)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Daily Traffic Trend */}
            <section className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4F46E5]">
                    Daily Activity (Last 14 Active Days)
                  </p>
                  <h3 className="text-base font-bold">Sessions &amp; Unique Visitors</h3>
                </div>
              </div>

              {stats.dailySeries.length === 0 ? (
                <p className="text-xs text-[#6E6E73] py-6 text-center">
                  No visitor sessions recorded in this period yet.
                </p>
              ) : (
                <div className="flex items-end gap-2 sm:gap-3 h-40 pt-4">
                  {stats.dailySeries.map((d) => {
                    const hPct = Math.max(8, Math.round((d.sessions / maxDailySessions) * 100));
                    return (
                      <div
                        key={d.day}
                        title={`${d.day}: ${d.sessions} sessions, ${d.visitors} unique, ${formatDuration(d.avgMs)} avg stay`}
                        className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full group"
                      >
                        <span className="font-mono-tech text-[10px] text-[#515154] opacity-80 group-hover:opacity-100">
                          {d.sessions}
                        </span>
                        <div className="w-full max-w-[36px] flex-1 flex items-end">
                          <div
                            className="w-full rounded-t-lg bg-gradient-to-t from-[#4F46E5] to-[#6366F1] group-hover:from-[#FF5E3A] group-hover:to-[#FF8E42] transition-colors"
                            style={{ height: `${hPct}%` }}
                          />
                        </div>
                        <span className="font-mono-tech text-[9.5px] text-[#86868B]">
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
            TAB 2: CONTENT PERFORMANCE, RECRUITER FUNNEL & TRAFFIC SOURCES
        ================================================================== */}
        {activeTab === 'content' && (
          <>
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

            {/* Most Opened Experience Case Studies & Design Projects */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
                <h3 className="text-base font-bold">
                  Top Work Experiences Opened (/business)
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
                          {item.opens} opens
                          {item.closes > 0
                            ? ` · ${formatDuration(item.totalMs / item.closes)} avg`
                            : ''}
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
                <h3 className="text-base font-bold">
                  Top Design Projects &amp; Videos (/portfolio)
                </h3>
                {stats.projectRank.length === 0 && stats.videoRank.length === 0 ? (
                  <p className="text-xs text-[#6E6E73]">No design projects or videos opened yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {stats.projectRank.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-3 rounded-xl bg-[#F5F5F7] px-4 py-3 text-xs"
                      >
                        <span className="font-semibold text-[#1D1D1F] truncate">
                          {item.label}
                        </span>
                        <span className="font-mono-tech text-[#FF5E3A] shrink-0">
                          {item.opens} opens
                          {item.closes > 0
                            ? ` · ${formatDuration(item.totalMs / item.closes)} avg`
                            : ''}
                        </span>
                      </div>
                    ))}
                    {stats.videoRank.map((v) => (
                      <div
                        key={v.label}
                        className="flex items-center justify-between gap-3 rounded-xl bg-amber-50/70 border border-amber-200/60 px-4 py-2.5 text-xs"
                      >
                        <span className="font-medium text-[#1D1D1F] truncate">
                          Video: {v.label}
                        </span>
                        <span className="font-mono-tech text-amber-800 shrink-0">
                          {v.plays} plays
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-black/[0.06]">
                  <p className="text-xs font-semibold text-[#424245] mb-2">
                    Contact &amp; Resume Actions
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs">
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
              </div>
            </section>

            {/* Traffic Sources, Devices & Regions */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-3">
                <h3 className="text-sm font-bold">Traffic Sources &amp; UTMs</h3>
                {stats.topReferrers.length === 0 ? (
                  <p className="text-xs text-[#6E6E73]">No traffic data yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {stats.topReferrers.map((r) => (
                      <div key={r.name} className="flex items-center justify-between text-xs">
                        <span className="text-[#424245] truncate pr-2">{r.name}</span>
                        <span className="font-mono-tech font-semibold text-[#1D1D1F]">
                          {r.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-3">
                <h3 className="text-sm font-bold">Devices</h3>
                {(['desktop', 'mobile', 'tablet']).map((dev) => {
                  const count = stats.deviceMap[dev] || 0;
                  const pct =
                    stats.totalSessions > 0
                      ? Math.round((count / stats.totalSessions) * 100)
                      : 0;
                  return (
                    <div key={dev} className="space-y-1">
                      <div className="flex items-center justify-between text-xs capitalize">
                        <span>{dev}</span>
                        <span className="font-mono-tech text-[#515154]">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-black/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1D1D1F]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-3">
                <h3 className="text-sm font-bold">Visitor Timezones</h3>
                {stats.topTimezones.length === 0 ? (
                  <p className="text-xs text-[#6E6E73]">No timezone data yet.</p>
                ) : (
                  <div className="space-y-2">
                    {stats.topTimezones.map((tz) => (
                      <div key={tz.name} className="flex items-center justify-between text-xs">
                        <span className="text-[#424245] truncate pr-2">{tz.name}</span>
                        <span className="font-mono-tech font-semibold text-[#1D1D1F]">
                          {tz.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* ==================================================================
            TAB 3: VISITOR SESSIONS & CHRONOLOGICAL JOURNEY LOG
        ================================================================== */}
        {activeTab === 'sessions' && (
          <section className="rounded-[24px] bg-white border border-black/[0.06] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Recent Visitor Journeys</h2>
                <p className="text-xs text-[#6E6E73]">
                  Click any session row to inspect exact section dwell and action timeline.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { id: 'all', label: 'All' },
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
                        ? 'bg-[#1D1D1F] text-white'
                        : 'bg-[#F5F5F7] text-[#515154] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredSessions.length === 0 ? (
              <p className="text-xs text-[#6E6E73] py-8 text-center">
                No matching sessions found.
              </p>
            ) : (
              <div className="divide-y divide-black/[0.06]">
                {filteredSessions.slice(0, 60).map((s) => {
                  const isOpen = expandedSessionId === s.session_id;
                  const sEvents = [...(stats.eventsBySession[s.session_id] || [])].sort(
                    (a, b) => new Date(a.created_at) - new Date(b.created_at)
                  );
                  const isConverted = stats.sessionsConverted.has(s.session_id);
                  const topSec = Object.entries(s.section_dwell || {}).sort(
                    (a, b) => (b[1] || 0) - (a[1] || 0)
                  )[0];

                  return (
                    <div key={s.session_id} className="py-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSessionId(isOpen ? null : s.session_id)
                        }
                        className="w-full text-left flex flex-wrap items-center justify-between gap-3 hover:bg-[#F5F5F7]/70 rounded-xl px-3 py-2 transition-colors cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span className="font-mono-tech text-[11px] text-[#6E6E73]">
                            {formatRelativeTime(s.started_at)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              s.entry_page === 'portfolio'
                                ? 'bg-orange-50 text-orange-700'
                                : 'bg-indigo-50 text-indigo-700'
                            }`}
                          >
                            {s.visited_business && s.visited_portfolio
                              ? 'Business + Portfolio'
                              : `/${s.entry_page}`}
                          </span>
                          <span className="text-xs font-medium text-[#1D1D1F]">
                            {s.referrer_source}
                            {s.utm_source ? ` · ${s.utm_source}` : ''}
                          </span>
                          <span className="text-[11px] text-[#6E6E73] capitalize">
                            {s.device_type}
                          </span>
                          {s.is_returning && (
                            <span className="px-2 py-0.5 rounded-full bg-black/[0.06] text-[10px] font-medium text-[#424245]">
                              Returning
                            </span>
                          )}
                          {isConverted && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                              High Intent
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 font-mono-tech text-xs text-[#424245] shrink-0">
                          <span>{formatDuration(s.total_engaged_ms)}</span>
                          {topSec && (
                            <span className="hidden sm:inline text-[11px] text-[#6E6E73]">
                              Top: {SECTION_LABELS[topSec[0]] || topSec[0]}
                            </span>
                          )}
                          <ChevronDownIcon
                            className={`w-4 h-4 text-[#86868B] transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="mt-2 mx-3 rounded-2xl bg-[#F5F5F7] p-4 space-y-3 text-xs">
                          <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-[#515154]">
                            <span>
                              Business: <strong>{formatDuration(s.business_ms)}</strong> ({s.business_scroll_pct}% scroll)
                            </span>
                            <span>
                              Portfolio: <strong>{formatDuration(s.portfolio_ms)}</strong> ({s.portfolio_scroll_pct}% scroll)
                            </span>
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
                                    {SECTION_LABELS[sec] || sec}: {formatDuration(ms)}
                                  </span>
                                ))}
                            </div>
                          )}

                          {sEvents.length > 0 && (
                            <div className="pt-2 border-t border-black/[0.07] space-y-1.5">
                              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#6E6E73]">
                                Action Timeline ({sEvents.length})
                              </p>
                              <ul className="space-y-1">
                                {sEvents.map((ev) => (
                                  <li
                                    key={ev.id}
                                    className="flex items-center justify-between gap-2 text-[11.5px] text-[#333336]"
                                  >
                                    <span>
                                      <span className="font-semibold">
                                        {EVENT_FRIENDLY_LABELS[ev.event_type] || ev.event_type}
                                      </span>
                                      {ev.target_label ? ` — ${ev.target_label}` : ''}
                                      {ev.duration_ms
                                        ? ` (${formatDuration(ev.duration_ms)})`
                                        : ''}
                                    </span>
                                    <span className="font-mono-tech text-[10px] text-[#86868B] shrink-0">
                                      {new Date(ev.created_at).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        second: '2-digit',
                                      })}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ==================================================================
            TAB 4: ADMIN ACCESS MANAGEMENT, SELF-IGNORE & UTM LINK BUILDER
        ================================================================== */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Admin Allowlist */}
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

              {/* Device Ignore Toggle + Cleanup */}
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
