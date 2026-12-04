import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import App from '../../App';
import { telemetryAdapter } from '../../lib/telemetryAdapter';
import * as mediaPipeline from '../../lib/mediaPipeline';

describe('Business Mode public surface seam', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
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

  it('normalizes / to /business, renders separate sections (#biz-hero, #work, #education, #contact) and capsule switcher without hint bubble', () => {
    const { container } = render(<App />);

    expect(window.location.pathname).toBe('/business');
    expect(container.querySelector('[data-surface="business"]')).toBeInTheDocument();

    const hero = container.querySelector('#biz-hero');
    const impact = container.querySelector('#impact');
    const work = container.querySelector('#work');
    const highlights = container.querySelector('#highlights');
    const education = container.querySelector('#education');
    const contact = container.querySelector('#contact');

    expect(hero).toBeInTheDocument();
    expect(impact).toBeInTheDocument();
    expect(work).toBeInTheDocument();
    expect(highlights).toBeInTheDocument();
    expect(education).toBeInTheDocument();
    expect(contact).toBeInTheDocument();

    // Education & IELTS 8.0 live strictly inside #education, never inside #contact
    expect(within(education).getByText('IELTS 8.0')).toBeInTheDocument();
    expect(within(contact).queryByText('IELTS 8.0')).not.toBeInTheDocument();

    // No noisy SwitchHintBubble copy; clean two-sided Business | Creative switcher present
    expect(screen.queryByText(/Check out my creative projects/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Creative/i }).length).toBeGreaterThan(0);

    // Header uses constant sticky geometry without layout-thrashing padding transitions
    const header = container.querySelector('header');
    expect(header.className).toMatch(/sticky top-0/);
    expect(header.className).not.toMatch(/transition-\[padding\]/);

    // #work lifts section heading above 12-col split so left sticky TactileCard & right role cards share y=0
    const workGrid = work.querySelector('.lg\\:grid-cols-12');
    const leftStickyCol = workGrid.querySelector('.lg\\:col-span-5');
    const firstRightCard = workGrid.querySelector('.lg\\:col-span-7 a');
    expect(within(leftStickyCol).queryByText(/Selected Roles/i)).not.toBeInTheDocument();
    expect(leftStickyCol.className).toMatch(/lg:sticky/);
    expect(leftStickyCol.className).toMatch(/lg:top-24/);
    expect(leftStickyCol.querySelector('.surface-card-solid')).toBeInTheDocument();
    expect(firstRightCard.className).toMatch(/scroll-mt-24/);
  });

  it('renders uniform clickable experience <a href> cards, opens CaseStudyModal on click, preserves native modifier clicks, and closes on popstate', async () => {
    const { container } = render(<App />);
    const work = container.querySelector('#work');

    const viettelLink = within(work).getByRole('link', { name: /Viettel Group/i });
    const ftuAdmissionsLink = within(work).getByRole('link', { name: /Foreign Trade University/i });
    const forumLink = within(work).getByRole('link', { name: /FTU Community Forum/i });

    expect(viettelLink).toHaveAttribute('href', '/business?exp=viettel-group');
    expect(ftuAdmissionsLink).toHaveAttribute('href', '/business?exp=ftu-admissions');
    expect(forumLink).toHaveAttribute('href', '/business?exp=ftu-community-forum');

    // Modifier-key and non-primary clicks are NOT intercepted (Safari Haptic Touch / new tab safety)
    fireEvent.click(viettelLink, { button: 0, metaKey: true });
    fireEvent.click(viettelLink, { button: 1 });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Primary click opens 3-part CaseStudyModal as tall mobile sheet / centered desktop dialog
    fireEvent.click(viettelLink, { button: 0 });
    const dialog = await screen.findByRole('dialog', {
      name: /Employer Branding Intern at Viettel Group/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(dialog.className).toMatch(/sm:items-center/);
    expect(dialog.className).toMatch(/justify-center/);
    expect(container.querySelector('[data-surface="business"]').className).toMatch(/ambient-paused/);
    expect(dialog.querySelector('.h-\\[94dvh\\]')).toBeInTheDocument();
    expect(dialog.querySelector('.sm\\:rounded-\\[24px\\]')).toBeInTheDocument();
    expect(within(dialog).getByText('01 / WHO I WORK FOR')).toBeInTheDocument();
    expect(within(dialog).getByText('02 / WHAT I DID')).toBeInTheDocument();
    expect(within(dialog).getByText('03 / WHAT IS MY IMPACT')).toBeInTheDocument();
    expect(window.location.search).toBe('?exp=viettel-group');

    // Close button meets 44x44px touch target requirement and dismisses cleanly after GPU exit
    const closeBtn = within(dialog).getByRole('button', { name: 'Close case study' });
    expect(closeBtn.className).toMatch(/min-w-\[44px\]/);
    expect(closeBtn.className).toMatch(/min-h-\[44px\]/);

    fireEvent.click(closeBtn);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 220));
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Re-open and verify Browser Back (popstate) closes modal synchronously
    fireEvent.click(viettelLink, { button: 0 });
    expect(
      await screen.findByRole('dialog', {
        name: /Employer Branding Intern at Viettel Group/i,
      })
    ).toBeInTheDocument();
    act(() => {
      window.history.replaceState(null, '', '/business');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('mounts initial ?exp= and ?resume=1 deep links in instant Haptic Touch preview mode without entrance animation or preload', async () => {
    const preloadSpy = vi.spyOn(mediaPipeline, 'preloadImageUrl').mockImplementation(() => {});
    window.history.replaceState(null, '', '/business?exp=ftu-admissions');

    const { unmount } = render(<App />);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog.querySelector('.animate-modal-in')).toBeNull();
    expect(preloadSpy).not.toHaveBeenCalled();
    unmount();

    // Initial ?resume=1 deep link also renders ResumePreviewModal in instant mode with 44x44px mobile controls
    window.history.replaceState(null, '', '/business?resume=1');
    render(<App />);

    const resumeDialog = await screen.findByRole('dialog', { name: 'Resume Preview' });
    expect(resumeDialog).toBeInTheDocument();
    expect(resumeDialog.querySelector('.animate-modal-in')).toBeNull();
    expect(resumeDialog.querySelector('.h-\\[96dvh\\]')).toBeInTheDocument();

    const printBtn = within(resumeDialog).getByRole('button', { name: 'Print resume' });
    const closeBtn = within(resumeDialog).getByRole('button', { name: 'Close resume preview' });
    expect(printBtn.className).toMatch(/min-w-\[44px\]/);
    expect(printBtn.className).toMatch(/min-h-\[44px\]/);
    expect(closeBtn.className).toMatch(/min-w-\[44px\]/);
    expect(closeBtn.className).toMatch(/min-h-\[44px\]/);
  });

  it('filters roles with Any/All/Clear and copies contact details with telemetry', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const { container } = render(<App />);
    const work = container.querySelector('#work');

    const employerTag = within(work).getByRole('button', { name: 'Employer branding & communications' });
    const socialTag = within(work).getByRole('button', { name: 'Social media content' });

    fireEvent.click(employerTag);
    expect(within(work).getByText('Selected Roles (1)')).toBeInTheDocument();

    fireEvent.click(socialTag);
    expect(within(work).getByText('Selected Roles (3)')).toBeInTheDocument();

    const modeToggle = within(work).getByRole('button', { name: 'ANY' });
    fireEvent.click(modeToggle);
    expect(within(work).getByText('ALL')).toBeInTheDocument();
    expect(within(work).getByText('Selected Roles (1)')).toBeInTheDocument();

    fireEvent.click(within(work).getByRole('button', { name: 'Clear' }));
    expect(within(work).getByText('Selected Roles (3)')).toBeInTheDocument();

    const contact = container.querySelector('#contact');
    const emailLink = within(contact).getByRole('link', { name: /namlehoang\.work@gmail\.com/i });
    await act(async () => {
      fireEvent.click(emailLink, { button: 0 });
    });

    expect(writeText).toHaveBeenCalledWith('namlehoang.work@gmail.com');
    expect(telemetryAdapter.trackAction).toHaveBeenCalledWith('contact_copy', {
      targetId: 'email',
      targetLabel: 'Email',
    });
  });

  it('enforces WebGL2 Liquid Glass contracts: zero SVG feDisplacementMap, WebGL2 surfaces across buttons/cards, DynamicHomeBar retract/expand, and clean modal handoff', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const { container } = render(<App />);

    // 1. WebGL2-only engine + synchronized gradient backdrop canvas (#top z-0)
    const bizRoot = container.querySelector('#top');
    expect(bizRoot).toHaveClass('mode-business');
    expect(container.querySelector('[data-testid="business-backdrop-canvas"]')).toBeInTheDocument();
    expect(container.querySelector('#liquid-glass-refract')).toBeNull();
    expect(container.querySelector('feDisplacementMap')).toBeNull();

    const modeSwitch = screen.getByLabelText('Mode Switcher');
    expect(modeSwitch.className).toMatch(/surface-switch-obsidian/);
    expect(modeSwitch.querySelector('.surface-switch-lens')).toBeInTheDocument();

    // 2. Pure `crystal` WebGL2 LiquidGlassSurface canvases mount across buttons, pill bars, sub-chips, tiles & cards
    const allGlassSurfaces = container.querySelectorAll('[data-liquid-glass]');
    expect(allGlassSurfaces.length).toBeGreaterThanOrEqual(25);
    expect(container.querySelectorAll('[data-liquid-glass="crystalBar"]').length).toBe(2);
    expect(container.querySelectorAll('[data-liquid-glass="tileCrystal"]').length).toBe(3);
    expect(container.querySelectorAll('[data-liquid-glass="bannerAnchor"]').length).toBe(1);
    expect(container.querySelectorAll('[data-liquid-glass="cardObsidian"]').length).toBe(1);
    // Calm bars: one glass body each, zero nested glass sub-pills
    expect(container.querySelectorAll('[data-liquid-glass="crystalChip"]').length).toBe(0);

    // Unclipped 38px canvas margin on Hero CTA buttons (prevents cropped shadows & meniscus)
    const heroPrimaryGlass = container.querySelector('#biz-hero [data-liquid-glass="crystalPrimary"] canvas');
    expect(heroPrimaryGlass).toBeInTheDocument();
    expect(heroPrimaryGlass.style.top).toBe('-38px');
    expect(heroPrimaryGlass.style.left).toBe('-38px');

    const highlights = container.querySelector('#highlights');
    expect(highlights.querySelectorAll('.surface-pocket-shell').length).toBe(3);
    expect(highlights.querySelectorAll('[data-liquid-glass="cardCrystal"]').length).toBe(3);

    // 3. Dynamic Retractable Home Bar houses inner Liquid Glass pills, retracts/expands cleanly, copies email, and hides on modal open
    const homeBarNav = screen.getByRole('navigation', { name: 'Dynamic home bar' });
    expect(homeBarNav).toBeInTheDocument();
    expect(homeBarNav.querySelectorAll('[data-liquid-glass]').length).toBe(1);

    const retractBtn = within(homeBarNav).getByRole('button', { name: 'Retract home bar' });
    fireEvent.click(retractBtn);

    const expandBtn = within(homeBarNav).getByRole('button', { name: 'Expand home bar' });
    expect(expandBtn).toBeInTheDocument();

    fireEvent.click(expandBtn);
    expect(within(homeBarNav).getByRole('button', { name: 'Retract home bar' })).toBeInTheDocument();

    const quickEmailBtn = within(homeBarNav).getByRole('button', { name: 'Quick copy email' });
    await act(async () => {
      fireEvent.click(quickEmailBtn);
    });
    expect(writeText).toHaveBeenCalledWith('namlehoang.work@gmail.com');

    // Opening CaseStudyModal from a FrostedPocketCard mounts .mode-business + Tier 3 diffuse backdrop and hides DynamicHomeBar
    const firstPocketLink = highlights.querySelector('a');
    fireEvent.click(firstPocketLink, { button: 0 });

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveClass('mode-business');
    expect(dialog.querySelector('.glass-diffuse-backdrop')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Dynamic home bar' })).not.toBeInTheDocument();
  });
});
