import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import { isAnalyticsIgnored } from '../../lib/analytics';

const mockState = vi.hoisted(() => ({
  session: null,
  allowlistResult: { data: [], error: null },
  sessionsResult: { data: [], error: null },
  eventsResult: { data: [], error: null },
  healthDbResult: { error: null },
  pingDbResult: { error: null },
  insertAdminResult: { error: null },
  deleteAdminResult: { error: null },
  signOutMock: vi.fn(async () => ({ error: null })),
  signInWithOAuthMock: vi.fn(async () => ({ error: null })),
  pingSpy: vi.fn(),
  authListener: null,
}));

vi.mock('../../lib/supabase', () => {
  const buildChain = (table, options = {}) => {
    const chain = {
      isSelect: false,
      isHead: false,
      isInsert: false,
      isDelete: false,
      eqCol: null,
      eqVal: null,
      select: (_cols, selOpts = {}) => {
        chain.isSelect = true;
        chain.isHead = Boolean(selOpts?.head);
        return chain;
      },
      order: () => chain,
      limit: () => chain,
      gte: () => chain,
      lte: () => chain,
      neq: () => chain,
      eq: (col, val) => {
        chain.eqCol = col;
        chain.eqVal = val;
        return chain;
      },
      insert: () => {
        chain.isInsert = true;
        return Promise.resolve(mockState.insertAdminResult);
      },
      delete: () => {
        chain.isDelete = true;
        return chain;
      },
      then: (resolve, reject) => {
        if (table === 'admin_allowlist') {
          if (chain.isDelete) return Promise.resolve(mockState.deleteAdminResult).then(resolve, reject);
          if (chain.isHead) return Promise.resolve(mockState.healthDbResult).then(resolve, reject);
          return Promise.resolve(mockState.allowlistResult).then(resolve, reject);
        }
        if (table === 'analytics_sessions') {
          if (chain.isHead) {
            mockState.pingSpy();
            return Promise.resolve(mockState.pingDbResult).then(resolve, reject);
          }
          if (chain.isDelete) return Promise.resolve({ error: null }).then(resolve, reject);
          return Promise.resolve(mockState.sessionsResult).then(resolve, reject);
        }
        if (table === 'analytics_events') {
          return Promise.resolve(mockState.eventsResult).then(resolve, reject);
        }
        return Promise.resolve({ data: [], error: null }).then(resolve, reject);
      },
    };
    void options;
    return chain;
  };

  return {
    PRIMARY_ADMIN_EMAIL: 'namlehoang.work@gmail.com',
    SUPABASE_URL: 'https://demo-project.supabase.co',
    SUPABASE_ANON_KEY: 'anon-test-key',
    isSupabaseConfigured: true,
    supabase: {
      auth: {
        getSession: vi.fn(async () => ({ data: { session: mockState.session } })),
        onAuthStateChange: vi.fn((cb) => {
          mockState.authListener = cb;
          return { data: { subscription: { unsubscribe: vi.fn() } } };
        }),
        signInWithOAuth: (...args) => mockState.signInWithOAuthMock(...args),
        signOut: (...args) => mockState.signOutMock(...args),
      },
      from: vi.fn((table) => buildChain(table)),
      channel: vi.fn(() => {
        const ch = {
          on: () => ch,
          subscribe: (cb) => {
            cb?.('SUBSCRIBED');
            return ch;
          },
        };
        return ch;
      }),
      removeChannel: vi.fn(),
    },
  };
});

import AdminConsole from './AdminConsole';

const NOW = new Date();
const ISO_2M_AGO = new Date(NOW.getTime() - 2 * 60 * 1000).toISOString();
const ISO_30S_AGO = new Date(NOW.getTime() - 30 * 1000).toISOString();
const ISO_1H_AGO = new Date(NOW.getTime() - 60 * 60 * 1000).toISOString();

const SAMPLE_SESSIONS = [
  {
    session_id: 'sess-live-1',
    visitor_id: 'vis-1',
    visitor_hash: 'hash-1',
    started_at: ISO_2M_AGO,
    last_seen_at: ISO_30S_AGO,
    ended_at: null,
    is_returning: false,
    city: 'Hanoi',
    country_name: 'Vietnam',
    country_code: 'VN',
    device_type: 'desktop',
    browser: 'Safari',
    os: 'macOS',
    entry_page: 'business',
    visited_business: true,
    visited_portfolio: true,
    utm_source: 'cv_pdf',
    utm_campaign: '2027_applications',
    referrer_source: 'Direct',
    total_engaged_ms: 145_000,
    business_ms: 95_000,
    portfolio_ms: 50_000,
    business_scroll_pct: 80,
    portfolio_scroll_pct: 60,
    section_dwell: {
      work: 72_000,
      'biz-hero': 23_000,
      'creative-works': 50_000,
    },
  },
  {
    session_id: 'sess-past-2',
    visitor_id: 'vis-2',
    visitor_hash: 'hash-2',
    started_at: ISO_1H_AGO,
    last_seen_at: ISO_1H_AGO,
    ended_at: ISO_1H_AGO,
    is_returning: true,
    city: 'Singapore',
    country_name: 'Singapore',
    country_code: 'SG',
    device_type: 'mobile',
    browser: 'Chrome',
    os: 'iOS',
    entry_page: 'portfolio',
    visited_business: false,
    visited_portfolio: true,
    utm_source: 'linkedin',
    utm_campaign: '',
    referrer_source: 'LinkedIn',
    total_engaged_ms: 60_000,
    business_ms: 0,
    portfolio_ms: 60_000,
    business_scroll_pct: 0,
    portfolio_scroll_pct: 70,
    section_dwell: {
      'creative-works': 42_000,
      'creative-videos': 18_000,
    },
  },
];

const SAMPLE_EVENTS = [
  {
    id: 'ev-1',
    session_id: 'sess-live-1',
    visitor_id: 'vis-1',
    created_at: ISO_2M_AGO,
    page: 'business',
    event_type: 'experience_open',
    target_id: 'viettel-group',
    target_label: 'Viettel Group',
    duration_ms: 0,
  },
  {
    id: 'ev-2',
    session_id: 'sess-live-1',
    visitor_id: 'vis-1',
    created_at: ISO_30S_AGO,
    page: 'business',
    event_type: 'resume_download',
    target_id: 'Resume_HoangNamLe.pdf',
    target_label: 'Resume PDF',
    duration_ms: 0,
  },
];

describe('Admin Console public surface seam', () => {
  let blobUrls;

  beforeEach(() => {
    window.history.replaceState(null, '', '/admin');
    window.localStorage.clear();
    blobUrls = [];
    mockState.session = {
      access_token: 'supabase-jwt',
      provider_token: 'google-id-token',
      user: {
        email: 'namlehoang.work@gmail.com',
        app_metadata: { provider: 'google' },
      },
    };
    mockState.allowlistResult = {
      data: [
        { email: 'namlehoang.work@gmail.com', is_primary: true },
        { email: 'reviewer@example.com', is_primary: false },
      ],
      error: null,
    };
    mockState.sessionsResult = { data: SAMPLE_SESSIONS, error: null };
    mockState.eventsResult = { data: SAMPLE_EVENTS, error: null };
    mockState.healthDbResult = { error: null };
    mockState.pingDbResult = { error: null };
    mockState.insertAdminResult = { error: null };
    mockState.deleteAdminResult = { error: null };
    mockState.signOutMock.mockClear();
    mockState.pingSpy.mockClear();

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, init) => {
        if (String(url).includes('/api/visit-context')) {
          return new Response(JSON.stringify({ city: 'Hanoi', countryCode: 'VN' }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }
        if (String(url).includes('/Resume_HoangNamLe.pdf')) {
          return new Response('', {
            status: 200,
            headers: { 'content-type': 'application/pdf' },
          });
        }
        if (String(url).includes('/api/supabase-reactivate') && init?.method === 'POST') {
          return new Response(
            JSON.stringify({
              ok: true,
              configured: true,
              projectRef: 'demo-project',
              dashboardUrl: 'https://supabase.com/dashboard/project/demo-project',
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
          );
        }
        return new Response('ok', {
          status: 200,
          headers: { 'content-type': 'text/html' },
        });
      })
    );

    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      blobUrls.push(blob);
      return 'blob:mock-csv';
    });
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn(async () => {}) },
      configurable: true,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('distinguishes unauthorized Google accounts from paused Supabase DB on /admin auth gate, prevents SIGNED_OUT race, and restores DOM state on unmount', async () => {
    document.title = 'Original App Title';
    document.body.style.backgroundColor = 'rgb(247, 247, 245)';

    // 1. Signed-out state triggers Google OAuth login
    mockState.session = null;
    const signedOutRender = render(<AdminConsole />);
    const googleBtn = await screen.findByRole('button', { name: /Continue with Google/i });
    expect(document.title).toBe('Admin Console · Portfolio Analytics');
    fireEvent.click(googleBtn);
    expect(mockState.signInWithOAuthMock).toHaveBeenCalledTimes(1);
    signedOutRender.unmount();
    expect(document.title).toBe('Original App Title');
    expect(document.body.style.backgroundColor).toBe('rgb(247, 247, 245)');

    // 2. Unauthorized Google account still triggers sign-out + unauthorized error even when SIGNED_OUT fires
    mockState.session = {
      access_token: 'jwt',
      user: { email: 'intruder@example.com', app_metadata: { provider: 'google' } },
    };
    mockState.allowlistResult = {
      data: [{ email: 'namlehoang.work@gmail.com', is_primary: true }],
      error: null,
    };

    const { unmount } = render(<AdminConsole />);
    expect(
      await screen.findByText(/intruder@example\.com.*not authorized/i)
    ).toBeInTheDocument();
    expect(mockState.signOutMock).toHaveBeenCalledTimes(1);
    act(() => {
      mockState.authListener?.('SIGNED_OUT', null);
    });
    expect(
      screen.getByText(/intruder@example\.com.*not authorized/i)
    ).toBeInTheDocument();
    unmount();

    // 3. Paused/unreachable Supabase DB does NOT treat owner as unauthorized — renders Reactivate card, sends Bearer header & auto-polls
    mockState.signOutMock.mockClear();
    mockState.session = {
      access_token: 'supabase-jwt',
      provider_token: 'google-id-token',
      user: { email: 'namlehoang.work@gmail.com', app_metadata: { provider: 'google' } },
    };
    mockState.allowlistResult = {
      data: null,
      error: { message: 'Failed to fetch (Supabase project is paused)', status: 503 },
    };

    vi.useFakeTimers();
    await act(async () => {
      render(<AdminConsole />);
      await Promise.resolve();
    });

    expect(mockState.signOutMock).not.toHaveBeenCalled();
    expect(screen.getByText(/Supabase Database Paused/i)).toBeInTheDocument();
    const wakeBtn = screen.getByRole('button', { name: /Reactivate Supabase DB/i });
    expect(
      screen.getByRole('link', { name: /Open Supabase Dashboard/i })
    ).toHaveAttribute('href', 'https://supabase.com/dashboard/project/demo-project');

    await act(async () => {
      fireEvent.click(wakeBtn);
      await Promise.resolve();
    });

    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/supabase-reactivate',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer google-id-token',
        }),
      })
    );

    // Simulate DB coming back online during auto-poll
    mockState.allowlistResult = {
      data: [{ email: 'namlehoang.work@gmail.com', is_primary: true }],
      error: null,
    };
    await act(async () => {
      vi.advanceTimersByTime(4000);
      await Promise.resolve();
    });

    expect(screen.getByTestId('admin-surface')).toBeInTheDocument();
  });

  it('renders Dark Slate Operator shell across URL-synced views, filters visitors with Most stayed pills, and opens VisitorInspectorDrawer', async () => {
    render(<AdminConsole />);

    const surface = await screen.findByTestId('admin-surface');
    expect(surface).toHaveAttribute('data-surface', 'admin');
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow'
    );

    // 5 KPI cards in Command Center
    expect(screen.getByText('Online Now')).toBeInTheDocument();
    expect(screen.getByText('Unique Visitors')).toBeInTheDocument();
    expect(screen.getByText('Total Sessions')).toBeInTheDocument();
    expect(screen.getByText('Avg Stay')).toBeInTheDocument();
    expect(screen.getByText('CV / Contact')).toBeInTheDocument();

    // Visitor rows include "Most stayed" section-dwell pills (waits for fetchAnalytics)
    expect(
      await screen.findByText(/Most stayed: Work Experience/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Most stayed: Featured Works/i)).toBeInTheDocument();

    // Filter pills inside Visitor Journeys section update visible rows
    const journeysSection = screen.getByText(/Visitor Journeys/i).closest('section');
    fireEvent.click(within(journeysSection).getByRole('button', { name: 'Online' }));
    expect(screen.getByText(/Most stayed: Work Experience/i)).toBeInTheDocument();
    expect(screen.queryByText(/Most stayed: Featured Works/i)).not.toBeInTheDocument();

    fireEvent.click(within(journeysSection).getByRole('button', { name: 'High Intent' }));
    expect(screen.getByText(/Most stayed: Work Experience/i)).toBeInTheDocument();
    expect(screen.queryByText(/Most stayed: Featured Works/i)).not.toBeInTheDocument();

    fireEvent.click(within(journeysSection).getByRole('button', { name: 'Creative' }));
    expect(screen.getByText(/Most stayed: Featured Works/i)).toBeInTheDocument();
    expect(screen.queryByText(/Most stayed: Work Experience/i)).not.toBeInTheDocument();

    fireEvent.click(within(journeysSection).getByRole('button', { name: 'All' }));
    expect(screen.getByText(/Most stayed: Featured Works/i)).toBeInTheDocument();

    // Clicking a visitor row opens VisitorInspectorDrawer with ranked section dwell + timeline, dismissible via Escape
    fireEvent.click(screen.getByText(/Most stayed: Work Experience/i).closest('button'));
    const drawer = await screen.findByRole('dialog', { name: /Visitor #2 Inspector/i });
    expect(within(drawer).getByText(/Where They Stayed \(Active Section Dwell\)/i)).toBeInTheDocument();
    expect(within(drawer).getByText('Work Experience')).toBeInTheDocument();
    expect(within(drawer).getByText(/72s|1m 12s/i)).toBeInTheDocument();
    expect(within(drawer).getByText(/Journey Timeline/i)).toBeInTheDocument();
    expect(within(drawer).getByText('Viettel Group')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Custom date range validation surfaces explicit message when start > end
    fireEvent.click(screen.getByRole('button', { name: 'Custom' }));
    fireEvent.change(screen.getByLabelText('Custom start date'), {
      target: { value: '2026-12-10' },
    });
    fireEvent.change(screen.getByLabelText('Custom end date'), {
      target: { value: '2026-12-01' },
    });
    expect(screen.getByText(/Start date must be on or before end date/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '30d' }));

    // Switch to Traffic & Funnel (?tab=traffic) via accessible navigation landmark
    const desktopNav = screen.getByRole('navigation', { name: 'Admin views' });
    fireEvent.click(within(desktopNav).getByRole('button', { name: /Traffic & Funnel/i }));
    expect(window.location.search).toBe('?tab=traffic');
    expect(
      await screen.findByText(/Where Users Stay · Business Mode/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Where Users Stay · Creative Mode/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Conversion Funnel')).toBeInTheDocument();
    expect(screen.getByText('Downloaded CV / Copied Contact')).toBeInTheDocument();
    expect(screen.getByText(/Hanoi, VN/i)).toBeInTheDocument();
    expect(screen.getByText(/Singapore/i)).toBeInTheDocument();

    // Browser popstate back to /admin switches back to Command Center
    act(() => {
      window.history.replaceState(null, '', '/admin');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(await screen.findByText(/Visitor Journeys/i)).toBeInTheDocument();
  });

  it('supports Site Status manual DB ping, paused-DB recovery in Site Status, and Settings UTM builder, allowlist add/remove, self-ignore, clear all & CSV export', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    mockState.eventsResult = {
      data: [
        ...SAMPLE_EVENTS,
        {
          id: 'ev-err-1',
          session_id: 'sess-live-1',
          visitor_id: 'vis-1',
          created_at: ISO_30S_AGO,
          page: 'portfolio',
          event_type: 'client_error',
          target_id: 'window.onerror',
          target_label: 'TypeError: test telemetry capture',
          duration_ms: 0,
        },
      ],
      error: null,
    };

    window.history.replaceState(null, '', '/admin?tab=health');
    render(<AdminConsole />);

    expect(
      await screen.findByText(/Supabase 7-Day Keepalive & Recovery/i)
    ).toBeInTheDocument();
    expect(
      await screen.findByText('TypeError: test telemetry capture')
    ).toBeInTheDocument();
    expect(screen.getByText('Business Mode (/business)')).toBeInTheDocument();
    expect(screen.getByText('Creative Mode (/portfolio)')).toBeInTheDocument();

    // Manual Ping DB & Reset 7-Day Timer button works when healthy
    const pingBtn = screen.getByRole('button', { name: /Ping DB & Reset 7-Day Timer/i });
    await act(async () => {
      fireEvent.click(pingBtn);
      await Promise.resolve();
    });
    expect(mockState.pingSpy).toHaveBeenCalledTimes(1);

    // Runtime paused-DB probe inside Site Status surfaces Reactivate Supabase DB
    mockState.healthDbResult = { error: { message: 'Project paused', status: 503 } };
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Re-probe/i }));
      await Promise.resolve();
    });
    expect(
      await screen.findByText(/Supabase Database Paused — Reactivate Now/i)
    ).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Reactivate Supabase DB/i }));
      await Promise.resolve();
    });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/supabase-reactivate',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer google-id-token',
        }),
      })
    );
    mockState.healthDbResult = { error: null };

    // CSV export triggers Blob creation & download
    fireEvent.click(screen.getByRole('button', { name: /CSV/i }));
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);

    // Switch to Settings (?tab=settings)
    fireEvent.click(screen.getAllByRole('button', { name: /Settings/i })[0]);
    expect(window.location.search).toBe('?tab=settings');

    // UTM builder toggles page to /portfolio, updates source & copies cleanly
    fireEvent.click(screen.getByRole('button', { name: '/portfolio' }));
    const sourceInput = screen.getByLabelText(/Source/i);
    fireEvent.change(sourceInput, { target: { value: 'recruiter_email' } });
    expect(screen.getByText(/\/portfolio\?utm_source=recruiter_email/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Copy$/i }));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      expect.stringContaining('/portfolio?utm_source=recruiter_email')
    );

    // Admin allowlist add & remove
    fireEvent.change(screen.getByLabelText(/Add Google admin email/i), {
      target: { value: 'co-admin@example.com' },
    });
    await act(async () => {
      fireEvent.submit(screen.getByLabelText(/Add Google admin email/i).closest('form'));
      await Promise.resolve();
    });
    expect(screen.getByText(/Added co-admin@example\.com/i)).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Remove reviewer@example.com' }));
      await Promise.resolve();
    });
    expect(screen.getByText(/Removed reviewer@example\.com/i)).toBeInTheDocument();

    // Self-ignore toggle & Clear All reset
    const ignoreBtn = screen.getByRole('button', { name: /Ignored|Tracking ON/i });
    const initialIgnored = isAnalyticsIgnored();
    fireEvent.click(ignoreBtn);
    expect(isAnalyticsIgnored()).toBe(!initialIgnored);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Clear All' }));
      await Promise.resolve();
    });
    expect(screen.getByText(/Cleared all recorded analytics sessions/i)).toBeInTheDocument();
  });
});
