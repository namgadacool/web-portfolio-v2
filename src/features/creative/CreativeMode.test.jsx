import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import App from '../../App';
import { telemetryAdapter } from '../../lib/telemetryAdapter';
import * as mediaPipeline from '../../lib/mediaPipeline';

describe('Creative Mode public surface seam', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/portfolio');
    window.scrollTo = vi.fn();
    vi.spyOn(telemetryAdapter, 'switchMode').mockImplementation(() => {});
    vi.spyOn(telemetryAdapter, 'stop').mockImplementation(() => {});
    vi.spyOn(telemetryAdapter, 'openItem').mockImplementation(() => {});
    vi.spyOn(telemetryAdapter, 'closeItem').mockImplementation(() => {});
    vi.spyOn(telemetryAdapter, 'trackAction').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders /portfolio with data-surface="creative", Bricolage Grotesque display headings, section IDs, and zero marquee or star ratings', async () => {
    const { container } = render(<App />);

    const surface = await screen.findByTestId('creative-surface');
    expect(surface).toHaveAttribute('data-surface', 'creative');

    // Display headings use Bricolage Grotesque (.font-syne-display)
    const heroHeading = container.querySelector('#creative-hero h1');
    expect(heroHeading).toBeInTheDocument();
    expect(heroHeading.className).toMatch(/font-syne-display/);

    // Canonical section IDs exist
    [
      'creative-hero',
      'creative-works',
      'creative-videos',
      'creative-other',
      'creative-craft',
      'creative-contact',
    ].forEach((id) => {
      expect(container.querySelector(`#${id}`)).toBeInTheDocument();
    });

    // Two-sided switcher present; legacy SwitchHintBubble, marquee ribbon, and tool ratings retired
    expect(within(surface).getByRole('link', { name: 'Business' })).toHaveAttribute(
      'href',
      '/business'
    );
    expect(screen.queryByText(/Click here to switch/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/BRAND SYSTEMS · VISUAL DIRECTION/i)).not.toBeInTheDocument();
    expect(within(container.querySelector('#creative-craft')).queryByText(/4\.5|\/5/i)).not.toBeInTheDocument();
  });

  it('filters featured works by category and opens real <a href> triggers for ?project=, ?video=, and ?other= with popstate support', async () => {
    const { container } = render(<App />);
    const works = await screen.findByText('Featured Works');
    expect(works).toBeInTheDocument();

    // Category filtering
    const socialBtn = screen.getByRole('button', { name: 'Social' });
    fireEvent.click(socialBtn);
    expect(telemetryAdapter.trackAction).toHaveBeenCalledWith('category_filter', {
      targetId: 'social',
      targetLabel: 'Social',
    });

    // Reset back to All works
    fireEvent.click(screen.getByRole('button', { name: 'All works' }));

    // Every project, video, and standalone item renders as real <a href> trigger
    const projectLink = container.querySelector('a[href="/portfolio?project=viettel-ai-race-2026"]');
    const videoLink = container.querySelector('a[href="/portfolio?video=vfc-2024-changemakers-recap"]');
    const otherLink = container.querySelector('a[href="/portfolio?other=ves-scholarship"]');
    expect(projectLink).toBeInTheDocument();
    expect(videoLink).toBeInTheDocument();
    expect(otherLink).toBeInTheDocument();

    // Modified / non-primary click is NOT intercepted
    fireEvent.click(videoLink, { button: 0, metaKey: true });
    fireEvent.click(videoLink, { button: 1 });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Primary video link opens unified MediaViewerModal in video cinema mode with 44x44px controls
    fireEvent.click(videoLink, { button: 0 });
    const videoDialog = await screen.findByRole('dialog', {
      name: 'Changemakers Competition Recap',
    });
    expect(videoDialog).toBeInTheDocument();
    expect(window.location.search).toBe('?video=vfc-2024-changemakers-recap');
    expect(videoDialog.querySelector('[class*="94dvh"], [class*="96dvh"]')).toBeInTheDocument();
    const closeVideoBtn = within(videoDialog).getByRole('button', {
      name: /Close media viewer/i,
    });
    expect(closeVideoBtn.className).toMatch(/min-w-\[44px\]/);
    expect(closeVideoBtn.className).toMatch(/min-h-\[44px\]/);

    // Switch to standalone image (?other=) via popstate Back/Forward
    act(() => {
      window.history.replaceState(null, '', '/portfolio?other=ves-scholarship');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    const imageDialog = await screen.findByRole('dialog', {
      name: 'Viettel Excellence Scholarship',
    });
    expect(imageDialog).toBeInTheDocument();

    // Primary project link click opens CreativeProjectModal and closes cleanly on popstate Back
    act(() => {
      window.history.replaceState(null, '', '/portfolio');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(projectLink, { button: 0 });
    const projectDialog = await screen.findByRole('dialog', { name: 'Viettel AI Race 2026' });
    expect(projectDialog).toBeInTheDocument();
    expect(window.location.search).toBe('?project=viettel-ai-race-2026');

    act(() => {
      window.history.replaceState(null, '', '/portfolio');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens initial ?project= and ?video= deep links in instant Haptic Touch mode without animate-modal-in or eager image preloads', async () => {
    const preloadProjectSpy = vi
      .spyOn(mediaPipeline, 'preloadProjectImages')
      .mockImplementation(() => {});

    window.history.replaceState(null, '', '/portfolio?project=viettel-ai-race-2026');
    const { unmount } = render(<App />);

    const projectDialog = await screen.findByRole('dialog', { name: 'Viettel AI Race 2026' });
    expect(projectDialog.className).not.toMatch(/animate-modal-in/);
    expect(projectDialog.querySelector('.animate-modal-in')).toBeNull();
    expect(preloadProjectSpy).not.toHaveBeenCalled();
    unmount();

    window.history.replaceState(null, '', '/portfolio?video=vfc-2024-changemakers-recap');
    render(<App />);
    const videoDialog = await screen.findByRole('dialog', {
      name: 'Changemakers Competition Recap',
    });
    expect(videoDialog.className).not.toMatch(/animate-modal-in/);
    expect(videoDialog.querySelector('.animate-modal-in')).toBeNull();
  });
});
