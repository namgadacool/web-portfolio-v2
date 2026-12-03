import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import {
  isAdminPath,
  getModeFromPath,
  parseDeepLinkState,
  getInstantPreviewFlags,
  getDeepLinkQueryParams,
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
    const biz = parseDeepLinkState('/business', '?exp=viettel-group&resume=1');
    expect(biz).toEqual({
      mode: 'business',
      expId: 'viettel-group',
      projectId: null,
      otherId: null,
      videoId: null,
      resumeOpen: true,
      adminTab: 'command',
    });
    expect(getInstantPreviewFlags(biz).instantBizModal).toBe(true);
    expect(getDeepLinkQueryParams(biz)).toEqual({ exp: 'viettel-group', resume: '1' });
    expect(getDeepLinkQueryParams(biz, '?exp=viettel-group&utm_source=cv_pdf&utm_campaign=2027')).toEqual({
      exp: 'viettel-group',
      resume: '1',
      utm_source: 'cv_pdf',
      utm_campaign: '2027',
    });

    const creative = parseDeepLinkState(
      '/portfolio',
      '?project=viettel-ai-race-2026&video=vfc-2024-changemakers-recap'
    );
    expect(creative).toEqual({
      mode: 'creative',
      expId: null,
      projectId: 'viettel-ai-race-2026',
      otherId: null,
      videoId: 'vfc-2024-changemakers-recap',
      resumeOpen: false,
      adminTab: 'command',
    });
    expect(getInstantPreviewFlags(creative).instantVideo).toBe(true);
    expect(getDeepLinkQueryParams(creative)).toEqual({
      project: 'viettel-ai-race-2026',
      video: 'vfc-2024-changemakers-recap',
    });

    expect(parseDeepLinkState('/admin', '?tab=traffic')).toEqual({
      mode: 'admin',
      expId: null,
      projectId: null,
      otherId: null,
      videoId: null,
      resumeOpen: false,
      adminTab: 'traffic',
    });

    // Legacy ?tab= aliases normalize cleanly without breaking old links
    expect(parseDeepLinkState('/admin', '?tab=overview').adminTab).toBe('command');
    expect(parseDeepLinkState('/admin', '?tab=sessions').adminTab).toBe('command');
    expect(parseDeepLinkState('/admin', '?tab=funnel').adminTab).toBe('traffic');
    expect(parseDeepLinkState('/admin', '?tab=content').adminTab).toBe('traffic');

    // Rejects unknown / tampered query IDs safely
    expect(
      parseDeepLinkState('/portfolio', '?exp=fake&project=fake&other=fake&video=fake&tab=unknown')
    ).toEqual({
      mode: 'creative',
      expId: null,
      projectId: null,
      otherId: null,
      videoId: null,
      resumeOpen: false,
      adminTab: 'command',
    });
  });

  it('preserves modified clicks and non-primary mouse buttons for native Safari Haptic Touch & new-tab actions', () => {
    const onOpenModal = vi.fn();
    render(
      <a
        href="/business?exp=viettel-group"
        onClick={(e) => {
          if (!shouldInterceptLinkClick(e)) return;
          e.preventDefault();
          onOpenModal(parseDeepLinkState('/business', '?exp=viettel-group').expId);
        }}
      >
        Viettel Group
      </a>
    );

    const link = screen.getByRole('link', { name: 'Viettel Group' });

    fireEvent.click(link, { button: 0, metaKey: true });
    fireEvent.click(link, { button: 0, ctrlKey: true });
    fireEvent.click(link, { button: 1 });
    expect(onOpenModal).not.toHaveBeenCalled();

    fireEvent.click(link, { button: 0 });
    expect(onOpenModal).toHaveBeenCalledWith('viettel-group');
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

    syncAdminTabUrl('command', 'push');
    expect(window.location.pathname).toBe('/admin');
    expect(window.location.search).toBe('');
    expect(parseDeepLinkState('/admin', '?tab=settings').adminTab).toBe('settings');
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
