import {
  ADMIN_TABS,
  CREATIVE_PROJECT_IDS_LIST,
  CREATIVE_VIDEO_IDS_LIST,
  EXPERIENCES,
  LEGACY_ADMIN_TAB_ALIASES,
  OTHER_CREATIVE_IDS_LIST,
} from '../data/coreCatalog';

const EXPERIENCE_IDS = new Set(EXPERIENCES.map((item) => item.id));
const CREATIVE_PROJECT_IDS = new Set(CREATIVE_PROJECT_IDS_LIST);
const OTHER_CREATIVE_IDS = new Set(OTHER_CREATIVE_IDS_LIST);
const CREATIVE_VIDEO_IDS = new Set(CREATIVE_VIDEO_IDS_LIST);
const ADMIN_TAB_IDS = new Set(ADMIN_TABS);

export const isAdminPath = (pathname = '', hash = '') => {
  const cleanPath = String(pathname || '').toLowerCase().replace(/\/+$/, '');
  const cleanHash = String(hash || '').toLowerCase().replace(/\/+$/, '');
  return (
    cleanPath === '/admin' ||
    cleanPath.startsWith('/admin/') ||
    cleanHash === '#/admin' ||
    cleanHash === '#admin'
  );
};

export const getModeFromPath = (pathname = '', hash = '', search = '') => {
  const cleanPath = String(pathname || '').toLowerCase().replace(/\/+$/, '');
  const cleanHash = String(hash || '').toLowerCase();
  const cleanSearch = String(search || '').toLowerCase();
  if (
    cleanPath === '/portfolio' ||
    cleanPath.startsWith('/portfolio/') ||
    cleanPath === '/design' ||
    cleanPath.startsWith('/design/') ||
    cleanHash === '#portfolio' ||
    cleanHash === '#/portfolio' ||
    cleanSearch.includes('mode=portfolio') ||
    cleanSearch.includes('view=portfolio') ||
    cleanSearch.includes('project=') ||
    cleanSearch.includes('other=') ||
    cleanSearch.includes('video=')
  ) {
    return 'creative';
  }
  return 'business';
};

export const normalizeAdminTab = (rawTab) => {
  if (!rawTab) return 'command';
  if (ADMIN_TAB_IDS.has(rawTab)) return rawTab;
  return LEGACY_ADMIN_TAB_ALIASES[rawTab] || 'command';
};

export const parseDeepLinkState = (pathname = '', search = '', hash = '') => {
  const mode = isAdminPath(pathname, hash)
    ? 'admin'
    : getModeFromPath(pathname, hash, search);
  const params = new URLSearchParams(search || '');
  const rawExp = params.get('exp');
  const rawProject = params.get('project');
  const rawOther = params.get('other');
  const rawVideo = params.get('video');
  const rawTab = params.get('tab');
  const resumeOpen = params.get('resume') === '1' || params.get('resume') === 'true';

  const expId = rawExp && EXPERIENCE_IDS.has(rawExp) ? rawExp : null;
  const projectId = rawProject && CREATIVE_PROJECT_IDS.has(rawProject) ? rawProject : null;
  const otherId = rawOther && OTHER_CREATIVE_IDS.has(rawOther) ? rawOther : null;
  const videoId = rawVideo && CREATIVE_VIDEO_IDS.has(rawVideo) ? rawVideo : null;
  const adminTab = normalizeAdminTab(rawTab);

  return { mode, expId, projectId, otherId, videoId, resumeOpen, adminTab };
};

export const getInstantPreviewFlags = (deepLink) => ({
  instantBizModal: Boolean(deepLink?.expId || deepLink?.resumeOpen),
  instantProject: Boolean(deepLink?.projectId),
  instantOther: Boolean(deepLink?.otherId),
  instantVideo: Boolean(deepLink?.videoId),
});

const UTM_QUERY_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

export const getDeepLinkQueryParams = (deepLink, search = '') => {
  const params = {};
  if (deepLink?.expId) params.exp = deepLink.expId;
  if (deepLink?.resumeOpen) params.resume = '1';
  if (deepLink?.projectId) params.project = deepLink.projectId;
  if (deepLink?.otherId) params.other = deepLink.otherId;
  if (deepLink?.videoId) params.video = deepLink.videoId;
  if (search) {
    const sp = new URLSearchParams(search);
    UTM_QUERY_KEYS.forEach((key) => {
      const val = sp.get(key);
      if (val) params[key] = val;
    });
  }
  return Object.keys(params).length ? params : null;
};

export const shouldInterceptLinkClick = (e) => {
  if (!e) return true;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  if (typeof e.button === 'number' && e.button !== 0) return false;
  return true;
};

export const buildTargetUrl = (mode, queryParams = null) => {
  const basePath = mode === 'creative' ? '/portfolio' : '/business';
  if (!queryParams || typeof queryParams !== 'object') {
    return basePath;
  }
  const sp = new URLSearchParams();
  Object.entries(queryParams).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== '') {
      sp.set(k, String(v));
    }
  });
  const searchStr = sp.toString();
  return searchStr ? `${basePath}?${searchStr}` : basePath;
};

const applyHistoryUrl = (targetUrl, state, method = 'push') => {
  if (typeof window === 'undefined') return;
  try {
    const currentUrl = `${window.location.pathname.replace(/\/+$/, '') || '/'}${
      window.location.search || ''
    }`;
    if (currentUrl === targetUrl) return;
    if (method === 'replace') {
      window.history.replaceState(state, '', targetUrl);
    } else {
      window.history.pushState(state, '', targetUrl);
    }
  } catch {
    try {
      window.location.hash = targetUrl;
    } catch {
      // Ignore restricted frame errors
    }
  }
};

export const syncBrowserUrl = (mode, method = 'push', queryParams = null) => {
  const targetUrl = buildTargetUrl(mode, queryParams);
  applyHistoryUrl(targetUrl, { mode }, method);
};

export const syncAdminTabUrl = (tab, method = 'push') => {
  const normalizedTab = normalizeAdminTab(tab);
  const targetUrl = normalizedTab === 'command' ? '/admin' : `/admin?tab=${normalizedTab}`;
  applyHistoryUrl(targetUrl, { adminTab: normalizedTab }, method);
};

export const subscribeHistoryNavigation = (onNavigate) => {
  if (typeof window === 'undefined' || typeof onNavigate !== 'function') {
    return () => {};
  }
  window.addEventListener('popstate', onNavigate);
  window.addEventListener('hashchange', onNavigate);
  return () => {
    window.removeEventListener('popstate', onNavigate);
    window.removeEventListener('hashchange', onNavigate);
  };
};
