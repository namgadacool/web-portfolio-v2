import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronUp, Download } from 'lucide-react';
import {
  animate,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import {
  EDITORIAL_EASE,
  POCKET_FAN_SPRING,
  TACTILE_SPRING,
} from '../../lib/motion';
import { InterceptedLink } from './shared';
import { LiquidGlassSurface } from './webgl/LiquidGlassSurface';

function useViewportTier() {
  const getTier = () => {
    if (typeof window === 'undefined') return 'desktop';
    if (window.innerWidth >= 1024) return 'desktop';
    if (window.innerWidth >= 768) return 'tablet';
    return 'mobile';
  };

  const [tier, setTier] = useState(getTier);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onResize = () => setTier(getTier());
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return tier;
}

/**
 * Pure `crystal` WebGL2 Liquid Glass Pill Button — powers every CTA and action button on `/business`.
 * Uses exact default `crystal` settings from `liquid-glass-webgl2` (`refraction: 0.86`, `depth: 26`,
 * `dispersion: 0.72`, `frost: 0.0`, `magnetism: 0.65`, `elasticity: 0.45`, `115px` outer proximity
 * meniscus, capillary wave packets, and unclipped `38px` canvas margin).
 */
export function PillButton({
  variant = 'obsidian',
  size = 'md',
  pad = 38,
  isFloating = false,
  href,
  onIntercept,
  onClick,
  type = 'button',
  target,
  rel,
  className = '',
  children,
  ...rest
}) {
  const sizeClass =
    size === 'sm'
      ? 'px-3.5 min-h-[36px] py-1.5 text-xs'
      : 'px-5 min-h-[44px] py-2.5 text-xs sm:text-sm';

  const presetMap = {
    obsidian: 'crystalPrimary',
    cobalt: 'crystalPrimary',
    liquid: 'crystalPill',
    outline: 'crystalPill',
    white: 'pillWhiteOnDark',
    'glass-dark': 'pillOnDark',
  };

  // Clear `crystal` glass refracts the light page on standard sections (#0B0D12 ink)
  // and refracts deep Cobalt inside #contact (`white` & `glass-dark` -> crisp white ink).
  const textClassMap = {
    obsidian: 'text-[#0B0D12]',
    cobalt: 'text-[#0B0D12]',
    liquid: 'text-[#0B0D12]',
    outline: 'text-[#0B0D12]',
    white: 'text-white',
    'glass-dark': 'text-white',
  };

  const fallbackClassMap = {
    obsidian:
      'bg-white/80 hover:bg-white/95 text-[#0B0D12] border border-[rgba(21,94,239,0.28)] shadow-[var(--shadow-tactile-sm)] rounded-full backdrop-blur-md',
    cobalt:
      'bg-white/80 hover:bg-white/95 text-[#0B0D12] border border-[rgba(21,94,239,0.28)] shadow-[var(--shadow-tactile-sm)] rounded-full backdrop-blur-md',
    liquid:
      'bg-white/75 border border-[rgba(11,13,18,0.12)] shadow-[var(--shadow-tactile-sm)] rounded-full backdrop-blur-md',
    outline:
      'bg-white/75 border border-[rgba(11,13,18,0.12)] shadow-[var(--shadow-tactile-sm)] rounded-full backdrop-blur-md',
    white:
      'bg-white/22 text-white border border-white/35 shadow-[0_8px_24px_-6px_rgba(7,15,43,0.28)] rounded-full backdrop-blur-md',
    'glass-dark':
      'bg-white/[0.14] text-white border border-white/25 rounded-full backdrop-blur-md',
  };

  const preset = presetMap[variant] || 'crystalPill';
  const textClass = textClassMap[variant] || 'text-[#0B0D12]';
  const fallbackClass = fallbackClassMap[variant] || fallbackClassMap.outline;
  const showPrimaryDot = variant === 'obsidian' || variant === 'cobalt';

  const glassBody = (
    <LiquidGlassSurface
      preset={preset}
      radius="full"
      pad={pad}
      isFloating={isFloating}
      fallbackClassName={fallbackClass}
      className={`inline-flex items-center justify-center rounded-full select-none ${className}`}
      contentClassName={`inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap ${sizeClass} ${textClass}`}
    >
      {showPrimaryDot && (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-[#155EEF] shadow-[0_0_8px_rgba(29,99,255,0.65)] shrink-0"
        />
      )}
      {children}
    </LiquidGlassSurface>
  );

  if (href && target === '_blank') {
    return (
      <a
        href={href}
        target={target}
        rel={rel || 'noopener noreferrer'}
        className="inline-flex rounded-full no-underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
        {...rest}
      >
        {glassBody}
      </a>
    );
  }

  if (href) {
    return (
      <InterceptedLink
        href={href}
        onIntercept={onIntercept}
        className="inline-flex rounded-full no-underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
        {...rest}
      >
        {glassBody}
      </InterceptedLink>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className="inline-flex rounded-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
      {...rest}
    >
      {glassBody}
    </button>
  );
}

/**
 * Illuminated Frosted Mode Switch (`Business` <-> `Creative`).
 * Deep Obsidian recessed track + concentrated Electric Cobalt glow core (`mode-switch-glow`)
 * shining through a sliding frosted lens cap (`mode-switch-thumb`).
 */
export function IlluminatedModeSwitch({ onSwitchMode, isSwitching = false }) {
  return (
    <div
      aria-label="Mode Switcher"
      className="surface-switch-obsidian relative inline-flex items-center p-1 text-[11px] font-medium select-none"
    >
      <span className="relative z-10 inline-flex items-center justify-center px-3 py-1.5 rounded-full text-white font-semibold tracking-[-0.01em]">
        <motion.span
          layoutId="mode-switch-glow"
          transition={TACTILE_SPRING}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-0.5 inset-y-0 rounded-full -z-20"
          style={{
            background:
              'radial-gradient(68% 95% at 50% 58%, rgba(29, 99, 255, 0.95) 0%, rgba(56, 189, 248, 0.65) 54%, transparent 100%)',
            filter: 'blur(5px)',
          }}
        />
        <motion.span
          layoutId="mode-switch-thumb"
          transition={TACTILE_SPRING}
          aria-hidden="true"
          className="surface-switch-lens pointer-events-none absolute inset-0 rounded-full -z-10"
        />
        Business
      </span>

      <InterceptedLink
        href="/portfolio"
        onIntercept={(e) => {
          if (!isSwitching) onSwitchMode(e);
        }}
        className="relative z-10 inline-flex items-center justify-center px-3 py-1.5 rounded-full text-white/75 hover:text-white transition-colors no-underline font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
      >
        Creative
      </InterceptedLink>
    </div>
  );
}

/**
 * Calm Pill-Shaped Top Bar (`BusinessHeader`).
 * Only 3 things: identity (left), Business | Creative switch + Resume (right).
 * Section navigation lives exclusively in the bottom `DynamicHomeBar`, so nothing is duplicated.
 * The crystal glass body retracts in-place via the `sizeK = 240, sizeD = 23` WebGL2 spring while
 * labels stay locked (no magnetic drift, no ripple, no twist).
 */
export function BusinessHeader({
  profile,
  onScrollToSection,
  onSwitchMode,
  onOpenResume,
  isSwitching = false,
}) {
  const { scrollY } = useScroll();
  const tier = useViewportTier();
  const [retracted, setRetracted] = useState(false);
  const manualUntilRef = useRef(0);
  const lastYRef = useRef(0);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const delta = latest - lastYRef.current;
    lastYRef.current = latest;

    if (performance.now() < manualUntilRef.current) return;

    if (latest < 90) {
      setRetracted(false);
    } else if (delta > 11 && latest > 165) {
      setRetracted(true);
    } else if (delta < -10) {
      setRetracted(false);
    }
  });

  const isMobile = tier === 'mobile';
  const stageSpec = isMobile ? { width: 352, height: 50 } : { width: 520, height: 54 };
  const expandedMorph = isMobile
    ? { width: 348, height: 48, radius: 24 }
    : { width: 516, height: 52, radius: 26 };
  const retractedMorph = isMobile
    ? { width: 176, height: 38, radius: 19 }
    : { width: 204, height: 40, radius: 20 };

  const handleExpand = () => {
    manualUntilRef.current = performance.now() + 1400;
    setRetracted(false);
  };

  return (
    <header className="sticky top-0 z-40 flex justify-center px-3 pt-3 pointer-events-none">
      <LiquidGlassSurface
        preset="crystalBar"
        pad={38}
        isFloating
        stageSize={stageSpec}
        morphTarget={retracted ? retractedMorph : expandedMorph}
        fallbackClassName="bg-white/75 border border-[rgba(11,13,18,0.10)] shadow-[var(--shadow-dock)] backdrop-blur-xl rounded-full"
        contentClassName="flex items-center justify-center overflow-hidden"
      >
        {/* Expanded row: fixed intrinsic width, centered — never reflows while the glass morphs */}
        <div
          aria-hidden={retracted || undefined}
          style={{ width: expandedMorph.width }}
          className={`shrink-0 flex items-center justify-between pl-2 pr-1.5 transition-opacity duration-200 ease-out ${
            retracted ? 'opacity-0 pointer-events-none select-none' : 'opacity-100'
          }`}
        >
          <button
            type="button"
            tabIndex={retracted ? -1 : 0}
            onClick={() => onScrollToSection('top')}
            className="inline-flex items-center gap-2 min-h-[36px] pl-1 pr-2.5 rounded-full cursor-pointer transition-colors hover:bg-white/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
          >
            <img
              src={profile.logoUrl}
              alt={profile.name}
              className="size-7 rounded-full border border-[rgba(11,13,18,0.08)] object-contain bg-white"
            />
            <span className="font-jakarta text-[13px] font-semibold tracking-tight text-[#0B0D12] hidden sm:inline whitespace-nowrap">
              {profile.name}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <IlluminatedModeSwitch onSwitchMode={onSwitchMode} isSwitching={isSwitching} />

            <InterceptedLink
              href="/business?resume=1"
              tabIndex={retracted ? -1 : 0}
              onIntercept={onOpenResume}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full no-underline text-xs font-semibold text-[#0B0D12] transition-colors hover:bg-white/55 hover:text-[#155EEF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
            >
              <Download className="size-3.5 text-[#155EEF]" aria-hidden="true" />
              <span className="hidden sm:inline">Resume</span>
            </InterceptedLink>
          </div>
        </div>

        {/* Retracted compact pill */}
        <button
          type="button"
          aria-label="Expand top bar"
          aria-hidden={!retracted || undefined}
          tabIndex={retracted ? 0 : -1}
          onClick={handleExpand}
          className={`absolute inset-0 flex items-center justify-center gap-2 px-3.5 rounded-full bg-transparent border-0 cursor-pointer transition-opacity duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF] ${
            retracted ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <img
            src={profile.logoUrl}
            alt=""
            aria-hidden="true"
            className="size-5 rounded-full border border-[rgba(11,13,18,0.08)] object-contain bg-white shrink-0"
          />
          <span className="font-jakarta text-xs font-semibold tracking-tight text-[#0B0D12] truncate">
            {profile.name}
          </span>
          <ChevronUp className="size-3.5 text-[#4B5262] rotate-180 shrink-0" aria-hidden="true" />
        </button>
      </LiquidGlassSurface>
    </header>
  );
}

/**
 * One-shot tabular-nums KPI count-up triggered when entering the viewport.
 */
export function AnimatedKpiValue({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  fallback,
}) {
  const prefersReduced = useReducedMotion();
  const nodeRef = useRef(null);
  const hasAnimatedRef = useRef(false);
  const [display, setDisplay] = useState(
    () => fallback || `${prefix}${Number(value).toFixed(decimals)}${suffix}`
  );

  useEffect(() => {
    const el = nodeRef.current;
    if (
      prefersReduced ||
      hasAnimatedRef.current ||
      !el ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return undefined;
    }

    let controls = null;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;
        io.disconnect();
        controls = animate(0, value, {
          duration: 1.05,
          ease: EDITORIAL_EASE,
          onUpdate(latest) {
            setDisplay(`${prefix}${latest.toFixed(decimals)}${suffix}`);
          },
          onComplete() {
            setDisplay(
              fallback || `${prefix}${Number(value).toFixed(decimals)}${suffix}`
            );
          },
        });
      },
      { threshold: 0.45 }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      if (controls) controls.stop();
    };
  }, [value, decimals, prefix, suffix, fallback, prefersReduced]);

  return (
    <span ref={nodeRef} className="metric-tabular">
      {display}
    </span>
  );
}

/**
 * Luminous Crystal Metric Tile Strip powered by WebGL2 `tileCrystal` optical tiles
 * over a shared Electric Cobalt -> Ice Cyan radial wash.
 */
export function MetricTileStrip({ items }) {
  return (
    <div className="relative rounded-[20px] p-1.5 bg-[#EEF2F9]/55 border border-[rgba(11,13,18,0.05)] overflow-visible">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[20px] overflow-hidden z-0"
      >
        <div
          className="absolute -inset-3 opacity-85"
          style={{
            background:
              'radial-gradient(58% 90% at 22% 55%, rgba(29, 99, 255, 0.34) 0%, transparent 68%), radial-gradient(56% 90% at 78% 45%, rgba(56, 189, 248, 0.34) 0%, rgba(129, 140, 248, 0.16) 55%, transparent 78%)',
            filter: 'blur(14px)',
          }}
        />
      </div>

      <div className="relative z-10 grid grid-cols-3 gap-2">
        {items.map((item) => (
          <LiquidGlassSurface
            key={item.label}
            preset="tileCrystal"
            radius={16}
            pad={24}
            isCard
            fallbackClassName="glass-frosted-tactile !rounded-[16px]"
            className="rounded-[16px]"
            contentClassName="p-3 sm:p-3.5"
          >
            <p className="metric-tabular text-lg sm:text-2xl font-semibold tracking-[-0.03em] text-[#0B0D12] leading-tight">
              {item.value}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs font-medium text-[#374151] leading-snug">
              {item.label}
            </p>
          </LiquidGlassSurface>
        ))}
      </div>
    </div>
  );
}

/**
 * Compact tabular Metric Pill (`rounded-full`) for cards and pocket lips.
 */
export function MetricPill({ value, label, tone = 'cobalt' }) {
  const toneClass =
    tone === 'cobalt'
      ? 'bg-[rgba(21,94,239,0.10)] border border-[rgba(21,94,239,0.20)] text-[#0B35B8]'
      : 'bg-[#EEF0F4]/90 border border-[rgba(11,13,18,0.07)] text-[#4B5262]';

  return (
    <span
      className={`inline-flex items-baseline gap-1.5 px-3 py-1 rounded-full text-xs ${toneClass}`}
    >
      <strong className="metric-tabular font-semibold text-[#0B0D12]">
        {value}
      </strong>
      <span className="truncate max-w-[148px] font-medium">{label}</span>
    </span>
  );
}

/**
 * Layered Frosted Folder-Pocket Card with an unclipped WebGL2 `cardCrystal` refractive front pocket lip
 * (`z-20`) over 3 colorful tucked preview mini-sheets (`POCKET_FAN_SPRING`).
 */
export function FrostedPocketCard({
  href,
  onPointerEnter,
  onIntercept,
  title,
  metadata,
  metricValue,
  metricLabel,
  sheets = [],
}) {
  const prefersReduced = useReducedMotion();
  const [isFanned, setIsFanned] = useState(false);

  const s0 = sheets[0] || { tag: 'Brief', stat: 'Wave 01' };
  const s1 = sheets[1] || { tag: 'Scale', stat: metricValue };
  const s2 = sheets[2] || { tag: 'Reach', stat: 'Verified' };

  return (
    <InterceptedLink
      href={href}
      onPointerEnter={() => {
        if (onPointerEnter) onPointerEnter();
      }}
      onMouseEnter={() => setIsFanned(true)}
      onMouseLeave={() => setIsFanned(false)}
      onFocus={() => setIsFanned(true)}
      onBlur={() => setIsFanned(false)}
      onIntercept={onIntercept}
      className="group block h-full cursor-pointer no-underline text-left rounded-[24px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
    >
      <div className="surface-pocket-shell h-full min-h-[272px] flex flex-col justify-end pt-24 transition-[transform,box-shadow,border-color] duration-200 ease-out lg:group-hover:-translate-y-0.5">
        {/* Inner clipped pocket bay for glow + 3 tucked sheets (leaves front WebGL2 lip 100% unclipped) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[24px] overflow-hidden z-10"
        >
          <div
            className="absolute inset-x-0 top-0 h-32"
            style={{
              background:
                'radial-gradient(75% 95% at 50% 25%, rgba(29, 99, 255, 0.16) 0%, rgba(56, 189, 248, 0.14) 48%, transparent 100%)',
            }}
          />

          <div className="absolute inset-x-4 top-3.5 h-28 overflow-hidden">
            <motion.div
              animate={
                !prefersReduced && isFanned
                  ? { y: -8, rotate: -4 }
                  : { y: 4, rotate: -2 }
              }
              transition={POCKET_FAN_SPRING}
              className="absolute left-1 top-3 w-[44%] h-32 rounded-t-[14px] bg-white border border-[rgba(15,23,42,0.08)] shadow-[0_8px_20px_-6px_rgba(15,23,42,0.12)] p-2.5 space-y-1.5 origin-bottom-left"
            >
              <span className="inline-block px-2 py-0.5 rounded-full bg-[#EEF0F4] text-[9px] font-semibold text-[#4B5262] uppercase tracking-wider">
                {s0.tag}
              </span>
              <p className="metric-tabular text-[11px] font-semibold text-[#0B0D12] truncate">
                {s0.stat}
              </p>
              <div className="space-y-1 pt-0.5">
                <div className="h-1.5 w-4/5 rounded-full bg-slate-200/90" />
                <div className="h-1.5 w-3/5 rounded-full bg-slate-100" />
              </div>
            </motion.div>

            <motion.div
              animate={
                !prefersReduced && isFanned
                  ? { y: -10, rotate: 4 }
                  : { y: 5, rotate: 2.2 }
              }
              transition={POCKET_FAN_SPRING}
              className="absolute right-1 top-3.5 w-[44%] h-32 rounded-t-[14px] border border-white/40 shadow-[0_8px_20px_-6px_rgba(21,94,239,0.22)] p-2.5 space-y-1.5 origin-bottom-right text-white"
              style={{
                background:
                  'linear-gradient(155deg, #38BDF8 0%, #60A5FA 55%, #818CF8 100%)',
              }}
            >
              <span className="inline-block px-2 py-0.5 rounded-full bg-white/25 text-[9px] font-semibold text-white uppercase tracking-wider">
                {s2.tag}
              </span>
              <p className="metric-tabular text-[11px] font-semibold text-white truncate">
                {s2.stat}
              </p>
              <div className="h-1.5 w-3/4 rounded-full bg-white/40" />
            </motion.div>

            <motion.div
              animate={
                !prefersReduced && isFanned
                  ? { y: -14, rotate: 0 }
                  : { y: 0, rotate: 0 }
              }
              transition={POCKET_FAN_SPRING}
              className="absolute left-[24%] top-1 w-[52%] h-36 rounded-t-[14px] border border-white/30 shadow-[0_12px_26px_-8px_rgba(11,53,184,0.42)] p-3 space-y-1.5 origin-bottom text-white"
              style={{
                background:
                  'linear-gradient(145deg, #1D63FF 0%, #155EEF 58%, #0B35B8 100%)',
              }}
            >
              <span className="inline-block px-2 py-0.5 rounded-full bg-white/20 text-[9px] font-semibold text-blue-100 uppercase tracking-wider">
                {s1.tag}
              </span>
              <p className="metric-tabular text-xs font-bold text-white truncate">
                {s1.stat}
              </p>
              <div className="space-y-1 pt-0.5">
                <div className="h-1.5 w-4/5 rounded-full bg-white/35" />
                <div className="h-1.5 w-1/2 rounded-full bg-cyan-300/55" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Front Layer (z-20): Unclipped WebGL2 Crystal Refractive Pocket Lip */}
        <LiquidGlassSurface
          preset="cardCrystal"
          radius={20}
          pad={32}
          isCard
          fallbackClassName="glass-frosted-tactile !rounded-t-[20px] !rounded-b-[23px] border-t border-white/95"
          className="relative z-20 rounded-t-[20px] rounded-b-[23px]"
          contentClassName="p-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-1">
            <p className="metric-tabular text-xs font-medium text-[#4B5262] truncate">
              {metadata}
            </p>
            <h3 className="font-jakarta text-lg font-semibold tracking-[-0.02em] text-[#0B0D12] group-hover:text-[#155EEF] transition-colors leading-snug">
              {title}
            </h3>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <MetricPill value={metricValue} label={metricLabel} tone="cobalt" />

            <span
              aria-hidden="true"
              className="glass-circle-nested size-8 flex items-center justify-center text-[#155EEF] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              <ArrowUpRight className="size-4 relative z-10" strokeWidth={2} />
            </span>
          </div>
        </LiquidGlassSurface>
      </div>
    </InterceptedLink>
  );
}

/**
 * WebGL2 Crystal Card / Text Box wrapper (`24px` outer radius, `pad = 32px`).
 * Powers Hero Snapshot, #work sticky filter card, #education cards, and empty states.
 */
export function TactileCard({
  as = 'div',
  variant = 'solid',
  interactive = false,
  isFloating = false,
  className = '',
  children,
  ...rest
}) {
  const preset =
    variant === 'obsidian'
      ? 'cardObsidian'
      : variant === 'banner'
        ? 'bannerAnchor'
        : 'cardCrystal';

  const fallbackClass =
    variant === 'glass'
      ? 'glass-frosted-tactile'
      : variant === 'frame'
        ? 'surface-frosted-frame'
        : variant === 'obsidian'
          ? 'surface-card-obsidian'
          : variant === 'banner'
            ? 'surface-banner-anchor'
            : 'surface-card-solid';

  const hoverClass = interactive
    ? 'transition-transform duration-200 ease-out lg:hover:-translate-y-0.5'
    : '';

  return (
    <LiquidGlassSurface
      as={as}
      preset={preset}
      radius={variant === 'banner' ? 20 : 24}
      pad={32}
      isCard
      isFloating={isFloating}
      fallbackClassName={fallbackClass}
      className={`${variant === 'banner' ? 'rounded-[20px]' : 'rounded-[24px]'} ${hoverClass}`}
      contentClassName={className}
      {...rest}
    >
      {children}
    </LiquidGlassSurface>
  );
}
