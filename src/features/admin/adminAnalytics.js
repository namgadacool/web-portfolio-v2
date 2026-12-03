import {
  BUSINESS_SECTION_ORDER,
  PORTFOLIO_PROJECT_CATALOG,
  PORTFOLIO_SECTION_ORDER,
  SECTION_LABELS,
} from '../../data/portfolioCatalog';

export const EVENT_FRIENDLY_LABELS = {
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

export const RANGE_OPTIONS = [
  { id: '24h', label: '24h', ms: 24 * 3600 * 1000 },
  { id: '7d', label: '7d', ms: 7 * 24 * 3600 * 1000 },
  { id: '30d', label: '30d', ms: 30 * 24 * 3600 * 1000 },
  { id: 'all', label: 'All', ms: null },
  { id: 'custom', label: 'Custom', ms: null },
];

export const resolveDateWindow = (range, customStart, customEnd, nowMs = Date.now()) => {
  if (range === 'custom') {
    return {
      fromIso: customStart ? new Date(`${customStart}T00:00:00`).toISOString() : null,
      toIso: customEnd ? new Date(`${customEnd}T23:59:59.999`).toISOString() : null,
    };
  }
  const opt = RANGE_OPTIONS.find((r) => r.id === range);
  if (!opt?.ms) return { fromIso: null, toIso: null };
  return { fromIso: new Date(nowMs - opt.ms).toISOString(), toIso: null };
};

const countryCodeToFlag = (code) => {
  if (!code || code.length !== 2) return '🌐';
  const cc = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return '🌐';
  return String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1));
};

export const formatLocation = (session) => {
  const flag = countryCodeToFlag(session.country_code);
  const country = session.country_name || session.country_code || null;
  if (session.city && country) {
    return {
      flag,
      label: `${session.city}, ${session.country_code || country}`,
      full: `${session.city}, ${country}`,
    };
  }
  if (country) {
    return { flag, label: country, full: country };
  }
  if (session.timezone) {
    const cityGuess = session.timezone.split('/').pop()?.replace(/_/g, ' ');
    return { flag: '🌐', label: `${cityGuess} (TZ)`, full: session.timezone };
  }
  return { flag: '🌐', label: 'Unknown', full: 'Unknown' };
};

export const formatDateInput = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const formatClockTime = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
};

export const formatDayLabel = (iso) => {
  if (!iso) return '—';
  const date = new Date(iso);
  const todayStr = formatDateInput(new Date());
  const yestStr = formatDateInput(new Date(Date.now() - 86400000));
  const targetStr = formatDateInput(date);
  if (targetStr === todayStr) return 'Today';
  if (targetStr === yestStr) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
};

export const formatDuration = (ms) => {
  const sec = Math.max(0, Math.round((ms || 0) / 1000));
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m < 60) return s > 0 ? `${m}m ${s}s` : `${m}m`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return `${h}h ${rm}m`;
};

export const formatRelativeTime = (iso) => {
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

/**
 * Ranks a session's active section dwell map descending by milliseconds spent.
 */
export const getRankedSectionDwell = (dwellMap = {}, labels = SECTION_LABELS) => {
  const entries = Object.entries(dwellMap || {})
    .filter(([, ms]) => Number(ms) > 0)
    .map(([id, ms]) => ({
      id,
      label: labels[id] || id,
      ms: Number(ms),
    }))
    .sort((a, b) => b.ms - a.ms);
  const total = entries.reduce((sum, e) => sum + e.ms, 0) || 1;
  return entries.map((e) => ({
    ...e,
    pct: Math.round((e.ms / total) * 100),
  }));
};

/**
 * Union-Find deduplication combining tab visitor_id + server visitor_hash.
 */
export const deduplicateVisitors = (sessionsList) => {
  const parent = new Map();
  const find = (x) => {
    if (!parent.has(x)) parent.set(x, x);
    let root = x;
    while (parent.get(root) !== root) root = parent.get(root);
    let curr = x;
    while (curr !== root) {
      const next = parent.get(curr);
      parent.set(curr, root);
      curr = next;
    }
    return root;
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

/**
 * Distinguishes network / paused-database failures from explicit RLS/authorization rejections.
 */
export const isPausedDatabaseError = (error) => {
  if (!error) return false;
  const code = String(error.code || '').toUpperCase();
  const status = Number(error.status || 0);
  const message = String(error.message || error.details || error || '').toLowerCase();

  if (
    code === '42501' ||
    message.includes('permission denied') ||
    message.includes('row-level security')
  ) {
    return false;
  }

  if (status === 502 || status === 503 || status === 504 || status === 0) {
    if (status === 0 && !message) return false;
    if (status >= 502) return true;
  }

  return /failed to fetch|networkerror|network request failed|load failed|fetch failed|paused|unavailable|econnrefused|etimedout|timeout|503|504/i.test(
    message
  );
};

export const resolveSupabaseDashboardUrl = (supabaseUrl = '') => {
  try {
    const host = new URL(String(supabaseUrl || '').trim()).hostname;
    const match = host.match(/^([a-z0-9-]+)\.supabase\.co$/i);
    if (match?.[1]) {
      return `https://supabase.com/dashboard/project/${match[1]}`;
    }
  } catch {
    // Fall through to dashboard root
  }
  return 'https://supabase.com/dashboard/projects';
};

export const computeAdminStats = (sessions = [], events = []) => {
  const nowMs = Date.now();
  const totalSessions = sessions.length;
  const { uniqueCount, sessionToVisitorNum, sessionToRoot } = deduplicateVisitors(sessions);

  const latestActivityIso = sessions[0]?.last_seen_at || sessions[0]?.started_at || null;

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

  const enrichedSessions = sessions.map((s) => {
    const vNum = sessionToVisitorNum.get(s.session_id) || 1;
    const vRoot = sessionToRoot.get(s.session_id) || s.visitor_id;
    const startMs = new Date(s.started_at).getTime();
    const lastSeenMs = s.last_seen_at ? new Date(s.last_seen_at).getTime() : startMs;
    const endedMs = s.ended_at ? new Date(s.ended_at).getTime() : null;

    const isOnline = !endedMs && nowMs - lastSeenMs <= 60_000;
    if (isOnline) activeNowCount += 1;

    const effectiveLeaveIso = isOnline
      ? null
      : s.ended_at || s.last_seen_at || s.started_at;
    const isEstimatedLeave = !isOnline && !s.ended_at;
    const effectiveLeaveMs = effectiveLeaveIso ? new Date(effectiveLeaveIso).getTime() : nowMs;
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
      rankedSections: getRankedSectionDwell(s.section_dwell),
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
      ? `${s.referrer_source || 'Direct'} (${s.utm_source})`
      : s.referrer_source || 'Direct';
    referrerMap[ref] = (referrerMap[ref] || 0) + 1;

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
      (!prof.lastLeaveIso || new Date(s.effectiveLeaveIso) > new Date(prof.lastLeaveIso))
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

  const returningVisitorsCount = [...visitorProfilesMap.values()].filter(
    (p) => p.sessions.length > 1 || p.sessions.some((s) => s.is_returning)
  ).length;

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
        : Object.keys(projectMap).find((k) => projectMap[k].label === label) || id || label;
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
        if (!videoStats[label]) videoStats[label] = { label, plays: 0, totalMs: 0, closes: 0 };
        videoStats[label].plays += 1;
        break;
      case 'video_close':
        if (!videoStats[label]) videoStats[label] = { label, plays: 0, totalMs: 0, closes: 0 };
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

  // Sort each session's event timeline chronologically ascending for inspection
  Object.values(eventsBySession).forEach((list) => {
    list.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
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
    .map((v) => ({ ...v, avgMs: v.closes > 0 ? Math.round(v.totalMs / v.closes) : 0 }))
    .sort((a, b) => b.plays - a.plays);

  const otherProjectRank = Object.values(otherProjectStats)
    .map((o) => ({ ...o, avgMs: o.closes > 0 ? Math.round(o.totalMs / o.closes) : 0 }))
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

  return {
    enrichedSessions,
    visitorProfiles,
    totalSessions,
    uniqueVisitors: uniqueCount,
    returningVisitorsCount,
    activeNowCount,
    bounceRatePct: totalSessions > 0 ? Math.round((bounceVisits / totalSessions) * 100) : 0,
    latestActivityIso,
    avgEngagedMs: totalSessions > 0 ? Math.round(totalEngagedMs / totalSessions) : 0,
    bizVisits,
    portVisits,
    bothVisits,
    entryBiz,
    entryPort,
    bizTotalMs,
    portTotalMs,
    avgBizMs: bizVisits > 0 ? Math.round(bizTotalMs / bizVisits) : 0,
    avgPortMs: portVisits > 0 ? Math.round(portTotalMs / portVisits) : 0,
    avgBizScroll: bizVisits > 0 ? Math.round(bizScrollSum / bizVisits) : 0,
    avgPortScroll: portVisits > 0 ? Math.round(portScrollSum / portVisits) : 0,
    switchBizToPort,
    switchPortToBiz,
    businessSections: buildSectionRanking(BUSINESS_SECTION_ORDER),
    portfolioSections: buildSectionRanking(PORTFOLIO_SECTION_ORDER),
    topLocations,
    topReferrers,
    deviceMap,
    dailySeries,
    eventsBySession,
    expRank,
    projectRank,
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
};

export const filterAdminSessions = (enrichedSessions = [], sessionFilter = 'all', convertedSet = new Set()) =>
  enrichedSessions.filter((s) => {
    if (sessionFilter === 'online') return s.isOnline;
    if (sessionFilter === 'high_intent') return convertedSet.has(s.session_id);
    if (sessionFilter === 'business') return s.visited_business && !s.visited_portfolio;
    if (sessionFilter === 'portfolio') return s.visited_portfolio && !s.visited_business;
    if (sessionFilter === 'both') return s.visited_business && s.visited_portfolio;
    return true;
  });

export const buildSessionsCsv = (sessions = [], convertedSet = new Set()) => {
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
  const rows = sessions.map((s) => [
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
    s.visited_business && s.visited_portfolio ? 'Business + Creative' : `/${s.entry_page}`,
    s.utm_source ? `${s.referrer_source} (${s.utm_source})` : s.referrer_source,
    s.device_type,
    [s.browser, s.os].filter(Boolean).join(' / '),
    convertedSet.has(s.session_id) ? 'Yes' : 'No',
  ]);
  return [headers, ...rows].map((r) => r.map(escCsv).join(',')).join('\n');
};
