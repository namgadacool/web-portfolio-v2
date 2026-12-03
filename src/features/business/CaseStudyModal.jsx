import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  formatIndex,
  getImageCandidates,
  loadedImageUrls,
} from '../../lib/mediaPipeline';

const WorkplacePhotoInner = ({ candidates, alt, className = '', fallbackGradient = '' }) => {
  const [idx, setIdx] = useState(0);
  const activeSrc = candidates[idx];
  const [loaded, setLoaded] = useState(() =>
    Boolean(activeSrc && loadedImageUrls.has(activeSrc))
  );
  const imgRef = useRef(null);

  if (!activeSrc) {
    return (
      <div
        className={`w-full h-full flex items-end p-5 ${className}`}
        style={{ background: fallbackGradient || '#1D1D1F' }}
      >
        <p className="text-xs font-mono-tech uppercase tracking-widest text-white/75">
          {alt}
        </p>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={activeSrc}
      alt={alt}
      loading="eager"
      decoding="async"
      onLoad={() => {
        loadedImageUrls.add(activeSrc);
        setLoaded(true);
      }}
      onError={() => {
        if (idx < candidates.length - 1) setIdx(idx + 1);
      }}
      className={`w-full h-full object-cover transition-opacity duration-300 ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
};

const WorkplacePhoto = ({ src, alt, className = '', fallbackGradient = '' }) => {
  const candidates = getImageCandidates(src);
  return (
    <WorkplacePhotoInner
      key={src}
      candidates={candidates}
      alt={alt}
      className={className}
      fallbackGradient={fallbackGradient}
    />
  );
};

/**
 * 3-part Case Study viewer (`01 / WHO I WORK FOR`, `02 / WHAT I DID`, `03 / WHAT IS MY IMPACT`).
 * Renders as a tall bottom sheet on mobile (`94dvh`) and centered modal on desktop.
 */
export default function CaseStudyModal({
  experience,
  currentIndex,
  total,
  instant = false,
  onClose,
  onNavigate,
}) {
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const progressBarRef = useRef(null);
  const maxScrollRef = useRef(0);
  const rafIdRef = useRef(null);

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

  const isOpen = Boolean(experience);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && total > 1) onNavigate(1);
      if (e.key === 'ArrowLeft' && total > 1) onNavigate(-1);
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, total, onClose, onNavigate]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-3"
      role="dialog"
      aria-modal="true"
      aria-label={`${experience.role} at ${experience.company}`}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 transition-opacity"
      />

      <div
        className={`relative z-10 w-full max-w-[1280px] h-[94dvh] sm:h-[96dvh] flex flex-col rounded-t-[24px] sm:rounded-[24px] bg-white border border-white shadow-[0_32px_90px_rgba(15,23,42,0.28)] overflow-hidden ${
          instant ? '' : 'animate-modal-in'
        }`}
      >
        <div className="h-[3px] w-full bg-black/[0.06] shrink-0 overflow-hidden">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left will-change-transform bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9]"
            style={{ transform: 'translate3d(0,0,0) scaleX(0)' }}
          />
        </div>

        <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-3 border-b border-black/[0.06] bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#1D1D1F] text-white font-tabular-mono text-[11px] font-semibold">
              {formatIndex(currentIndex)} / {formatIndex(Math.max(total - 1, 0))}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#1D1D1F] truncate">
                {experience.company}
              </p>
              <p className="text-[11px] text-[#6E6E73] truncate">
                {experience.period}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-black/[0.06] hover:bg-black/[0.12] active:scale-[0.95] text-[#1D1D1F] flex items-center justify-center transition-all cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="modal-scroll-area flex-1 overflow-y-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-8"
        >
          <div ref={contentRef} className="max-w-[1160px] mx-auto space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className={experience.workplaceImage ? 'lg:col-span-5' : 'lg:col-span-12'}>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] mb-2">
                  {experience.subUnit}
                </p>
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F] leading-tight">
                  {experience.role}
                </h2>
                <p className="mt-3 text-sm text-[#515154] leading-relaxed">
                  {experience.previewSummary}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {experience.channels.map((ch) => (
                    <span
                      key={ch}
                      className="px-3 py-1 rounded-full bg-[#F5F5F7] border border-black/[0.06] text-xs font-medium text-[#424245]"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>

              {experience.workplaceImage && (
                <figure className="lg:col-span-7 rounded-2xl overflow-hidden border border-black/[0.07] bg-[#F5F5F7]">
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
                    <figcaption className="px-4 py-2 text-[11px] font-medium text-[#6E6E73] bg-[#FAFAFC] border-t border-black/[0.05]">
                      {experience.workplaceCaption}
                    </figcaption>
                  )}
                </figure>
              )}
            </div>

            <section className="rounded-2xl bg-[#F5F5F7] border border-black/[0.05] p-5 sm:p-6">
              <p className="font-tabular-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-2">
                01 / WHO I WORK FOR
              </p>
              <h3 className="text-lg font-semibold text-[#1D1D1F]">
                {experience.whoIWorkFor.organization}
              </h3>
              <p className="text-xs font-medium text-[#6E6E73] mt-0.5 mb-3">
                {experience.whoIWorkFor.sector}
              </p>
              <p className="text-sm text-[#424245] leading-relaxed">
                {experience.whoIWorkFor.context}
              </p>
            </section>

            <section className="space-y-4">
              <div>
                <p className="font-tabular-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-1.5">
                  02 / WHAT I DID
                </p>
                <p className="text-sm text-[#424245] leading-relaxed">
                  {experience.whatIDid.overview}
                </p>
              </div>

              <div className="space-y-3">
                {experience.whatIDid.responsibilities.map((item, idx) => (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-white border border-black/[0.07] p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 w-6 h-6 rounded-full bg-indigo-50 text-[#4F46E5] font-tabular-mono text-[11px] font-semibold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <h4 className="text-sm font-semibold text-[#1D1D1F]">
                          {item.title}
                        </h4>
                        <p className="mt-1 text-xs sm:text-sm text-[#515154] leading-relaxed">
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
                    className="px-3 py-1 rounded-full bg-indigo-50/80 text-indigo-700 text-xs font-medium"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </section>

            <section className="rounded-2xl bg-[#161619] text-white p-5 sm:p-6 space-y-5">
              <p className="font-tabular-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-300">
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
                    className="rounded-xl bg-white/[0.06] border border-white/10 p-4 flex flex-col justify-between"
                  >
                    <p className="font-tabular-mono text-xl sm:text-2xl font-bold text-white tracking-tight">
                      {metric.value}
                    </p>
                    <div className="mt-1.5">
                      <p className="text-xs font-medium text-white/85 leading-snug">
                        {metric.label}
                      </p>
                      {metric.subtext && (
                        <p className="mt-0.5 font-tabular-mono text-[10px] text-indigo-200/75 leading-snug">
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
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0"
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
          <div className="safe-bottom flex items-center justify-between px-4 sm:px-8 py-3 border-t border-black/[0.06] bg-[#FAFAFC] shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              className="inline-flex items-center gap-1.5 px-4 min-h-[44px] py-2 rounded-full bg-white hover:bg-black/[0.04] border border-black/[0.08] text-xs font-medium text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Role</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(1)}
              className="inline-flex items-center gap-1.5 px-4 min-h-[44px] py-2 rounded-full bg-[#1D1D1F] hover:bg-[#333336] text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <span>Next Role</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
