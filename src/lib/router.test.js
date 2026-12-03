import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  isAdminPath,
  getModeFromPath,
  parseDeepLinkState,
  shouldInterceptLinkClick,
  buildTargetUrl,
  syncBrowserUrl,
  syncAdminTabUrl,
  subscribeHistoryNavigation,
} from './router';

describe('router seam', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('normalizes root, business, portfolio, design, and admin paths', () => {
    expect(isAdminPath('/admin')).toBe(true);
    expect(isAdminPath('/admin/settings/')).toBe(true);
    expect(isAdminPath('/', '#/admin')).toBe(true);
    expect(isAdminPath('/business')).toBe(false);

    expect(getModeFromPath('/')).toBe('business');
    expect(getModeFromPath('/business')).toBe('business');
    expect(getModeFromPath('/portfolio')).toBe('creative');
    expect(getModeFromPath('/design/something')).toBe('creative');
    expect(getModeFromPath('/', '', '?project=viettel-ai-race-2026')).toBe('creative');
    expect(getModeFromPath('/', '', '?other=ves-scholarship')).toBe('creative');
    expect(getModeFromPath('/', '', '?video=vfc-2024-changemakers-recap')).toBe('creative');
  });

  it('parses and validates deep-link params (?exp=, ?resume=1, ?project=, ?other=, ?video=, ?tab=)', () => {
    expect(parseDeepLinkState('/business', '?exp=viettel-group&resume=1')).toEqual({
      mode: 'business',
      expId: 'viettel-group',
      projectId: null,
      otherId: null,
      videoId: null,
      resumeOpen: true,
      adminTab: 'overview',
    });

    expect(parseDeepLinkState('/portfolio', '?project=viettel-ai-race-2026&video=vfc-2024-changemakers-recap')).toEqual({
      mode: 'creative',
      expId: null,
      projectId: 'viettel-ai-race-2026',
      otherId: null,
      videoId: 'vfc-2024-changemakers-recap',
      resumeOpen: false,
      adminTab: 'overview',
    });

    expect(parseDeepLinkState('/admin', '?tab=funnel')).toEqual({
      mode: 'business',
      expId: null,
      projectId: null,
      otherId: null,
      videoId: null,
      resumeOpen: false,
      adminTab: 'funnel',
    });

    // Rejects unknown / tampered query IDs safely
    expect(parseDeepLinkState('/portfolio', '?exp=fake&project=fake&other=fake&video=fake&tab=unknown')).toEqual({
      mode: 'creative',
      expId: null,
      projectId: null,
      otherId: null,
      videoId: null,
      resumeOpen: false,
      adminTab: 'overview',
    });
  });

  it('preserves modified clicks and non-primary mouse buttons for native Safari Haptic Touch & new-tab actions', () => {
    expect(shouldInterceptLinkClick({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false })).toBe(true);
    expect(shouldInterceptLinkClick({ button: 0, metaKey: true })).toBe(false);
    expect(shouldInterceptLinkClick({ button: 0, ctrlKey: true })).toBe(false);
    expect(shouldInterceptLinkClick({ button: 1 })).toBe(false);
  });

  it('synchronizes browser URL cleanly with push/replace and /admin?tab= sync', () => {
    expect(buildTargetUrl('business', { exp: 'viettel-group' })).toBe('/business?exp=viettel-group');
    expect(buildTargetUrl('creative', { video: 'vfc-2024-changemakers-recap', empty: '' })).toBe(
      '/portfolio?video=vfc-2024-changemakers-recap'
    );

    syncBrowserUrl('business', 'replace');
    expect(window.location.pathname).toBe('/business');

    syncBrowserUrl('creative', 'push', { project: 'bullseye-in-s19ht' });
    expect(window.location.pathname).toBe('/portfolio');
    expect(window.location.search).toBe('?project=bullseye-in-s19ht');

    syncAdminTabUrl('health', 'replace');
    expect(window.location.pathname).toBe('/admin');
    expect(window.location.search).toBe('?tab=health');
  });

  it('subscribes and cleans up popstate/hashchange navigation listeners', () => {
    const onNavigate = vi.fn();
    const unsubscribe = subscribeHistoryNavigation(onNavigate);

    window.dispatchEvent(new PopStateEvent('popstate'));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(onNavigate).toHaveBeenCalledTimes(2);

    unsubscribe();
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(onNavigate).toHaveBeenCalledTimes(2);
  });
});
