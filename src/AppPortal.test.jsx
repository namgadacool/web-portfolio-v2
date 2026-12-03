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
    vi.restoreAllMocks();
  });

  it('normalizes root / into Business Mode without injecting runtime AppleStyleSystem style/link tags', async () => {
    const { container } = render(<App />);

    await screen.findByRole('heading', { level: 1 });
    const surface = container.querySelector('[data-surface="business"]');
    expect(surface).toBeInTheDocument();
    expect(document.querySelector('link[data-lhn-fonts="true"]')).toBeNull();
    expect(container.querySelector('style')).toBeNull();
  });

  it('shows SwitchPortalOverlay with canonical Business Mode / Creative Mode labels across ~1000-1100ms switch and preloads target view', async () => {
    vi.useFakeTimers();
    const { container, unmount } = render(<App />);

    await act(async () => {
      await import('./features/business/BusinessModeView');
      await Promise.resolve();
    });

    const bizSurface = container.querySelector('[data-surface="business"]');
    const creativeLink = within(bizSurface).getByRole('link', { name: 'Creative' });

    // Modified click does not hijack browser native behavior
    fireEvent.click(creativeLink, { button: 0, metaKey: true });
    expect(screen.queryByTestId('switch-portal-overlay')).not.toBeInTheDocument();

    // Primary click launches SwitchPortalOverlay with canonical Creative Mode label
    await act(async () => {
      fireEvent.click(creativeLink, { button: 0 });
      await Promise.resolve();
    });

    const portalToCreative = screen.getByTestId('switch-portal-overlay');
    expect(portalToCreative).toHaveAttribute('data-target-mode', 'creative');
    expect(within(portalToCreative).getByText('Mode 02 · /portfolio')).toBeInTheDocument();
    expect(within(portalToCreative).getByText('Creative Mode')).toBeInTheDocument();
    expect(telemetryAdapter.trackAction).toHaveBeenCalledWith('mode_switch', {
      targetId: 'business_to_portfolio',
      targetLabel: '/business → /portfolio',
    });

    // Mid-transition (~500ms) swaps surface and pushes /portfolio URL behind overlay
    await act(async () => {
      vi.advanceTimersByTime(520);
      await import('./features/creative/CreativeModeView');
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe('/portfolio');
    expect(screen.getByTestId('creative-surface')).toBeInTheDocument();
    expect(screen.getByTestId('switch-portal-overlay')).toBeInTheDocument();

    // Clears overlay after ~1080ms
    await act(async () => {
      vi.advanceTimersByTime(620);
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

    await act(async () => {
      vi.advanceTimersByTime(1150);
      await Promise.resolve();
    });
    expect(window.location.pathname).toBe('/business');
    expect(container.querySelector('[data-surface="business"]')).toBeInTheDocument();
    expect(screen.queryByTestId('switch-portal-overlay')).not.toBeInTheDocument();
    unmount();
  });

  it('honors prefers-reduced-motion during mode switching while preserving URL and overlay cleanup', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', (query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    }));

    const { container } = render(<App />);
    await act(async () => {
      await import('./features/business/BusinessModeView');
      await Promise.resolve();
    });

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
      vi.advanceTimersByTime(450);
      await Promise.resolve();
      await import('./features/creative/CreativeModeView');
    });

    expect(window.location.pathname).toBe('/portfolio');
    expect(screen.getByTestId('creative-surface')).toBeInTheDocument();
    expect(screen.queryByTestId('switch-portal-overlay')).not.toBeInTheDocument();

    vi.unstubAllGlobals();
  });
});
