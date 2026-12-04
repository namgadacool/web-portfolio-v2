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

    // Primary click opens 3-part CaseStudyModal as tall mobile sheet / desktop drawer
    fireEvent.click(viettelLink, { button: 0 });
    const dialog = await screen.findByRole('dialog', {
      name: /Employer Branding Intern at Viettel Group/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(container.querySelector('[data-surface="business"]').className).toMatch(/ambient-paused/);
    expect(dialog.querySelector('.h-\\[94dvh\\]')).toBeInTheDocument();
    expect(within(dialog).getByText('01 / WHO I WORK FOR')).toBeInTheDocument();
    expect(within(dialog).getByText('02 / WHAT I DID')).toBeInTheDocument();
    expect(within(dialog).getByText('03 / WHAT IS MY IMPACT')).toBeInTheDocument();
    expect(window.location.search).toBe('?exp=viettel-group');

    // Close button meets 44x44px touch target requirement
    const closeBtn = within(dialog).getByRole('button', { name: 'Close case study' });
    expect(closeBtn.className).toMatch(/min-w-\[44px\]/);
    expect(closeBtn.className).toMatch(/min-h-\[44px\]/);

    // Browser Back (popstate) closes modal cleanly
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
});
