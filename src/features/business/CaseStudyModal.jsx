import React, { useEffect, useRef, useCallback, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { formatIndex } from '../../lib/mediaPipeline';
import { EDITORIAL_EASE, MODAL_BACKDROP_TRANSITION } from '../../lib/motion';
import { useModalBodyLock } from '../../lib/useModalBodyLock';
import { WorkplacePhoto } from './shared';
import { LiquidGlassSurface } from './webgl/LiquidGlassSurface';

/**
 * 3-part Case Study viewer (`01 / WHO I WORK FOR`, `02 / WHAT I DID`, `03 / WHAT IS MY IMPACT`).
 * Renders as a tall bottom sheet on mobile (`94dvh`) and a centered `24px` modal on `sm+` viewports.
 */
export default function CaseStudyModal({
  experience,
  currentIndex,
  total,
  instant = false,
  onClose,
  onNavigate,
}) {
  const prefersReduced = useReducedMotion();
  const [closingExpId, setClosingExpId] = useState(null);
  const isClosing = Boolean(experience && closingExpId === experience.id);
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const progressBarRef = useRef(null);
  const maxScrollRef = useRef(0);
  const rafIdRef = useRef(null);
  const closeTimerRef = useRef(null);

  const requestClose = useCallback(() => {
    if (instant || prefersReduced) {
      onClose();
      return;
    }
    if (closeTimerRef.current !== null) return;
    setClosingExpId(experience?.id ?? null);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onClose();
    }, 180);
  }, [experience?.id, instant, prefersReduced, onClose]);

  const syncScrollMetrics = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    maxScrollRef.current = Math.max(0, el.scrollHeight - el.clientHeight);
    if (progressBarRef.current) {
      const ratio =
        maxScrollRef.current > 0
          ? Math.min(1, Math.max(0, el.scrollTop / maxScrollRef.current))
          : 1;
      progressBarRef.current.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
    }
  }, []);

  useEffect(() => {
    if (!experience) return;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'translate3d(0,0,0) scaleX(0)';
    }
    const raf = window.requestAnimationFrame(syncScrollMetrics);
    return () => window.cancelAnimationFrame(raf);
  }, [experience, syncScrollMetrics]);

  useEffect(() => {
    if (!experience) return;
    const scroller = scrollRef.current;
    const inner = contentRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncScrollMetrics);
    ro.observe(scroller);
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [experience, syncScrollMetrics]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') requestClose();
      if (e.key === 'ArrowRight' && total > 1) onNavigate(1);
      if (e.key === 'ArrowLeft' && total > 1) onNavigate(-1);
    },
    [requestClose, onNavigate, total]
  );

  useModalBodyLock(Boolean(experience), handleKeyDown);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleScroll = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      const el = scrollRef.current;
      const bar = progressBarRef.current;
      if (!el || !bar) return;
      const max =
        maxScrollRef.current || Math.max(0, el.scrollHeight - el.clientHeight);
      const ratio = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 1;
      bar.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
    });
  }, []);

  if (!experience) return null;

  const skipMotion = Boolean(instant || prefersReduced);

  return (
    <div
      className="mode-business fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${experience.role} at ${experience.company}`}
    >
      <motion.div
        initial={skipMotion ? false : { opacity: 0 }}
        animate={{ opacity: isClosing ? 0 : 1 }}
        transition={
          skipMotion
            ? { duration: 0 }
            : isClosing
              ? { duration: 0.18, ease: 'easeOut' }
              : MODAL_BACKDROP_TRANSITION
        }
        onClick={requestClose}
        className="glass-diffuse-backdrop fixed inset-0"
      />

      <motion.div
        initial={skipMotion ? false : { opacity: 0, scale: 0.96, y: 14 }}
        animate={
          isClosing
            ? { opacity: 0, scale: 0.975, y: 10 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={
          skipMotion
            ? { duration: 0 }
            : isClosing
              ? { duration: 0.18, ease: EDITORIAL_EASE }
              : { duration: 0.26, ease: EDITORIAL_EASE }
        }
        className="relative z-10 w-full sm:max-w-[920px] lg:max-w-[960px] h-[94dvh] sm:h-[88dvh] sm:max-h-[860px] flex flex-col rounded-t-[24px] sm:rounded-[24px] bg-white border border-[rgba(11,13,18,0.08)] shadow-[0_24px_64px_-12px_rgba(15,23,42,0.22)] overflow-hidden will-change-[transform,opacity]"
      >
        <div className="h-[3px] w-full bg-[#EEF0F4] shrink-0 overflow-hidden">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left will-change-transform bg-gradient-to-r from-[#155EEF] to-[#3B82F6]"
            style={{ transform: 'translate3d(0,0,0) scaleX(0)' }}
          />
        </div>

        <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-3 border-b border-[rgba(11,13,18,0.07)] bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#111318] text-white font-tabular-mono text-[11px] font-semibold">
              {formatIndex(currentIndex)} / {formatIndex(Math.max(total - 1, 0))}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#0B0D12] truncate">
                {experience.company}
              </p>
              <p className="text-[11px] text-[#7C8496] truncate metric-tabular">
                {experience.period}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={requestClose}
            aria-label="Close case study"
            className="min-w-[44px] min-h-[44px] size-11 rounded-full bg-transparent border-0 p-0 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
          >
            <LiquidGlassSurface
              preset="crystalPill"
              radius="full"
              pad={16}
              isFloating
              fallbackClassName="bg-[#EEF0F4] hover:bg-[#E2E6ED] rounded-full"
              className="size-11 rounded-full"
              contentClassName="size-11 flex items-center justify-center text-[#0B0D12]"
            >
              <X className="w-5 h-5" />
            </LiquidGlassSurface>
          </button>
        </div>

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="modal-scroll-area flex-1 overflow-y-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-8"
        >
          <div ref={contentRef} className="max-w-[1160px] mx-auto space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div
                className={experience.workplaceImage ? 'lg:col-span-5' : 'lg:col-span-12'}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#155EEF] mb-2">
                  {experience.subUnit}
                </p>
                <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#0B0D12] leading-tight text-balance">
                  {experience.role}
                </h2>
                <p className="mt-3 text-sm text-[#4B5262] leading-relaxed text-pretty">
                  {experience.previewSummary}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {experience.channels.map((ch) => (
                    <span
                      key={ch}
                      className="px-3 py-1 rounded-full bg-[#F7F8FA] border border-[rgba(11,13,18,0.07)] text-xs font-medium text-[#4B5262]"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>

              {experience.workplaceImage && (
                <figure className="lg:col-span-7 rounded-[20px] overflow-hidden border border-[rgba(11,13,18,0.08)] bg-[#F7F8FA]">
                  <div className="w-full aspect-[16/9] overflow-hidden">
                    <WorkplacePhoto
                      src={experience.workplaceImage}
                      alt={
                        experience.workplaceCaption ||
                        `${experience.company} workplace`
                      }
                      fallbackGradient={experience.accentGlow}
                    />
                  </div>
                  {experience.workplaceCaption && (
                    <figcaption className="px-4 py-2 text-[11px] font-medium text-[#7C8496] bg-white border-t border-[rgba(11,13,18,0.06)]">
                      {experience.workplaceCaption}
                    </figcaption>
                  )}
                </figure>
              )}
            </div>

            <section className="rounded-[20px] bg-[#F7F8FA] border border-[rgba(11,13,18,0.07)] p-5 sm:p-6">
              <p className="font-tabular-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#155EEF] mb-2">
                01 / WHO I WORK FOR
              </p>
              <h3 className="text-lg font-semibold text-[#0B0D12]">
                {experience.whoIWorkFor.organization}
              </h3>
              <p className="text-xs font-medium text-[#7C8496] mt-0.5 mb-3">
                {experience.whoIWorkFor.sector}
              </p>
              <p className="text-sm text-[#4B5262] leading-relaxed text-pretty">
                {experience.whoIWorkFor.context}
              </p>
            </section>

            <section className="space-y-4">
              <div>
                <p className="font-tabular-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#155EEF] mb-1.5">
                  02 / WHAT I DID
                </p>
                <p className="text-sm text-[#4B5262] leading-relaxed text-pretty">
                  {experience.whatIDid.overview}
                </p>
              </div>

              <div className="space-y-3">
                {experience.whatIDid.responsibilities.map((item, idx) => (
                  <div
                    key={item.title}
                    className="rounded-[20px] bg-white border border-[rgba(11,13,18,0.07)] p-4 sm:p-5 shadow-[var(--shadow-tactile-sm)]"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 size-6 rounded-full bg-[rgba(21,94,239,0.08)] text-[#155EEF] font-tabular-mono text-[11px] font-semibold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <h4 className="text-sm font-semibold text-[#0B0D12]">
                          {item.title}
                        </h4>
                        <p className="mt-1 text-xs sm:text-sm text-[#4B5262] leading-relaxed text-pretty">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {experience.whatIDid.deliverables.map((d) => (
                  <span
                    key={d}
                    className="px-3 py-1 rounded-full bg-[rgba(21,94,239,0.08)] text-[#155EEF] text-xs font-medium"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </section>

            <section className="rounded-[24px] bg-[#0B1120] text-white p-5 sm:p-6 space-y-5 border border-white/10">
              <p className="font-tabular-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-300">
                03 / WHAT IS MY IMPACT
              </p>

              <div
                className={`grid gap-3 ${
                  experience.whatIsMyImpact.metrics.length >= 4
                    ? 'grid-cols-2 lg:grid-cols-4'
                    : 'grid-cols-1 sm:grid-cols-3'
                }`}
              >
                {experience.whatIsMyImpact.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-[16px] bg-white/[0.06] border border-white/10 p-4 flex flex-col justify-between"
                  >
                    <p className="font-tabular-mono text-xl sm:text-2xl font-bold text-white tracking-tight metric-tabular">
                      {metric.value}
                    </p>
                    <div className="mt-1.5">
                      <p className="text-xs font-medium text-white/85 leading-snug">
                        {metric.label}
                      </p>
                      {metric.subtext && (
                        <p className="mt-0.5 font-tabular-mono text-[10px] text-blue-200/80 leading-snug">
                          {metric.subtext}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {experience.whatIsMyImpact.highlights &&
                experience.whatIsMyImpact.highlights.length > 0 && (
                  <ul className="space-y-2.5 pt-1">
                    {experience.whatIsMyImpact.highlights.map((item) => (
                      <li
                        key={item.label}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-white/85 leading-relaxed"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0"
                        />
                        <span>
                          <strong className="font-semibold text-white">
                            {item.label}:
                          </strong>{' '}
                          {item.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

              <p className="text-xs sm:text-sm text-white/65 leading-relaxed border-t border-white/10 pt-4">
                {experience.whatIsMyImpact.qualitative}
              </p>
            </section>
          </div>
        </div>

        {total > 1 && (
          <div className="safe-bottom flex items-center justify-between px-4 sm:px-8 py-3 border-t border-[rgba(11,13,18,0.07)] bg-[#F7F8FA] shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              className="inline-flex rounded-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
            >
              <LiquidGlassSurface
                preset="crystalPill"
                radius="full"
                pad={16}
                isFloating
                fallbackClassName="bg-white border border-[rgba(11,13,18,0.09)] rounded-full"
                className="rounded-full"
                contentClassName="inline-flex items-center gap-1.5 px-4 min-h-[44px] py-2 text-xs font-medium text-[#0B0D12]"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Role</span>
              </LiquidGlassSurface>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(1)}
              className="inline-flex rounded-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF]"
            >
              <LiquidGlassSurface
                preset="crystalPrimary"
                radius="full"
                pad={16}
                isFloating
                fallbackClassName="bg-[rgba(21,94,239,0.12)] border border-[rgba(21,94,239,0.28)] text-[#0B0D12] rounded-full"
                className="rounded-full"
                contentClassName="inline-flex items-center gap-1.5 px-4 min-h-[44px] py-2 text-xs font-semibold text-[#0B0D12]"
              >
                <span>Next Role</span>
                <ChevronRight className="w-4 h-4 text-[#155EEF]" />
              </LiquidGlassSurface>
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
