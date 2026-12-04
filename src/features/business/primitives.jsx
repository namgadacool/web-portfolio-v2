import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import {
  animate,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import { EDITORIAL_EASE, ISLAND_MORPH_SPRING, TACTILE_SPRING } from '../../lib/motion';
import { InterceptedLink } from './shared';

/**
 * Tactile Business Mode pill CTA or secondary trigger with concentric radius,
 * crisp Cobalt focus ring, and weighted hover/active press feedback.
 */
export function PillButton({
  variant = 'obsidian',
  size = 'md',
  href,
  onIntercept,
  onClick,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const sizeClass =
    size === 'sm'
      ? 'px-3.5 min-h-[36px] py-1.5 text-xs'
      : 'px-5 min-h-[44px] py-2.5 text-xs sm:text-sm';

  const variantClass =
    variant === 'obsidian'
      ? 'bg-[#111318] hover:bg-[#1C2029] text-white shadow-[0_8px_20px_-6px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.16)]'
      : variant === 'cobalt'
      ? 'bg-[#155EEF] hover:bg-[#1D63FF] text-white shadow-[var(--shadow-cobalt-glow)]'
      : variant === 'white'
      ? 'bg-white hover:bg-[#F8FAFC] text-[#0B0D12] shadow-[0_8px_24px_-6px_rgba(7,15,43,0.32),inset_0_1px_0_#FFFFFF]'
      : variant === 'glass-dark'
      ? 'bg-white/[0.12] hover:bg-white/[0.2] text-white border border-white/20 backdrop-blur-sm'
      : 'bg-white hover:bg-[#F7F8FA] text-[#0B0D12] border border-[rgba(11,13,18,0.12)] hover:border-[rgba(21,94,239,0.28)] shadow-[var(--shadow-tactile-sm),inset_0_1px_0_#FFFFFF]';

  const sharedClass = `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[transform,background-color,border-color,box-shadow] duration-150 ease-out hover:-translate-y-[1px] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF] cursor-pointer no-underline whitespace-nowrap ${sizeClass} ${variantClass} ${className}`;

  if (href) {
    return (
      <InterceptedLink href={href} onIntercept={onIntercept} className={sharedClass} {...rest}>
        {children}
      </InterceptedLink>
    );
  }

  return (
    <button type={type} onClick={onClick} className={sharedClass} {...rest}>
      {children}
    </button>
  );
}

/**
 * Dual-state Header-to-Island navigation dock:
 * Unscrolled sits wide across top header band; Past scrollY > 110px smoothly morphs
 * into a centered .surface-dock pill while inner items use layout="position" to avoid stretching.
 */
export function BusinessHeader({
  profile,
  onScrollToSection,
  onSwitchMode,
  onOpenResume,
  isSwitching = false,
}) {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 110;
    if (next !== isScrolled) {
      setIsScrolled(next);
    }
  });

  return (
    <header
      className={`sticky z-40 flex justify-center pointer-events-none transition-[padding] duration-200 ${
        isScrolled ? 'top-3 px-4' : 'top-0 px-0 sm:px-4 sm:pt-3'
      }`}
    >
      <motion.div
        layout
        transition={ISLAND_MORPH_SPRING}
        className={`pointer-events-auto flex items-center justify-between gap-2 sm:gap-4 ${
          isScrolled
            ? 'surface-dock px-3 sm:px-4 py-1.5 max-w-full'
            : 'w-full max-w-[1160px] rounded-none sm:rounded-[20px] bg-white/88 backdrop-blur-md border-b sm:border border-[rgba(11,13,18,0.07)] shadow-[var(--shadow-tactile-sm)] px-4 sm:px-6 py-2.5'
        }`}
      >
        <motion.button
          layout="position"
          type="button"
          onClick={() => onScrollToSection('top')}
          className="flex items-center gap-2 min-h-[36px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF] rounded-full pr-1"
        >
          <img
            src={profile.logoUrl}
            alt={profile.name}
            className="size-6 rounded-full border border-[rgba(11,13,18,0.08)] object-contain bg-white"
          />
          <span className="font-jakarta text-xs sm:text-sm font-semibold tracking-tight text-[#0B0D12] hidden sm:inline whitespace-nowrap">
            {profile.name}
          </span>
        </motion.button>

        <motion.nav
          layout="position"
          aria-label="Business Mode sections"
          className="hidden md:flex items-center gap-4 text-xs font-medium text-[#4B5262]"
        >
          {[
            ['impact', 'Impact'],
            ['work', 'Experience'],
            ['education', 'Education'],
            ['contact', 'Contact'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onScrollToSection(id)}
              className="hover:text-[#155EEF] transition-colors cursor-pointer py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF] rounded-md"
            >
              {label}
            </button>
          ))}
        </motion.nav>

        <motion.div
          layout="position"
          className="flex items-center gap-2 shrink-0"
        >
          <div
            aria-label="Mode Switcher"
            className="surface-recessed relative inline-flex items-center rounded-full p-0.5 text-[11px] font-medium"
          >
            <span className="relative z-10 px-3 py-1.5 rounded-full text-[#0B0D12] font-semibold">
              <motion.span
                layoutId="biz-mode-switch-pill"
                transition={TACTILE_SPRING}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-white shadow-[var(--shadow-tactile-sm)] -z-10"
              />
              Business
            </span>
            <InterceptedLink
              href="/portfolio"
              onIntercept={(e) => {
                if (!isSwitching) onSwitchMode(e);
              }}
              className="relative z-10 px-3 py-1.5 rounded-full text-[#4B5262] hover:text-[#0B0D12] transition-colors no-underline"
            >
              Creative
            </InterceptedLink>
          </div>

          <InterceptedLink
            href="/business?resume=1"
            onIntercept={onOpenResume}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[36px] py-1.5 rounded-full bg-[#111318] hover:bg-[#1C2029] active:scale-[0.97] text-white text-xs font-semibold shadow-[0_4px_12px_-4px_rgba(15,23,42,0.28)] transition-all no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span>Resume</span>
          </InterceptedLink>
        </motion.div>
      </motion.div>
    </header>
  );
}

/**
 * Tabular one-shot KPI count-up inside an IntersectionObserver view threshold.
 * Falls back immediately to final string when reduced motion is enabled or IO is unavailable.
 */
export function AnimatedKpiValue({
  value,
  decimals = 1,
  prefix = '',
  suffix = '',
  fallback,
  className = '',
}) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(() => fallback);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      prefersReduced ||
      hasAnimatedRef.current ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return undefined;
    }

    let controls = null;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;
        io.disconnect();
        controls = animate(0, value, {
          duration: 1.0,
          ease: EDITORIAL_EASE,
          onUpdate: (latest) => {
            const formatted =
              decimals > 0 ? latest.toFixed(decimals) : Math.round(latest).toString();
            setDisplay(`${prefix}${formatted}${suffix}`);
          },
          onComplete: () => setDisplay(fallback),
        });
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      controls?.stop?.();
    };
  }, [prefersReduced, value, decimals, prefix, suffix, fallback]);

  return (
    <span ref={ref} className={`metric-tabular ${className}`}>
      {display}
    </span>
  );
}

/**
 * Recessed tabular KPI well used inside Hero Snapshot Widget and Bento Cards.
 */
export function MetricWell({
  value,
  label,
  subtext,
  tone = 'recessed',
  className = '',
}) {
  const toneClass =
    tone === 'cobalt'
      ? 'bg-[rgba(21,94,239,0.06)] border border-[rgba(21,94,239,0.16)]'
      : 'bg-[#EEF0F4]/75 border border-[rgba(11,13,18,0.06)] shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)]';

  return (
    <div className={`rounded-[16px] p-3.5 ${toneClass} ${className}`}>
      <p className="metric-tabular text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-[#0B0D12] leading-tight">
        {value}
      </p>
      <p className="mt-1 text-xs font-medium text-[#4B5262] leading-snug">{label}</p>
      {subtext && (
        <p className="mt-0.5 metric-tabular text-[11px] font-medium text-[#7C8496] leading-snug">
          {subtext}
        </p>
      )}
    </div>
  );
}

/**
 * Modular tactile surface wrapper for Bento and Case cards (24px outer radius, crisp border).
 */
export function TactileCard({
  as = 'div',
  variant = 'solid',
  interactive = false,
  className = '',
  children,
  ...rest
}) {
  const Component = as;
  const surfaceClass =
    variant === 'glass'
      ? 'surface-tactile'
      : variant === 'obsidian'
        ? 'surface-card-obsidian'
        : 'surface-card-solid';
  const hoverClass = interactive
    ? 'surface-tactile-interactive transition-[transform,box-shadow,border-color] duration-200 ease-out lg:hover:-translate-y-0.5'
    : '';

  return (
    <Component className={`${surfaceClass} ${hoverClass} ${className}`} {...rest}>
      {children}
    </Component>
  );
}
