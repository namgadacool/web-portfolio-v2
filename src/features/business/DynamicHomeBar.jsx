import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import { EDITORIAL_EASE, TACTILE_SPRING } from '../../lib/motion';
import { LiquidGlassSurface } from './webgl/LiquidGlassSurface';

// Navigation only. Resume & Creative live in the top bar, "Top" is the logo — no duplicates.
const HOME_BAR_SECTIONS = [
  { id: 'impact', label: 'Impact', short: 'Impact', mobile: true },
  { id: 'work', label: 'Experience', short: 'Roles', mobile: true },
  { id: 'highlights', label: 'Highlights', short: 'Highlights', mobile: false },
  { id: 'education', label: 'Education', short: 'Education', mobile: false },
  { id: 'contact', label: 'Contact', short: 'Contact', mobile: true },
];

function useIsMobile() {
  const get = () => (typeof window === 'undefined' ? false : window.innerWidth < 768);
  const [isMobile, setIsMobile] = useState(get);
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onResize = () => setIsMobile(get());
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return isMobile;
}

/**
 * Calm Dynamic Home Bar (`fixed bottom-center z-40`).
 * One crystal glass body (no nested glass sub-pills), plain text section links with a single soft
 * sliding active indicator, a copy-email icon and a collapse chevron. The glass retracts in-place via
 * the `sizeK = 240, sizeD = 23` WebGL2 spring; labels stay locked (no magnetism drift, ripple or twist).
 */
export function DynamicHomeBar({
  activeSection = 'top',
  copiedKey,
  onScrollToSection,
  onCopyEmail,
  hidden = false,
}) {
  const isMobile = useIsMobile();
  const [retracted, setRetracted] = useState(false);
  const manualOverrideUntilRef = useRef(0);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    lastScrollYRef.current = window.scrollY || 0;

    const onScroll = () => {
      const y = window.scrollY || 0;
      const delta = y - lastScrollYRef.current;
      lastScrollYRef.current = y;

      if (performance.now() < manualOverrideUntilRef.current) return;

      if (y < 90) {
        setRetracted(false);
      } else if (delta > 12 && y > 175) {
        setRetracted(true);
      } else if (delta < -11) {
        setRetracted(false);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (hidden) return null;

  const activeLabel =
    HOME_BAR_SECTIONS.find((s) => s.id === activeSection)?.label || 'Overview';

  const stageSpec = isMobile ? { width: 344, height: 48 } : { width: 584, height: 54 };
  const expandedMorph = isMobile
    ? { width: 340, height: 46, radius: 23 }
    : { width: 580, height: 52, radius: 26 };
  const retractedMorph = isMobile
    ? { width: 156, height: 34, radius: 17 }
    : { width: 168, height: 36, radius: 18 };

  const handleManualRetract = () => {
    manualOverrideUntilRef.current = performance.now() + 1400;
    setRetracted(true);
  };

  const handleManualExpand = () => {
    manualOverrideUntilRef.current = performance.now() + 1400;
    setRetracted(false);
  };

  return (
    <motion.nav
      aria-label="Dynamic home bar"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
      className="fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 pointer-events-none"
    >
      <LiquidGlassSurface
        preset="crystalBar"
        pad={38}
        isFloating
        stageSize={stageSpec}
        morphTarget={retracted ? retractedMorph : expandedMorph}
        fallbackClassName="bg-white/78 border border-[rgba(11,13,18,0.10)] shadow-[var(--shadow-dock)] backdrop-blur-xl rounded-full"
        contentClassName="flex items-center justify-center overflow-hidden"
      >
        {/* Expanded row: fixed width, centered — never reflows while the glass morphs */}
        <div
          aria-hidden={retracted || undefined}
          style={{ width: expandedMorph.width }}
          className={`shrink-0 flex items-center justify-between px-1.5 transition-opacity duration-200 ease-out ${
            retracted ? 'opacity-0 pointer-events-none select-none' : 'opacity-100'
          }`}
        >
          <div className="flex items-center">
            {HOME_BAR_SECTIONS.filter((sec) => !isMobile || sec.mobile).map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  tabIndex={retracted ? -1 : 0}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => onScrollToSection(sec.id)}
                  className={`relative inline-flex items-center justify-center px-3 min-h-[36px] rounded-full text-xs whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF] ${
                    isActive
                      ? 'font-semibold text-[#0B0D12]'
                      : 'font-medium text-[#0B0D12]/65 hover:text-[#0B0D12]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="home-bar-active"
                      transition={TACTILE_SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-white/75 shadow-[0_1px_2px_rgba(15,23,42,0.08),inset_0_0_0_1px_rgba(255,255,255,0.9)]"
                    />
                  )}
                  <span className="relative">{isMobile ? sec.short : sec.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <span aria-hidden="true" className="h-4 w-px bg-[#0B0D12]/10 mx-1" />

            <button
              type="button"
              tabIndex={retracted ? -1 : 0}
              onClick={onCopyEmail}
              aria-label="Quick copy email"
              title={copiedKey === 'email' ? 'Copied' : 'Copy email'}
              className="inline-flex items-center justify-center size-9 rounded-full cursor-pointer text-[#155EEF] transition-colors hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
            >
              {copiedKey === 'email' ? (
                <Check className="size-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <Mail className="size-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              tabIndex={retracted ? -1 : 0}
              onClick={handleManualRetract}
              aria-label="Retract home bar"
              aria-expanded={!retracted}
              className="inline-flex items-center justify-center size-9 rounded-full cursor-pointer text-[#4B5262] transition-colors hover:bg-white/60 hover:text-[#0B0D12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
            >
              <ChevronDown className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Retracted minimal pill */}
        <button
          type="button"
          onClick={handleManualExpand}
          aria-label="Expand home bar"
          aria-expanded={!retracted}
          aria-hidden={!retracted || undefined}
          tabIndex={retracted ? 0 : -1}
          className={`absolute inset-0 flex items-center justify-center gap-2 px-4 rounded-full bg-transparent border-0 cursor-pointer transition-opacity duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF] ${
            retracted ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#155EEF] shrink-0" />
          <span className="text-[11px] font-semibold tracking-[0.02em] text-[#0B0D12]/85">
            {activeLabel}
          </span>
        </button>
      </LiquidGlassSurface>
    </motion.nav>
  );
}
