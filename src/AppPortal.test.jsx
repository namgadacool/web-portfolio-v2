import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import App from './App';
import { telemetryAdapter } from './lib/telemetryAdapter';

describe('App Portal & Legacy Cleanup seam (#18)', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    window.scrollTo = vi.fn();
    vi.spyOn(telemetryAdapter, 'switchMode').mockImplementation(() => {});
    vi.spyOn(telemetryAdapter, 'stop').mockImplementation(() => {});
    vi.spyOn(telemetryAdapter, 'trackAction').mockImplementation(() => {});
    vi.spyOn(telemetryAdapter, 'openItem').mockImplementation(() => {});
    vi.spyOn(telemetryAdapter, 'closeItem').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('normalizes root / (preserving UTM params) into Business Mode without injecting runtime AppleStyleSystem style/link tags', async () => {
    window.history.replaceState(null, '', '/?utm_source=cv_pdf&utm_campaign=spring_hire');
    const { container, unmount } = render(<App />);

    const surface = container.querySelector('[data-surface="business"]');
    expect(surface).toBeInTheDocument();
    expect(window.location.pathname).toBe('/business');
    expect(window.location.search).toBe('?utm_source=cv_pdf&utm_campaign=spring_hire');
    expect(document.querySelector('link[data-lhn-fonts="true"]')).toBeNull();
    expect(container.querySelector('style')).toBeNull();
    unmount();
  });

  it('shows SwitchPortalOverlay across in -> out (~1000-1100ms), guards double clicks, preloads target view, and cancels cleanly on mid-transition popstate', async () => {
    vi.useFakeTimers();
    const { container, unmount } = render(<App />);

    const bizSurface = container.querySelector('[data-surface="business"]');
    const creativeLink = within(bizSurface).getByRole('link', { name: 'Creative' });

    // Modified click does not hijack browser native behavior
    fireEvent.click(creativeLink, { button: 0, metaKey: true });
    expect(screen.queryByTestId('switch-portal-overlay')).not.toBeInTheDocument();

    // Primary click launches SwitchPortalOverlay in 'in' phase with canonical Creative Mode label
    await act(async () => {
      fireEvent.click(creativeLink, { button: 0 });
      await Promise.resolve();
    });

    const portalToCreative = screen.getByTestId('switch-portal-overlay');
    expect(portalToCreative).toHaveAttribute('data-target-mode', 'creative');
    expect(portalToCreative).toHaveAttribute('data-phase', 'in');
    expect(within(portalToCreative).getByText('Mode 02 · /portfolio')).toBeInTheDocument();
    expect(within(portalToCreative).getByText('Creative Mode')).toBeInTheDocument();

    // Repeated switch click while active is ignored
    fireEvent.click(creativeLink, { button: 0 });
    expect(telemetryAdapter.trackAction).toHaveBeenCalledTimes(1);

    // Mid-transition (~500ms) swaps surface and pushes /portfolio URL behind overlay; ~590ms moves to 'out'
    await act(async () => {
      await import('./features/creative/CreativeModeView');
      vi.advanceTimersByTime(600);
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe('/portfolio');
    expect(screen.getByTestId('creative-surface')).toBeInTheDocument();
    expect(screen.getByTestId('switch-portal-overlay')).toHaveAttribute('data-phase', 'out');

    // Clears overlay cleanly after ~1080ms total
    await act(async () => {
      vi.advanceTimersByTime(520);
      await Promise.resolve();
    });
    expect(screen.queryByTestId('switch-portal-overlay')).not.toBeInTheDocument();

    // Switch back from Creative Mode to Business Mode
    const businessLink = within(screen.getByTestId('creative-surface')).getByRole('link', {
      name: 'Business',
    });
    await act(async () => {
      fireEvent.click(businessLink, { button: 0 });
      await Promise.resolve();
    });

    const portalToBusiness = screen.getByTestId('switch-portal-overlay');
    expect(portalToBusiness).toHaveAttribute('data-target-mode', 'business');
    expect(within(portalToBusiness).getByText('Mode 01 · /business')).toBeInTheDocument();
    expect(within(portalToBusiness).getByText('Business Mode')).toBeInTheDocument();

    // Mid-transition popstate cancels portal cleanly and prevents stale swap timer from overriding route
    await act(async () => {
      window.history.replaceState(null, '', '/portfolio');
      window.dispatchEvent(new PopStateEvent('popstate'));
      vi.advanceTimersByTime(1200);
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe('/portfolio');
    expect(screen.queryByTestId('switch-portal-overlay')).not.toBeInTheDocument();
    unmount();
  });

  it('honors prefers-reduced-motion during mode switching and halts telemetry on /admin routes', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', (query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    }));

    const { container, unmount } = render(<App />);

    const creativeLink = within(container.querySelector('[data-surface="business"]')).getByRole(
      'link',
      { name: 'Creative' }
    );

    await act(async () => {
      fireEvent.click(creativeLink, { button: 0 });
      await Promise.resolve();
    });

    const overlay = screen.getByTestId('switch-portal-overlay');
    expect(overlay).toHaveAttribute('data-reduced-motion', 'true');

    await act(async () => {
      await import('./features/creative/CreativeModeView');
      vi.advanceTimersByTime(220);
      await Promise.resolve();
    });
    await act(async () => {
      vi.advanceTimersByTime(200);
      await Promise.resolve();
    });

    expect(window.location.pathname).toBe('/portfolio');
    expect(screen.getByTestId('creative-surface')).toBeInTheDocument();
    expect(screen.queryByTestId('switch-portal-overlay')).not.toBeInTheDocument();

    // Navigating to /admin stops public visitor telemetry
    await act(async () => {
      window.history.replaceState(null, '', '/admin');
      window.dispatchEvent(new PopStateEvent('popstate'));
      await Promise.resolve();
    });
    expect(telemetryAdapter.stop).toHaveBeenCalled();
    unmount();
  });
});
