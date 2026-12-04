import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Copy,
  Download,
  GraduationCap,
  Link2,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { formatIndex } from '../../lib/mediaPipeline';
import {
  EDITORIAL_EASE,
  MASKED_TEXT_SLIDE,
  SILK_SCROLL_SPRING,
  TACTILE_SPRING,
} from '../../lib/motion';
import {
  AnimatedKpiValue,
  BusinessHeader,
  MetricWell,
  PillButton,
  TactileCard,
} from './primitives';
import { InterceptedLink, WorkplacePhoto } from './shared';

const CURRENT_YEAR = new Date().getFullYear();

const ROLE_ICONS = {
  'viettel-group': Briefcase,
  'ftu-admissions': GraduationCap,
  'ftu-community-forum': Megaphone,
};

const PARTNER_STRIP = [
  { name: 'Viettel Group', role: 'Employer Branding' },
  { name: 'Foreign Trade University', role: 'Admissions & Training Mgmt' },
  { name: 'FTU Community Forum', role: 'Media Department' },
];

const FLAGSHIP_BENTO_HIGHLIGHTS = [
  {
    id: 'viettel-talent-2026',
    expId: 'viettel-group',
    eyebrow: 'Viettel Group · National Fellow Pipeline',
    title: 'Viettel Talent 2026',
    action:
      'Executed multi-wave social calendars, campus touchpoints, and applicant comms across Facebook and LinkedIn.',
    metricValue: '12,000+',
    metricLabel: 'Applications · 800+ selected fellows',
  },
  {
    id: 'viettel-ai-race-2026',
    expId: 'viettel-group',
    eyebrow: 'Viettel Group · AI Innovation Challenge',
    title: 'Viettel AI Race 2026',
    action:
      'Delivered campaign visual adaptation, stage screening films, and live event production alongside PR outreach.',
    metricValue: '2,863',
    metricLabel: 'Contestants · 2.23x YoY growth',
  },
  {
    id: 'ftu-open-day-2025',
    expId: 'ftu-admissions',
    eyebrow: 'Foreign Trade University · Enrollment',
    title: 'Admissions & Open Day 2025',
    action:
      'Managed official admissions fanpage updates and co-organized campus outreach for 1,000+ in-person visitors.',
    metricValue: '45.3K+',
    metricLabel: 'Portal clicks · 90.9% May–Aug peak',
  },
];

const useMediaMatch = (query) => {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? Boolean(window.matchMedia(query).matches)
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia(query);
    const onChange = (e) => setMatches(Boolean(e.matches));
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener?.(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener?.(onChange);
    };
  }, [query]);

  return matches;
};

const preloadCaseStudy = () => {
  import('./CaseStudyModal').catch(() => {});
};

/**
 * Business Mode surface (`/business`).
 * Implements DESIGN_SYSTEM_BUSINESS.md + MOTION_SYSTEM_BUSINESS.md:
 * Header-to-Island morph, 3-layer Hero micro-parallax (desktop >= 1024px, <= +/-32px),
 * Cobalt Impact expansion + tabular KPI count-up, Sticky Split-Screen role sync,
 * and shared layoutId Card-to-Detail morphing with reduced-motion and Haptic Touch safety.
 */
export default function BusinessModeView({
  profile,
  competencyTags,
  filteredExperiences,
  selectedTagIds,
  matchMode,
  onToggleTag,
  onSetMatchMode,
  onClearTags,
  onOpenExperience,
  onOpenResume,
  onSwitchMode,
  onCopy,
  copiedKey,
  scrollToSection,
  isSwitching = false,
  isModalOpen = false,
}) {
  const prefersReduced = useReducedMotion();
  const isDesktopParallax = useMediaMatch('(min-width: 1024px)') && !prefersReduced;
  const isTabletUp = useMediaMatch('(min-width: 768px)');

  const heroRef = useRef(null);
  const impactRef = useRef(null);
  const roleRefs = useRef([]);
  const [activeRoleIdx, setActiveRoleIdx] = useState(0);

  // Signature Motion 3: Restrained 3-layer Hero micro-parallax (desktop >= 1024px only, <= +/-32px)
  const { scrollYProgress: heroRaw } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroSmooth = useSpring(heroRaw, SILK_SCROLL_SPRING);
  const heroBgY = useTransform(heroSmooth, [0, 1], [0, 32]);
  const heroBadgeY = useTransform(heroSmooth, [0, 1], [0, -28]);

  // Signature Motion 2A: Apple-Style Impact Banner scroll expansion (tablet/desktop >= 768px)
  const { scrollYProgress: impactRaw } = useScroll({
    target: impactRef,
    offset: ['start end', 'center center'],
  });
  const impactSmooth = useSpring(impactRaw, SILK_SCROLL_SPRING);
  const impactScale = useTransform(impactSmooth, [0, 1], [0.94, 1]);
  const impactOpacity = useTransform(impactSmooth, [0, 1], [0.86, 1]);
  const impactY = useTransform(impactSmooth, [0, 1], [24, 0]);

  // Signature Motion 2B: Sticky Split-Screen active role tracking
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || filteredExperiences.length <= 1) {
      return undefined;
    }
    const nodes = roleRefs.current.slice(0, filteredExperiences.length).filter(Boolean);
    if (nodes.length === 0) return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-role-idx'));
            if (!Number.isNaN(idx)) setActiveRoleIdx(idx);
          }
        });
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: 0.01 }
    );

    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [filteredExperiences]);

  const safeActiveIdx = Math.min(
    activeRoleIdx,
    Math.max(0, filteredExperiences.length - 1)
  );
  const activeRole = filteredExperiences[safeActiveIdx] || null;
  const stickyProgress =
    filteredExperiences.length > 0
      ? (safeActiveIdx + 1) / filteredExperiences.length
      : 1;

  const jumpToRoleCard = (idx) => {
    setActiveRoleIdx(idx);
    const node = roleRefs.current[idx];
    if (node && typeof node.scrollIntoView === 'function') {
      node.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
    }
  };

  const leadCredential = profile.credentials?.[0];
  const ftuEducation = profile.education?.[0];
  const revealY = isTabletUp ? 20 : 10;

  return (
    <div
      id="top"
      data-surface="business"
      className={`min-h-screen bg-[#FFFFFF] text-[#0B0D12] selection:bg-[#155EEF] selection:text-white ${
        isModalOpen ? 'ambient-paused' : ''
      }`}
    >
      {/* 1. TOP FLOATING HEADER & SEGMENTED MODE SWITCH */}
      <BusinessHeader
        profile={profile}
        onScrollToSection={scrollToSection}
        onSwitchMode={onSwitchMode}
        onOpenResume={onOpenResume}
        isSwitching={isSwitching}
      />

      <main className="relative z-10">
        {/* 2. ASYMMETRIC 2-COLUMN HERO WITH RESTRAINED 3-LAYER MICRO-PARALLAX */}
        <section
          ref={heroRef}
          id="biz-hero"
          className="scroll-mt-24 overflow-x-clip max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] pt-10 sm:pt-14 pb-14 sm:pb-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Layer 2 Left (~58%): Stationary for crisp effortless reading */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[rgba(21,94,239,0.08)] border border-[rgba(21,94,239,0.2)] text-xs font-medium text-[#155EEF]">
                <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>{profile.title}</span>
              </div>

              <h1 className="font-jakarta text-[clamp(2.25rem,4.4vw,3.625rem)] font-semibold tracking-[-0.035em] leading-[1.06] text-[#0B0D12] text-balance">
                {profile.name}.
                <span className="block mt-2.5 text-[clamp(1.375rem,2.4vw,2rem)] font-semibold tracking-[-0.025em] leading-[1.18] text-[#0B0D12]">
                  Integrated marketing, campaign execution &amp;{' '}
                  <span className="text-[#155EEF]">cross-functional impact.</span>
                </span>
              </h1>

              <p className="text-[15px] sm:text-base text-[#4B5262] leading-[1.62] max-w-[60ch] text-pretty">
                {profile.summary}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <PillButton
                  variant="obsidian"
                  onClick={() => scrollToSection('work')}
                >
                  <span>Explore Experience</span>
                </PillButton>

                <PillButton
                  variant="outline"
                  href="/business?resume=1"
                  onIntercept={onOpenResume}
                >
                  <Download className="size-4 text-[#155EEF]" aria-hidden="true" />
                  <span>Resume PDF</span>
                </PillButton>

                <PillButton
                  variant="outline"
                  onClick={() => scrollToSection('contact')}
                >
                  <span>Contact</span>
                </PillButton>
              </div>
            </div>

            {/* Right (~42%): Tactile Frosted Executive Snapshot Widget */}
            <div className="lg:col-span-5 relative">
              {/* Layer 1: Ambient Cobalt Backdrop (+32px drift on desktop >= 1024px) */}
              <motion.div
                aria-hidden="true"
                style={isDesktopParallax ? { y: heroBgY } : undefined}
                className="ambient-cobalt-orb pointer-events-none absolute inset-0 sm:-inset-4 z-0 rounded-full opacity-65 will-change-transform"
              >
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background:
                      'radial-gradient(60% 60% at 55% 45%, rgba(21, 94, 239, 0.16) 0%, rgba(59, 130, 246, 0.08) 55%, transparent 80%)',
                  }}
                />
              </motion.div>

              {/* Layer 2: Primary Snapshot Widget (zero vertical drift) */}
              <TactileCard
                variant="glass"
                className="relative z-10 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-2.5 sm:gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="icon-badge-tactile flex items-center justify-center font-jakarta font-semibold text-sm shrink-0">
                      {profile.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0B0D12]">
                        {ftuEducation?.school || 'Foreign Trade University'}
                      </p>
                      <p className="text-xs text-[#4B5262] leading-snug">
                        {ftuEducation?.degree} · {ftuEducation?.scoreLabel}{' '}
                        <span className="metric-tabular font-semibold text-[#0B0D12]">
                          {ftuEducation?.scoreValue}
                        </span>
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium metric-tabular">
                    {leadCredential?.value || 'IELTS 8.0'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <MetricWell value="24.9M+" label="Viettel Views" tone="cobalt" />
                  <MetricWell value="134" label="Assets Shipped" />
                  <MetricWell value="4.55x" label="Forum Scaling" />
                </div>

                <div className="pt-3 border-t border-[rgba(11,13,18,0.07)] flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-xs">
                  <span className="text-[#7C8496]">
                    FB · LinkedIn · YouTube · Events
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToSection('impact')}
                    className="shrink-0 inline-flex items-center gap-1 font-semibold text-[#155EEF] hover:text-[#0B35B8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF] rounded"
                  >
                    <span>Impact summary</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </TactileCard>

              {/* Layer 3: Floating Corner Micro-Badge (-28px counter-drift on desktop >= 1024px) */}
              <motion.div
                style={isDesktopParallax ? { y: heroBadgeY } : undefined}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111318] text-white text-[11px] font-medium shadow-[var(--shadow-tactile-md)] absolute -bottom-3.5 right-6 z-20 metric-tabular will-change-transform"
              >
                <Sparkles className="size-3 text-[#3B82F6]" aria-hidden="true" />
                <span>34.2M+ tracked cross-channel views</span>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 3. ORGANIZATION CREDIBILITY STRIP */}
        <section
          aria-label="Organizations and teams"
          className="border-y border-[rgba(11,13,18,0.07)] bg-[#F7F8FA]/80"
        >
          <div className="max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#7C8496] shrink-0">
              Contributed across
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2.5">
              {PARTNER_STRIP.map((org) => (
                <div
                  key={org.name}
                  className="flex items-baseline gap-2 opacity-70 hover:opacity-100 transition-opacity"
                >
                  <span className="font-jakarta text-sm font-semibold tracking-tight text-[#0B0D12]">
                    {org.name}
                  </span>
                  <span className="text-xs text-[#7C8496]">{org.role}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. SIGNATURE ELECTRIC COBALT IMPACT BANNER */}
        <section
          ref={impactRef}
          id="impact"
          className="scroll-mt-24 max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] py-14 sm:py-24"
        >
          <motion.div
            style={
              isTabletUp && !prefersReduced
                ? { scale: impactScale, opacity: impactOpacity, y: impactY }
                : undefined
            }
            className="surface-cobalt-fluid relative overflow-hidden p-6 sm:p-9 lg:p-11 text-white will-change-transform"
          >
            {/* Ambient Cobalt Orb (GPU transform loop, paused offscreen or when modal open) */}
            <div
              aria-hidden="true"
              className="ambient-cobalt-orb pointer-events-none absolute -top-20 -right-12 size-80 rounded-full opacity-45"
              style={{
                background:
                  'radial-gradient(circle, rgba(147, 197, 253, 0.5) 0%, transparent 70%)',
              }}
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center">
              <div className="lg:col-span-5 surface-banner-anchor p-5 sm:p-6 space-y-2.5">
                <p className="text-xs font-medium uppercase tracking-[0.06em] text-blue-200">
                  Measured Track Record
                </p>
                <h2 className="font-jakarta text-2xl sm:text-3xl font-semibold tracking-[-0.03em] leading-[1.15] text-white text-balance">
                  Consistent audience scale from campus to enterprise.
                </h2>
                <p className="text-xs sm:text-sm text-white/78 leading-relaxed text-pretty">
                  Verified channel outcomes across Viettel Careers, FTU Office of
                  Training Management, and FTU Community Forum.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-6">
                {[
                  {
                    value: 24.9,
                    decimals: 1,
                    prefix: '',
                    suffix: 'M+',
                    fallback: '24.9M+',
                    label: 'Viettel Career Views',
                    note: 'FB & LinkedIn ecosystem',
                  },
                  {
                    value: 52.6,
                    decimals: 1,
                    prefix: '+',
                    suffix: 'K',
                    fallback: '+52.6K',
                    label: 'Viettel Followers',
                    note: '97.1% organic growth',
                  },
                  {
                    value: 3.06,
                    decimals: 2,
                    prefix: '',
                    suffix: 'M+',
                    fallback: '3.06M+',
                    label: 'Admissions Views',
                    note: '45.3K+ portal clicks',
                  },
                  {
                    value: 6.24,
                    decimals: 2,
                    prefix: '',
                    suffix: 'M+',
                    fallback: '6.24M+',
                    label: 'Community Views',
                    note: '4.55x quarterly scaling',
                  },
                ].map((stat) => (
                  <div key={stat.label} className="space-y-1">
                    <p className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.04em] leading-none text-white">
                      <AnimatedKpiValue
                        value={stat.value}
                        decimals={stat.decimals}
                        prefix={stat.prefix}
                        suffix={stat.suffix}
                        fallback={stat.fallback}
                      />
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-white/95 leading-snug pt-1">
                      {stat.label}
                    </p>
                    <p className="metric-tabular text-[11px] text-blue-100/75 leading-snug">
                      {stat.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        {/* 5. EXPERIENCE & CAPABILITIES (STICKY SPLIT-SCREEN) */}
        <section
          id="work"
          className="scroll-mt-24 max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] pb-16 sm:pb-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Sticky Overview, Scroll-Synced Role Counter & Competency Filters */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 z-30 self-start space-y-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#155EEF]">
                  Work &amp; Team Contributions
                </p>
                <h2 className="font-jakarta text-[clamp(1.75rem,3vw,2.375rem)] font-semibold tracking-[-0.03em] leading-[1.14] text-[#0B0D12] mt-1.5 text-balance">
                  Selected Roles ({filteredExperiences.length})
                </h2>
                <p className="mt-2.5 text-sm text-[#4B5262] leading-relaxed text-pretty max-w-[44ch]">
                  Click any experience card to inspect organization context,
                  responsibilities, and verified channel impact.
                </p>
              </div>

              {/* Scroll-Synced Masked Counter + scaleX Progress Rail (hidden when 0 matches) */}
              {filteredExperiences.length > 0 && activeRole && (
                <div className="hidden lg:block rounded-[20px] bg-[#F7F8FA] border border-[rgba(11,13,18,0.07)] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="overflow-hidden h-5 flex items-center">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={`role-counter-${safeActiveIdx}-${activeRole.id}`}
                          variants={MASKED_TEXT_SLIDE}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="metric-tabular text-xs font-semibold text-[#155EEF]"
                        >
                          {formatIndex(safeActiveIdx)} /{' '}
                          {formatIndex(Math.max(filteredExperiences.length - 1, 0))} ·{' '}
                          {activeRole.company}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* GPU scaleX progress bar */}
                  <div className="h-[3px] w-full rounded-full bg-[#EEF0F4] overflow-hidden">
                    <motion.div
                      animate={{ scaleX: stickyProgress }}
                      transition={TACTILE_SPRING}
                      className="h-full w-full origin-left bg-[#155EEF] rounded-full"
                    />
                  </div>

                  {/* Quick jump pill selectors */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {filteredExperiences.map((exp, idx) => (
                      <button
                        key={exp.id}
                        type="button"
                        onClick={() => jumpToRoleCard(idx)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium metric-tabular transition-colors cursor-pointer ${
                          safeActiveIdx === idx
                            ? 'bg-[#111318] text-white'
                            : 'bg-white text-[#4B5262] border border-[rgba(11,13,18,0.08)] hover:text-[#155EEF]'
                        }`}
                      >
                        {formatIndex(idx)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Filter Controls Preserving Exact Interactive Accessibility */}
              <div className="surface-recessed rounded-[20px] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#4B5262]">
                    Filter by capability
                  </span>
                  <div className="flex items-center gap-1.5">
                    {selectedTagIds.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onSetMatchMode(matchMode === 'any' ? 'all' : 'any')}
                        className="px-2.5 min-h-[28px] py-1 rounded-full bg-white border border-[rgba(11,13,18,0.08)] text-[11px] font-semibold text-[#0B0D12] metric-tabular cursor-pointer hover:border-[rgba(21,94,239,0.28)]"
                      >
                        {matchMode.toUpperCase()}
                      </button>
                    )}
                    {selectedTagIds.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearTags}
                        className="px-2.5 min-h-[28px] py-1 text-xs font-medium text-[#4B5262] hover:text-[#155EEF] cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {competencyTags.map((tag) => {
                    const active = selectedTagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onToggleTag(tag.id)}
                        className={`px-3 min-h-[36px] py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF] ${
                          active
                            ? 'bg-[#111318] text-white shadow-[var(--shadow-tactile-sm)]'
                            : 'bg-white border border-[rgba(11,13,18,0.08)] text-[#4B5262] hover:text-[#0B0D12] hover:border-[rgba(21,94,239,0.25)]'
                        }`}
                      >
                        {tag.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Scrolling Role Entries with Shared layoutId Morph */}
            <div className="lg:col-span-7 space-y-5">
              {filteredExperiences.length > 0 ? (
                filteredExperiences.map((exp, idx) => {
                  const RoleIcon = ROLE_ICONS[exp.id] || Briefcase;
                  const topMetrics = exp.whatIsMyImpact.metrics.slice(0, 2);

                  return (
                    <InterceptedLink
                      key={exp.id}
                      ref={(el) => {
                        roleRefs.current[idx] = el;
                      }}
                      data-role-idx={idx}
                      href={`/business?exp=${exp.id}`}
                      onPointerEnter={preloadCaseStudy}
                      onIntercept={() => onOpenExperience(exp.id)}
                      className="group block cursor-pointer no-underline text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF] rounded-[24px]"
                    >
                      <motion.div
                        layoutId={prefersReduced ? undefined : `exp-card-${exp.id}`}
                        transition={TACTILE_SPRING}
                        className="surface-card-solid surface-tactile-interactive p-5 sm:p-6 transition-[transform,box-shadow,border-color] duration-200 ease-out lg:hover:-translate-y-0.5"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <motion.div
                            layout="position"
                            className="flex items-start gap-3.5 min-w-0"
                          >
                            <span className="icon-badge-tactile flex items-center justify-center shrink-0">
                              <RoleIcon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span className="text-xs font-semibold text-[#155EEF]">
                                  {exp.company}
                                </span>
                                <span className="text-xs text-[#7C8496]">·</span>
                                <span className="text-xs text-[#7C8496] truncate">
                                  {exp.subUnit}
                                </span>
                              </div>
                              <h3 className="font-jakarta text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#0B0D12] mt-0.5 group-hover:text-[#155EEF] transition-colors text-balance">
                                {exp.role}
                              </h3>
                            </div>
                          </motion.div>

                          <motion.span
                            layout="position"
                            className="shrink-0 self-start px-2.5 py-1 rounded-full bg-[#EEF0F4] text-[#4B5262] metric-tabular text-[11px] font-medium"
                          >
                            {formatIndex(idx)} · {exp.period}
                          </motion.span>
                        </div>

                        <motion.div
                          layout="position"
                          className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
                        >
                          <div className="sm:col-span-8 space-y-3">
                            <p className="text-xs sm:text-sm text-[#4B5262] leading-relaxed text-pretty">
                              {exp.previewSummary}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {exp.whatIDid.deliverables.slice(0, 3).map((item) => (
                                <span
                                  key={item}
                                  className="px-2.5 py-1 rounded-full bg-[#F7F8FA] border border-[rgba(11,13,18,0.07)] text-[11px] font-medium text-[#4B5262]"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="sm:col-span-4 relative h-28 sm:h-24 rounded-[14px] overflow-hidden border border-[rgba(11,13,18,0.07)] bg-[#0B0D12]">
                            <WorkplacePhoto
                              src={exp.workplaceImage}
                              alt={exp.workplaceCaption || exp.company}
                              fallbackGradient={exp.accentGlow}
                              imageClassName="opacity-95 group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          </div>
                        </motion.div>

                        <motion.div
                          layout="position"
                          className="mt-4 pt-4 border-t border-[rgba(11,13,18,0.07)] flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            {topMetrics.map((metric) => (
                              <span
                                key={metric.label}
                                className="inline-flex items-baseline gap-1.5 px-3 py-1 rounded-full bg-[#EEF0F4]/85 text-xs text-[#4B5262]"
                              >
                                <strong className="metric-tabular font-semibold text-[#0B0D12]">
                                  {metric.value}
                                </strong>
                                <span className="truncate max-w-[140px]">
                                  {metric.label}
                                </span>
                              </span>
                            ))}
                          </div>

                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#155EEF] shrink-0">
                            <span>View breakdown</span>
                            <ArrowUpRight
                              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </motion.div>
                      </motion.div>
                    </InterceptedLink>
                  );
                })
              ) : (
                <TactileCard className="p-8 text-center space-y-3">
                  <p className="text-sm font-semibold text-[#0B0D12]">No matching roles</p>
                  <PillButton variant="obsidian" size="sm" onClick={onClearTags}>
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    <span>Clear Filters</span>
                  </PillButton>
                </TactileCard>
              )}
            </div>
          </div>
        </section>

        {/* 6. FLAGSHIP CAMPAIGN BENTO HIGHLIGHTS & ACADEMIC LEDGER */}
        <div className="bg-[#F7F8FA] border-t border-[rgba(11,13,18,0.07)] py-16 sm:py-24 space-y-16 sm:space-y-20">
          {/* Campaign Highlights Bento Grid (Editorial Reveal on view) */}
          <section
            id="highlights"
            className="scroll-mt-24 max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#155EEF]">
                  Campaign Initiatives
                </p>
                <h2 className="font-jakarta text-[clamp(1.75rem,3vw,2.375rem)] font-semibold tracking-[-0.03em] leading-[1.14] text-[#0B0D12] mt-1">
                  Key Program Highlights
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#7C8496]">
                Selected flagship programs from Viettel Group &amp; FTU
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {FLAGSHIP_BENTO_HIGHLIGHTS.map((item, idx) => {
                const canUseViewportReveal =
                  !prefersReduced && typeof IntersectionObserver !== 'undefined';
                return (
                  <motion.div
                    key={item.id}
                    initial={canUseViewportReveal ? { opacity: 0, y: revealY } : false}
                    whileInView={canUseViewportReveal ? { opacity: 1, y: 0 } : undefined}
                    viewport={canUseViewportReveal ? { once: true, amount: 0.05 } : undefined}
                    transition={
                      canUseViewportReveal
                        ? {
                            duration: 0.55,
                            delay: idx * 0.06,
                            ease: EDITORIAL_EASE,
                          }
                        : undefined
                    }
                  >
                  <InterceptedLink
                    href={`/business?exp=${item.expId}`}
                    onPointerEnter={preloadCaseStudy}
                    onIntercept={() => onOpenExperience(item.expId)}
                    className="group surface-card-solid surface-tactile-interactive h-full p-5 sm:p-6 flex flex-col justify-between gap-5 transition-[transform,box-shadow,border-color] duration-200 ease-out lg:hover:-translate-y-0.5 cursor-pointer no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#155EEF]">
                          {item.eyebrow}
                        </span>
                        <ArrowUpRight
                          className="size-4 text-[#7C8496] group-hover:text-[#155EEF] transition-colors shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="font-jakarta text-lg font-semibold tracking-[-0.02em] text-[#0B0D12] group-hover:text-[#155EEF] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4B5262] leading-relaxed text-pretty">
                        {item.action}
                      </p>
                    </div>

                    <MetricWell
                      value={item.metricValue}
                      label={item.metricLabel}
                    />
                  </InterceptedLink>
                </motion.div>
                );
              })}
            </div>
          </section>

          {/* Academic Foundation & IELTS 8.0 Ledger */}
          <section
            id="education"
            className="scroll-mt-24 max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] space-y-6"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#155EEF]">
                Academic Foundation
              </p>
              <h2 className="font-jakarta text-[clamp(1.75rem,3vw,2.375rem)] font-semibold tracking-[-0.03em] leading-[1.14] text-[#0B0D12] mt-1">
                Education &amp; Language
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {profile.education.map((edu) => (
                <TactileCard
                  key={edu.school}
                  className="p-5 sm:p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="icon-badge-tactile flex items-center justify-center shrink-0">
                        <GraduationCap className="size-5" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="metric-tabular text-xs font-medium text-[#7C8496]">
                        {edu.period}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-jakarta text-base sm:text-lg font-semibold tracking-[-0.02em] text-[#0B0D12]">
                        {edu.school}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4B5262] mt-1">
                        {edu.degree}
                      </p>
                      <p className="text-xs text-[#7C8496] mt-0.5">{edu.note}</p>
                    </div>
                  </div>

                  <div className="rounded-[14px] bg-[#EEF0F4]/80 border border-[rgba(11,13,18,0.06)] px-3.5 py-2.5 flex items-center justify-between">
                    <span className="text-xs font-medium text-[#4B5262]">
                      {edu.scoreLabel}
                    </span>
                    <span className="metric-tabular text-base font-semibold text-[#0B0D12]">
                      {edu.scoreValue}
                    </span>
                  </div>
                </TactileCard>
              ))}

              {leadCredential && (
                <TactileCard
                  variant="obsidian"
                  className="p-5 sm:p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="size-11 rounded-[14px] bg-white/[0.1] border border-white/15 text-blue-300 flex items-center justify-center shrink-0">
                        <Award className="size-5" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white/[0.1] text-[11px] font-medium text-blue-200">
                        Verified Credential
                      </span>
                    </div>
                    <div>
                      <h3 className="font-jakarta text-base sm:text-lg font-semibold tracking-[-0.02em] text-white">
                        {leadCredential.label} · IELTS Academic
                      </h3>
                      <p className="text-xs sm:text-sm text-white/75 mt-1 leading-relaxed">
                        Bilingual campaign copywriting, research &amp; executive communications
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[14px] bg-white/[0.08] border border-white/12 px-3.5 py-2.5 flex items-center justify-between">
                    <span className="text-xs font-medium text-white/75">
                      Overall Band
                    </span>
                    <span className="metric-tabular text-lg font-semibold text-white">
                      {leadCredential.value}
                    </span>
                  </div>
                </TactileCard>
              )}
            </div>
          </section>
        </div>

        {/* 7. EXECUTIVE CONTACT BANNER & SINGLE-LINE FOOTER */}
        <footer
          id="contact"
          className="scroll-mt-24 max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] pt-14 sm:pt-20 pb-10 space-y-6"
        >
          <div className="surface-cobalt-fluid relative overflow-hidden p-7 sm:p-10 text-white">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <p className="text-xs font-medium uppercase tracking-[0.06em] text-blue-200">
                  Get in Touch
                </p>
                <h2 className="font-jakarta text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-white text-balance">
                  Open to marketing, employer branding &amp; campaign opportunities.
                </h2>
                <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-blue-100/85 pt-1">
                  <MapPin className="size-4 shrink-0" aria-hidden="true" />
                  <span>{profile.contact.address}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <PillButton
                  variant="white"
                  href={`mailto:${profile.contact.email}`}
                  onIntercept={() => onCopy(profile.contact.email, 'Email', 'email')}
                >
                  <Mail className="size-4 text-[#155EEF]" aria-hidden="true" />
                  <span>{profile.contact.email}</span>
                  {copiedKey === 'email' ? (
                    <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5 text-[#7C8496]" aria-hidden="true" />
                  )}
                </PillButton>

                <PillButton
                  variant="glass-dark"
                  onClick={() => onCopy(profile.contact.phone, 'Phone', 'phone')}
                >
                  <Phone className="size-4 text-blue-200" aria-hidden="true" />
                  <span className="metric-tabular">{profile.contact.phone}</span>
                  {copiedKey === 'phone' && (
                    <Check className="size-3.5 text-emerald-300" aria-hidden="true" />
                  )}
                </PillButton>

                <a
                  href={profile.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] py-2.5 rounded-full bg-white/[0.12] hover:bg-white/[0.2] text-white border border-white/20 backdrop-blur-sm text-xs sm:text-sm font-semibold transition-all hover:-translate-y-[1px] active:scale-[0.97] no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Link2 className="size-4 text-blue-200" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7C8496] px-1">
            <span>© {CURRENT_YEAR} {profile.name}</span>
            <span>Business Mode · {profile.location}</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
