import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { DynamicHomeBar } from './DynamicHomeBar';
import {
  AnimatedKpiValue,
  BusinessHeader,
  FrostedPocketCard,
  MetricPill,
  MetricTileStrip,
  PillButton,
  TactileCard,
} from './primitives';
import { InterceptedLink, WorkplacePhoto } from './shared';
import { LiquidGlassSurface } from './webgl/LiquidGlassSurface';
import { BusinessBackdropCanvas } from './webgl/sceneShapes';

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

const HERO_METRIC_TILES = [
  { value: '24.9M+', label: 'Viettel Views' },
  { value: '134', label: 'Assets Shipped' },
  { value: '4.55x', label: 'Forum Scaling' },
];

const FLAGSHIP_POCKET_HIGHLIGHTS = [
  {
    id: 'viettel-talent-2026',
    expId: 'viettel-group',
    metadata: 'Viettel Group · 2026 Pipeline',
    title: 'Viettel Talent 2026',
    metricValue: '12,000+',
    metricLabel: 'Applications',
    sheets: [
      { tag: 'Calendar', stat: 'FB & LinkedIn' },
      { tag: 'Pipeline', stat: '12,000+ Apps' },
      { tag: 'Cohort', stat: '800+ Fellows' },
    ],
  },
  {
    id: 'viettel-ai-race-2026',
    expId: 'viettel-group',
    metadata: 'Viettel Group · Innovation Challenge',
    title: 'Viettel AI Race 2026',
    metricValue: '2,863',
    metricLabel: 'Contestants · 2.23x YoY',
    sheets: [
      { tag: 'Visuals', stat: 'KV & Stage Film' },
      { tag: 'Scale', stat: '2,863 Builders' },
      { tag: 'Growth', stat: '2.23x YoY' },
    ],
  },
  {
    id: 'ftu-open-day-2025',
    expId: 'ftu-admissions',
    metadata: 'Foreign Trade University · 2025',
    title: 'Admissions & Open Day 2025',
    metricValue: '45.3K+',
    metricLabel: 'Portal Clicks',
    sheets: [
      { tag: 'Campus', stat: '1,000+ Visitors' },
      { tag: 'Traffic', stat: '45.3K+ Clicks' },
      { tag: 'Peak', stat: '90.9% May–Aug' },
    ],
  },
];

const useMediaMatch = (query) => {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? Boolean(window.matchMedia(query).matches)
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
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

const useSectionInView = (targetRef, initialWithoutObserver = true) => {
  const [inView, setInView] = useState(() =>
    typeof IntersectionObserver === 'undefined' ? initialWithoutObserver : false
  );

  useEffect(() => {
    const el = targetRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(Boolean(entry?.isIntersecting));
      },
      { rootMargin: '80px 0px', threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [targetRef]);

  return inView;
};

/**
 * Business Mode surface (`/business`) powered by the shared WebGL2 Liquid Glass engine:
 * All buttons, text boxes/cards, and the Dynamic Retractable Home Bar run real GLSL ES 3.00
 * Snell refraction, 7-band spectral dispersion, C^2 hover meniscus, and capillary ripples
 * through 1 shared WebGL2 context with 0% idle GPU/CPU.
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
  const canAnimateImpactScroll = isTabletUp && !prefersReduced;
  const canUseViewportReveal =
    !prefersReduced && typeof IntersectionObserver !== 'undefined';

  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const impactRef = useRef(null);
  const impactBannerRef = useRef(null);
  const workRef = useRef(null);
  const highlightsRef = useRef(null);
  const educationRef = useRef(null);
  const contactRef = useRef(null);
  const contactBannerRef = useRef(null);
  const bandRefs = useMemo(() => [impactBannerRef, contactBannerRef], []);
  const roleRefs = useRef([]);
  const [activeRoleIdx, setActiveRoleIdx] = useState(0);
  const [activeSection, setActiveSection] = useState('top');

  const heroInView = useSectionInView(heroRef, true);
  const impactInView = useSectionInView(impactRef, true);

  // Restrained 3-layer Hero micro-parallax (desktop >= 1024px only, <= +/-36px)
  const { scrollYProgress: heroRaw } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroSmooth = useSpring(heroRaw, SILK_SCROLL_SPRING);
  const heroBgY = useTransform(heroSmooth, [0, 1], [0, 36]);
  const heroBadgeY = useTransform(heroSmooth, [0, 1], [0, -32]);

  // Impact Banner scroll-linked expansion (tablet/desktop >= 768px)
  const { scrollYProgress: impactRaw } = useScroll({
    target: impactRef,
    offset: ['start end', 'center center'],
  });
  const impactSmooth = useSpring(impactRaw, SILK_SCROLL_SPRING);
  const impactScale = useTransform(impactSmooth, [0, 1], [0.93, 1]);
  const impactOpacity = useTransform(impactSmooth, [0, 1], [0.84, 1]);
  const impactY = useTransform(impactSmooth, [0, 1], [28, 0]);

  // Active section tracking for DynamicHomeBar
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const sectionPairs = [
      ['top', heroRef.current],
      ['impact', impactRef.current],
      ['work', workRef.current],
      ['highlights', highlightsRef.current],
      ['education', educationRef.current],
      ['contact', contactRef.current],
    ].filter(([, el]) => Boolean(el));

    if (sectionPairs.length === 0) return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-nav-section');
            if (id) setActiveSection(id);
          }
        });
      },
      { rootMargin: '-28% 0px -52% 0px', threshold: 0.01 }
    );

    sectionPairs.forEach(([, el]) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Sticky Split-Screen active role tracking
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
      { rootMargin: '-96px 0px -55% 0px', threshold: 0.01 }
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
      node.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const leadCredential = profile.credentials?.[0];
  const ftuEducation = profile.education?.[0];
  const revealY = isTabletUp ? 20 : 12;

  return (
    <div
      ref={rootRef}
      id="top"
      data-surface="business"
      className={`mode-business relative overflow-x-clip min-h-screen bg-[#F9FAFC] text-[#0B0D12] selection:bg-[#155EEF] selection:text-white ${
        isModalOpen ? 'ambient-paused' : ''
      }`}
    >
      {/* 0. SYNCHRONIZED GRADIENT SHAPES & ARCHITECTURAL DOTS (`u_scene` 1-to-1 match) */}
      <BusinessBackdropCanvas containerRef={rootRef} bandRefs={bandRefs} />

      {/* 1. TOP PILL BAR & ILLUMINATED MODE SWITCH */}
      <BusinessHeader
        profile={profile}
        onScrollToSection={scrollToSection}
        onSwitchMode={onSwitchMode}
        onOpenResume={onOpenResume}
        isSwitching={isSwitching}
      />

      <main className="relative z-10">
        {/* 2. ASYMMETRIC 2-COLUMN HERO WITH WEBGL2 LIQUID GLASS BUTTONS & SNAPSHOT CARD */}
        <section
          ref={heroRef}
          id="biz-hero"
          data-nav-section="top"
          className="scroll-mt-24 max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] pt-8 sm:pt-12 pb-14 sm:pb-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[rgba(21,94,239,0.08)] border border-[rgba(21,94,239,0.20)] text-xs font-medium text-[#155EEF]">
                <span className="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>{profile.title}</span>
              </div>

              <h1 className="font-jakarta text-[clamp(2.25rem,4.6vw,3.75rem)] font-semibold tracking-[-0.035em] leading-[1.06] text-[#0B0D12] text-balance">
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
                  variant="liquid"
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

            {/* Right (~42%): WebGL2 Executive Snapshot Text Box over Dual Luminous Orbs */}
            <div className="lg:col-span-5 relative">
              <motion.div
                aria-hidden="true"
                style={isDesktopParallax ? { y: heroBgY } : undefined}
                className={`pointer-events-none absolute -inset-2 sm:-inset-6 z-0 ${
                  isDesktopParallax ? 'will-change-transform' : ''
                }`}
              >
                <div
                  className={`ambient-cobalt-orb absolute -top-4 -left-2 size-56 rounded-full ${
                    !heroInView || isModalOpen ? 'ambient-paused' : ''
                  }`}
                  style={{
                    background: 'rgba(29, 99, 255, 0.25)',
                    filter: 'blur(54px)',
                  }}
                />
                <div
                  className={`ambient-cobalt-orb absolute -bottom-4 -right-2 size-56 rounded-full ${
                    !heroInView || isModalOpen ? 'ambient-paused' : ''
                  }`}
                  style={{
                    background: 'rgba(56, 189, 248, 0.26)',
                    filter: 'blur(54px)',
                    animationDelay: '-6s',
                  }}
                />
              </motion.div>

              <TactileCard
                variant="frame"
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

                <MetricTileStrip items={HERO_METRIC_TILES} />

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

              <motion.div
                style={isDesktopParallax ? { y: heroBadgeY } : undefined}
                className={`hidden xl:inline-flex absolute -bottom-4 right-6 z-20 ${
                  isDesktopParallax ? 'will-change-transform' : ''
                }`}
              >
                <LiquidGlassSurface
                  preset="crystalPill"
                  radius="full"
                  pad={28}
                  fallbackClassName="glass-frosted-tactile !rounded-full"
                  className="rounded-full"
                  contentClassName="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[#0B0D12] text-[11px] font-semibold metric-tabular"
                >
                  <Sparkles className="size-3.5 text-[#155EEF]" aria-hidden="true" />
                  <span>34.2M+ tracked cross-channel views</span>
                </LiquidGlassSurface>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 3. ORGANIZATION & CREDIBILITY STRIP ("WHO I WORK FOR") */}
        <section
          aria-label="Organizations and teams"
          className="border-y border-[rgba(11,13,18,0.07)] bg-white/40"
        >
          <div className="max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#7C8496] shrink-0">
              Who I Work For
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2.5">
              {PARTNER_STRIP.map((org) => (
                <div
                  key={org.name}
                  className="flex items-baseline gap-2 opacity-65 hover:opacity-100 transition-opacity"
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

        {/* 4. SIGNATURE ELECTRIC COBALT IMPACT BANNER ("WHAT IS MY IMPACT") */}
        <section
          ref={impactRef}
          id="impact"
          data-nav-section="impact"
          className="scroll-mt-24 max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] py-14 sm:py-24"
        >
          <motion.div
            ref={impactBannerRef}
            style={
              canAnimateImpactScroll
                ? { scale: impactScale, opacity: impactOpacity, y: impactY }
                : undefined
            }
            className={`surface-cobalt-fluid relative overflow-hidden p-6 sm:p-9 lg:p-11 text-white ${
              canAnimateImpactScroll ? 'will-change-transform' : ''
            }`}
          >
            <div
              aria-hidden="true"
              className={`ambient-cobalt-orb pointer-events-none absolute -top-20 -right-12 size-80 rounded-full opacity-45 ${
                !impactInView || isModalOpen ? 'ambient-paused' : ''
              }`}
              style={{
                background:
                  'radial-gradient(circle, rgba(147, 197, 253, 0.5) 0%, transparent 70%)',
              }}
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center">
              <div className="lg:col-span-5">
                <TactileCard
                  variant="banner"
                  className="p-5 sm:p-6 space-y-2.5 text-white"
                >
                  <p className="text-xs font-medium uppercase tracking-[0.06em] text-blue-200">
                    What Is My Impact
                  </p>
                  <h2 className="font-jakarta text-2xl sm:text-3xl font-semibold tracking-[-0.03em] leading-[1.15] text-white text-balance">
                    Consistent audience scale from campus to enterprise.
                  </h2>
                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed text-pretty">
                    Verified channel outcomes across Viettel Careers, FTU Office of
                    Training Management, and FTU Community Forum.
                  </p>
                </TactileCard>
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
                    <p className="text-[clamp(1.85rem,3.4vw,2.625rem)] font-semibold tracking-[-0.04em] leading-none text-white">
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
                    <p className="metric-tabular text-[11px] text-blue-100/80 leading-snug">
                      {stat.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        {/* 5. TOP-ALIGNED STICKY SPLIT-SCREEN EXPERIENCE & CAPABILITIES ("WHAT I DID") */}
        <section
          ref={workRef}
          id="work"
          data-nav-section="work"
          className="scroll-mt-24 max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] pb-16 sm:pb-24 space-y-6 sm:space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#155EEF]">
                What I Did · Work &amp; Team Contributions
              </p>
              <h2 className="font-jakarta text-[clamp(1.75rem,3vw,2.375rem)] font-semibold tracking-[-0.03em] leading-[1.14] text-[#0B0D12] mt-1">
                Selected Roles ({filteredExperiences.length})
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#4B5262] max-w-[44ch]">
              Click any experience card to inspect organization context,
              responsibilities, and verified channel impact.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Sticky WebGL2 Control Box (aligned at y=0 with right role cards) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 z-30 self-start">
              <TactileCard isFloating className="p-5 sm:p-6 space-y-4">
                {filteredExperiences.length > 0 && activeRole && (
                  <div className="hidden lg:block rounded-[16px] bg-white/55 border border-[rgba(11,13,18,0.07)] p-3.5 space-y-3">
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

                    <div className="h-[3px] w-full rounded-full bg-[#EEF0F4] overflow-hidden">
                      <motion.div
                        animate={{ scaleX: stickyProgress }}
                        transition={TACTILE_SPRING}
                        className="h-full w-full origin-left bg-[#155EEF] rounded-full"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {filteredExperiences.map((exp, idx) => {
                        const isCurrent = safeActiveIdx === idx;
                        return (
                          <button
                            key={exp.id}
                            type="button"
                            onClick={() => jumpToRoleCard(idx)}
                            className="inline-flex rounded-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
                          >
                            <LiquidGlassSurface
                              preset={isCurrent ? 'crystalPrimary' : 'crystalPill'}
                              radius="full"
                              pad={24}
                              isFloating
                              fallbackClassName={
                                isCurrent
                                  ? 'bg-[rgba(21,94,239,0.14)] border border-[rgba(21,94,239,0.28)] rounded-full'
                                  : 'bg-white border border-[rgba(11,13,18,0.08)] rounded-full'
                              }
                              className="rounded-full"
                              contentClassName={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] metric-tabular ${
                                isCurrent
                                  ? 'font-semibold text-[#0B0D12]'
                                  : 'font-medium text-[#4B5262]'
                              }`}
                            >
                              {isCurrent && (
                                <span
                                  aria-hidden="true"
                                  className="size-1.5 rounded-full bg-[#155EEF] shrink-0"
                                />
                              )}
                              <span>{formatIndex(idx)}</span>
                            </LiquidGlassSurface>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="rounded-[16px] bg-white/50 border border-[rgba(11,13,18,0.06)] p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#4B5262]">
                      Filter by capability
                    </span>
                    <div className="flex items-center gap-2">
                      {selectedTagIds.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onSetMatchMode(matchMode === 'any' ? 'all' : 'any')}
                          className="inline-flex rounded-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
                        >
                          <LiquidGlassSurface
                            preset="crystalPill"
                            radius="full"
                            pad={24}
                            isFloating
                            fallbackClassName="bg-white border border-[rgba(11,13,18,0.08)] rounded-full"
                            className="rounded-full"
                            contentClassName="px-2.5 min-h-[28px] py-1 text-[11px] font-semibold text-[#0B0D12] metric-tabular flex items-center"
                          >
                            {matchMode.toUpperCase()}
                          </LiquidGlassSurface>
                        </button>
                      )}
                      {selectedTagIds.length > 0 && (
                        <button
                          type="button"
                          onClick={onClearTags}
                          className="inline-flex rounded-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
                        >
                          <LiquidGlassSurface
                            preset="crystalPill"
                            radius="full"
                            pad={24}
                            isFloating
                            fallbackClassName="bg-white border border-[rgba(11,13,18,0.08)] rounded-full"
                            className="rounded-full"
                            contentClassName="px-2.5 min-h-[28px] py-1 text-xs font-medium text-[#4B5262] hover:text-[#155EEF] flex items-center"
                          >
                            Clear
                          </LiquidGlassSurface>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {competencyTags.map((tag) => {
                      const active = selectedTagIds.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onToggleTag(tag.id)}
                          className="inline-flex rounded-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
                        >
                          <LiquidGlassSurface
                            preset={active ? 'crystalPrimary' : 'crystalPill'}
                            radius="full"
                            pad={26}
                            isFloating
                            fallbackClassName={
                              active
                                ? 'bg-[rgba(21,94,239,0.14)] border border-[rgba(21,94,239,0.28)] text-[#0B0D12] rounded-full'
                                : 'bg-white/80 border border-[rgba(11,13,18,0.08)] text-[#4B5262] rounded-full'
                            }
                            className="rounded-full"
                            contentClassName={`px-3.5 min-h-[36px] py-1.5 text-xs flex items-center gap-1.5 ${
                              active
                                ? 'font-semibold text-[#0B0D12]'
                                : 'font-medium text-[#0B0D12]/80 hover:text-[#0B0D12]'
                            }`}
                          >
                            {active && (
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-[#155EEF] shadow-[0_0_7px_rgba(29,99,255,0.75)] shrink-0"
                              />
                            )}
                            <span>{tag.label}</span>
                          </LiquidGlassSurface>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </TactileCard>
            </div>

            {/* Right Scrolling WebGL2 Role Cards */}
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
                      className="group scroll-mt-24 block cursor-pointer no-underline text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF] rounded-[24px]"
                    >
                      <LiquidGlassSurface
                        preset="cardCrystal"
                        radius={24}
                        pad={32}
                        isCard
                        fallbackClassName="surface-card-solid surface-tactile-interactive"
                        className="rounded-[24px] transition-transform duration-200 ease-out lg:group-hover:-translate-y-0.5"
                        contentClassName="p-5 sm:p-6"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="flex items-start gap-3.5 min-w-0">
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
                          </div>

                          <span className="shrink-0 self-start px-2.5 py-1 rounded-full bg-[#EEF0F4] text-[#4B5262] metric-tabular text-[11px] font-medium">
                            {formatIndex(idx)} · {exp.period}
                          </span>
                        </div>

                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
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
                        </div>

                        <div className="mt-4 pt-4 border-t border-[rgba(11,13,18,0.07)] flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            {topMetrics.map((metric) => (
                              <MetricPill
                                key={metric.label}
                                value={metric.value}
                                label={metric.label}
                                tone="cobalt"
                              />
                            ))}
                          </div>

                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#155EEF] shrink-0">
                            <span>View breakdown</span>
                            <ArrowUpRight
                              className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </LiquidGlassSurface>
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

        {/* 6. LAYERED FROSTED FOLDER-POCKET BENTO GRID & ACADEMIC LEDGER */}
        <div className="bg-white/25 border-t border-[rgba(11,13,18,0.06)] py-16 sm:py-24 space-y-16 sm:space-y-20">
          <section
            ref={highlightsRef}
            id="highlights"
            data-nav-section="highlights"
            className="scroll-mt-24 max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#155EEF]">
                  Selected Work · Case Highlights
                </p>
                <h2 className="font-jakarta text-[clamp(1.75rem,3vw,2.375rem)] font-semibold tracking-[-0.03em] leading-[1.14] text-[#0B0D12] mt-1">
                  Key Program Highlights
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#7C8496]">
                Hover any folder pocket to preview campaign layers; click for full breakdown
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {FLAGSHIP_POCKET_HIGHLIGHTS.map((item, idx) => (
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
                  <FrostedPocketCard
                    href={`/business?exp=${item.expId}`}
                    onPointerEnter={preloadCaseStudy}
                    onIntercept={() => onOpenExperience(item.expId)}
                    title={item.title}
                    metadata={item.metadata}
                    metricValue={item.metricValue}
                    metricLabel={item.metricLabel}
                    sheets={item.sheets}
                  />
                </motion.div>
              ))}
            </div>
          </section>

          <section
            ref={educationRef}
            id="education"
            data-nav-section="education"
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
                  className="p-5 sm:p-6 flex flex-col justify-between gap-5 h-full"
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

                  <div className="rounded-[16px] bg-[#EEF0F4]/80 border border-[rgba(11,13,18,0.06)] px-3.5 py-2.5 flex items-center justify-between">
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
                  className="p-5 sm:p-6 flex flex-col justify-between gap-5 h-full text-white"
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

                  <div className="rounded-[16px] bg-white/[0.08] border border-white/12 px-3.5 py-2.5 flex items-center justify-between">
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
          ref={contactRef}
          id="contact"
          data-nav-section="contact"
          className="scroll-mt-24 max-w-[1160px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)] pt-14 sm:pt-20 pb-24 space-y-6"
        >
          <div
            ref={contactBannerRef}
            className="surface-cobalt-fluid relative overflow-hidden p-7 sm:p-10 text-white"
          >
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
                  <Mail className="size-4 text-cyan-200" aria-hidden="true" />
                  <span>{profile.contact.email}</span>
                  {copiedKey === 'email' ? (
                    <Check className="size-3.5 text-emerald-300" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5 text-blue-100/85" aria-hidden="true" />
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

                <PillButton
                  variant="glass-dark"
                  href={profile.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Link2 className="size-4 text-blue-200" aria-hidden="true" />
                  <span>LinkedIn</span>
                </PillButton>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7C8496] px-1">
            <span>© {CURRENT_YEAR} {profile.name}</span>
            <span>Business Mode · {profile.location}</span>
          </div>
        </footer>
      </main>

      {/* 8. DYNAMIC RETRACTABLE WEBGL2 LIQUID GLASS HOME BAR */}
      <DynamicHomeBar
        activeSection={activeSection}
        copiedKey={copiedKey}
        isSwitching={isSwitching}
        onScrollToSection={scrollToSection}
        onCopyEmail={() => onCopy(profile.contact.email, 'Email', 'email')}
        onOpenResume={onOpenResume}
        onSwitchMode={onSwitchMode}
        hidden={isModalOpen}
      />
    </div>
  );
}
