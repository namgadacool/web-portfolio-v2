import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PortfolioAnalyticsTracker } from './analytics';
import {
  BOOT_DEFER_MS,
  createLazyBrowserTracker,
  createTelemetryAdapter,
} from './telemetryAdapter';

describe('telemetryAdapter seam', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.history.replaceState(null, '', '/business');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('defers session boot by BOOT_DEFER_MS = 1200ms and records nothing if aborted early (Safari Haptic Touch)', async () => {
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ isBot: false, visitorHash: 'hash_123' }),
    });

    const tracker = new PortfolioAnalyticsTracker({
      isConfigured: () => true,
      fetchFn: fetchSpy,
    });
    const telemetry = createTelemetryAdapter(tracker);

    expect(BOOT_DEFER_MS).toBe(1200);

    telemetry.startDeferred('business');
    await vi.advanceTimersByTimeAsync(1199);
    expect(fetchSpy).not.toHaveBeenCalled();

    // Instant unmount before 1200ms elapses prevents phantom preview session creation
    telemetry.stop();
    await vi.advanceTimersByTimeAsync(500);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('boots session telemetry once 1200ms elapses, exposes section-dwell IDs, and translates creative mode + item timers', async () => {
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ isBot: false, visitorHash: 'hash_abc' }),
    });

    const tracker = new PortfolioAnalyticsTracker({
      isConfigured: () => true,
      fetchFn: fetchSpy,
    });
    const telemetry = createTelemetryAdapter(tracker);

    expect(telemetry.getSectionOrder('business')).toEqual(['biz-hero', 'work', 'education', 'contact']);
    expect(telemetry.getSectionOrder('creative')).toEqual([
      'creative-hero',
      'creative-works',
      'creative-videos',
      'creative-other',
      'creative-craft',
      'creative-contact',
    ]);

    telemetry.startDeferred('creative');
    await vi.advanceTimersByTimeAsync(1200);

    const calledUrls = fetchSpy.mock.calls.map(([url]) => url);
    expect(calledUrls.some((url) => String(url).includes('/api/visit-context'))).toBe(true);
    expect(calledUrls.some((url) => String(url).includes('/rpc/track_session_ping'))).toBe(true);

    expect(telemetry.observeSections('creative')).toContain('creative-works');

    telemetry.openItem('project', {
      targetId: 'viettel-ai-race-2026',
      targetLabel: 'Viettel AI Race 2026',
      openEvent: 'project_open',
      closeEvent: 'project_close',
    });

    await vi.advanceTimersByTimeAsync(2000);
    telemetry.closeItem('project', false);

    const rpcPayloads = fetchSpy.mock.calls
      .filter(([url]) => String(url).includes('/rpc/track_visit_event'))
      .map(([, init]) => JSON.parse(init.body));

    expect(rpcPayloads.some((p) => p.p_event_type === 'project_open' && p.p_page === 'portfolio')).toBe(
      true
    );
    expect(
      rpcPayloads.some(
        (p) =>
          p.p_event_type === 'project_close' &&
          p.p_target_id === 'viettel-ai-race-2026' &&
          p.p_duration_ms >= 2000
      )
    ).toBe(true);

    telemetry.stop();
  });

  it('queues lazy open/close in FIFO order mid-load, cancels stale calls across stop() generation, and recovers on failed dynamic import', async () => {
    const startItemTimer = vi.fn();
    const endItemTimer = vi.fn();
    const scheduleStart = vi.fn();
    const stopSpy = vi.fn();

    let resolveMod;
    const loader = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveMod = resolve;
        })
    );

    const lazyTracker = createLazyBrowserTracker(loader);
    const lazyAdapter = createTelemetryAdapter(lazyTracker);

    // Open + close before chunk resolves: both execute in order once module arrives
    lazyAdapter.openItem('experience', { targetId: 'viettel-group' });
    lazyAdapter.closeItem('experience', true);

    resolveMod({
      portfolioTracker: {
        startItemTimer,
        endItemTimer,
        scheduleStart,
        stop: stopSpy,
      },
    });
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();

    expect(startItemTimer).toHaveBeenCalledWith('experience', { targetId: 'viettel-group' });
    expect(endItemTimer).toHaveBeenCalledWith('experience', true);

    // Stop invalidates prior pending calls even if stop() happens before chunk resolves
    let resolveDelayed;
    const raceTracker = createLazyBrowserTracker(
      () =>
        new Promise((resolve) => {
          resolveDelayed = resolve;
        })
    );
    raceTracker.scheduleStart('business');
    raceTracker.stop();
    raceTracker.setPage('portfolio');

    const raceMod = {
      scheduleStart: vi.fn(),
      setPage: vi.fn(),
      stop: vi.fn(),
    };
    resolveDelayed({ portfolioTracker: raceMod });
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();

    expect(raceMod.scheduleStart).not.toHaveBeenCalled();
    expect(raceMod.setPage).toHaveBeenCalledWith('portfolio');

    // Failed chunk load recovers gracefully without caching broken promise
    const flakyLoader = vi
      .fn()
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce({ portfolioTracker: raceMod });
    const flakyTracker = createLazyBrowserTracker(flakyLoader);
    await flakyTracker.scheduleStart('business');
    await flakyTracker.setPage('business');
    expect(raceMod.setPage).toHaveBeenCalledWith('business');
  });
});
