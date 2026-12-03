import React, { useState, useEffect, useRef, useMemo, useCallback, lazy, Suspense } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Layers,
  Maximize2,
  X,
} from 'lucide-react';
import { formatIndex, preloadProjectImages } from '../../lib/mediaPipeline';
import { useModalBodyLock } from '../../lib/useModalBodyLock';
import { DesignAssetImage, DesignVideoCard } from './creativeShared';
import {
  DesignPdfDeckCard,
  FacebookMockupShowcase,
  ItemShowcaseStage,
  NarrativeKVStage,
} from './stages/CreativeStages';

const MediaViewerModal = lazy(() => import('./MediaViewerModal'));

export default function CreativeProjectModal({
  project,
  projectIndex,
  totalProjects,
  instant = false,
  onClose,
  onNavigateProject,
  onCopyColor,
}) {
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const progressBarRef = useRef(null);
  const maxScrollRef = useRef(0);
  const rafIdRef = useRef(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [activePdfState, setActivePdfState] = useState(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState(null);
  const [previewInteractive, setPreviewInteractive] = useState(() => !instant);
  const [chaptersReady, setChaptersReady] = useState(false);

  const allImageAssets = useMemo(() => {
    if (!project) return [];
    const list = [];
    project.chapters.forEach((chapter) => {
      chapter.assets.forEach((asset) => {
        if (asset.type !== 'pdf' && asset.type !== 'video') {
          list.push({
            ...asset,
            chapterTitle: `${chapter.index} // ${chapter.title}`,
          });
        }
      });
    });
    return list;
  }, [project]);

  const allVideoAssets = useMemo(() => {
    if (!project) return [];
    const list = [];
    project.chapters.forEach((chapter) => {
      chapter.assets.forEach((asset) => {
        if (asset.type === 'video') {
          list.push({
            ...asset,
            chapterTitle: `${chapter.index} // ${chapter.title}`,
          });
        }
      });
    });
    return list;
  }, [project]);

  const totalAssetsCount = useMemo(() => {
    if (!project) return 0;
    return project.chapters.reduce((sum, ch) => sum + ch.assets.length, 0);
  }, [project]);

  const applyScrollProgress = useCallback((scrollTop, maxScroll) => {
    const bar = progressBarRef.current;
    if (!bar) return;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 1;
    bar.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
  }, []);

  const syncScrollMetrics = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    maxScrollRef.current = Math.max(0, el.scrollHeight - el.clientHeight);
    applyScrollProgress(el.scrollTop, maxScrollRef.current);
  }, [applyScrollProgress]);

  useEffect(() => {
    if (!project) return undefined;
    if (!instant) {
      setPreviewInteractive(true);
      return undefined;
    }
    setPreviewInteractive(false);
    const activate = () => setPreviewInteractive(true);
    const isFinePointerDesktop =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const desktopTimer = isFinePointerDesktop
      ? window.setTimeout(activate, 350)
      : null;

    window.addEventListener('touchstart', activate, { passive: true, once: true });
    window.addEventListener('pointerdown', activate, { passive: true, once: true });
    window.addEventListener('wheel', activate, { passive: true, once: true });
    window.addEventListener('keydown', activate, { passive: true, once: true });
    const scroller = scrollRef.current;
    if (scroller) {
      scroller.addEventListener('scroll', activate, { passive: true, once: true });
    }
    return () => {
      if (desktopTimer) clearTimeout(desktopTimer);
      window.removeEventListener('touchstart', activate);
      window.removeEventListener('pointerdown', activate);
      window.removeEventListener('wheel', activate);
      window.removeEventListener('keydown', activate);
      if (scroller) scroller.removeEventListener('scroll', activate);
    };
  }, [project?.id, instant]);

  useEffect(() => {
    if (!project) return undefined;
    setLightboxIndex(null);
    setActivePdfState(null);
    setActiveVideoIndex(null);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'translate3d(0,0,0) scaleX(0)';
    }
    const rafId = window.requestAnimationFrame(syncScrollMetrics);
    if (!previewInteractive) {
      setChaptersReady(false);
      return () => {
        window.cancelAnimationFrame(rafId);
      };
    }
    setChaptersReady(false);
    const mountTimer = setTimeout(
      () => {
        setChaptersReady(true);
        preloadProjectImages(project);
      },
      instant ? 16 : 32
    );
    return () => {
      window.cancelAnimationFrame(rafId);
      clearTimeout(mountTimer);
    };
  }, [project?.id, instant, previewInteractive, syncScrollMetrics]);

  useEffect(() => {
    if (!project || !previewInteractive) return undefined;
    const scroller = scrollRef.current;
    const inner = contentRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(syncScrollMetrics);
    ro.observe(scroller);
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [project?.id, previewInteractive, syncScrollMetrics]);

  const isChildOverlayOpen =
    lightboxIndex !== null || activePdfState !== null || activeVideoIndex !== null;

  const handleEscape = useCallback(
    (e) => {
      if (isChildOverlayOpen) return;
      if (e.key === 'Escape') onClose();
    },
    [isChildOverlayOpen, onClose]
  );

  useModalBodyLock(Boolean(project), handleEscape);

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
      if (!el) return;
      const max = maxScrollRef.current || Math.max(0, el.scrollHeight - el.clientHeight);
      applyScrollProgress(el.scrollTop, max);
    });
  }, [applyScrollProgress]);

  if (!project) return null;

  const openAssetInLightbox = (src) => {
    const idx = allImageAssets.findIndex((a) => a.src === src);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const navigateLightbox = (delta) => {
    setLightboxIndex((prev) => {
      if (prev === null || allImageAssets.length <= 1) return prev;
      return (prev + delta + allImageAssets.length) % allImageAssets.length;
    });
  };

  const openVideoInCinema = (videoId) => {
    const idx = allVideoAssets.findIndex((v) => v.id === videoId);
    if (idx >= 0) setActiveVideoIndex(idx);
  };

  const navigateProjectVideo = (delta) => {
    setActiveVideoIndex((prev) => {
      if (prev === null || allVideoAssets.length <= 1) return prev;
      return (prev + delta + allVideoAssets.length) % allVideoAssets.length;
    });
  };

  let activeMedia = null;
  if (lightboxIndex !== null) {
    activeMedia = {
      kind: 'image',
      assets: allImageAssets,
      currentIndex: lightboxIndex,
      project,
      onNavigate: navigateLightbox,
    };
  } else if (activePdfState !== null) {
    activeMedia = {
      kind: 'pdf',
      docState: activePdfState,
      project,
    };
  } else if (activeVideoIndex !== null) {
    activeMedia = {
      kind: 'video',
      videos: allVideoAssets,
      currentIndex: activeVideoIndex,
      contextLabel: project.title,
      onNavigate: navigateProjectVideo,
    };
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end p-0"
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
      >
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/75 transition-opacity"
        />

        <div
          className={`relative z-10 w-full h-[94dvh] sm:h-[100dvh] flex flex-col rounded-t-[24px] sm:rounded-none bg-[#0D1017] text-[#FAF8F5] border border-[#FAF8F5]/12 shadow-[0_32px_100px_rgba(0,0,0,0.85)] overflow-hidden ${
            instant ? '' : 'animate-modal-in'
          }`}
        >
          <div className="h-[3px] w-full bg-white/10 shrink-0 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left will-change-transform"
              style={{
                transform: 'translate3d(0,0,0) scaleX(0)',
                background: `linear-gradient(90deg, ${project.accent}, ${project.accentSecondary})`,
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-3 border-b border-[#FAF8F5]/10 bg-[#151822] shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="shrink-0 px-2.5 py-1 rounded-full font-tabular-mono text-[11px] font-bold text-[#08080A]"
                style={{ backgroundColor: project.accentSecondary }}
              >
                {project.number} / {project.year}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-syne-display font-bold text-white truncate">
                  {project.title}
                </p>
                <p className="text-[11px] font-tabular-mono text-[#CBD0E0] truncate">
                  {project.client} · {totalAssetsCount} deliverables
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close creative project"
              className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="modal-scroll-area flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6"
          >
            <div ref={contentRef} className="max-w-[1180px] mx-auto space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-5">
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span
                      className="px-3 py-1 rounded-full font-tabular-mono text-[11px] font-bold text-[#08080A]"
                      style={{ backgroundColor: project.accentSecondary }}
                    >
                      {project.orgBadge}
                    </span>
                    <span className="font-tabular-mono text-[11px] text-[#CBD0E0]">
                      {project.role}
                    </span>
                  </div>

                  <h2 className="font-syne-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight text-balance">
                    {project.subtitle}
                  </h2>

                  <p className="mt-4 text-sm text-[#DDE2F0] leading-relaxed text-pretty">
                    {project.summary}
                  </p>

                  {project.deliverables && project.deliverables.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.deliverables.map((d) => (
                        <span
                          key={d}
                          className="px-2.5 py-1 rounded-full bg-[#191D28] border border-[#FAF8F5]/14 text-[11px] font-tabular-mono text-[#E8ECF8]"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  )}

                  {project.palette && (
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      <span className="font-tabular-mono text-[10px] uppercase tracking-widest text-[#949BB2] mr-1">
                        Palette
                      </span>
                      {project.palette.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => onCopyColor(hex)}
                          title={`Copy ${hex}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#191D28] hover:bg-[#222736] border border-[#FAF8F5]/15 text-[10px] font-tabular-mono text-[#FAF8F5] transition-colors cursor-pointer"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/25"
                            style={{ backgroundColor: hex }}
                          />
                          <span>{hex}</span>
                          <Copy className="w-2.5 h-2.5 opacity-65" />
                        </button>
                      ))}
                    </div>
                  )}

                  {project.metrics && project.metrics.length > 0 && (
                    <div className="mt-6 grid grid-cols-3 gap-2.5">
                      {project.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-xl bg-[#161924] border border-[#FAF8F5]/10 p-3"
                        >
                          <p className="font-syne-display text-base sm:text-lg font-extrabold text-white tracking-tight">
                            {m.value}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-[#949BB2] leading-snug">
                            {m.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <figure className="lg:col-span-7 group rounded-2xl overflow-hidden border border-white/10 bg-[#07070A]">
                  <button
                    type="button"
                    onClick={() => openAssetInLightbox(project.coverSrc)}
                    className="design-shine-surface relative w-full aspect-[16/9] block overflow-hidden cursor-pointer text-left"
                  >
                    <DesignAssetImage
                      src={project.coverSrc}
                      alt={project.coverLabel}
                      accent={project.accent}
                      accentSecondary={project.accentSecondary}
                      fit={project.coverFit || 'cover'}
                      bg={project.coverBg || '#07070A'}
                      imgClassName={project.coverImgClass || ''}
                      priority
                    />
                    <span className="pointer-events-none absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/20 font-tabular-mono text-[10px] text-white opacity-90 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200">
                      <Maximize2 className="w-3 h-3" />
                      <span>Fullscreen</span>
                    </span>
                  </button>
                  <figcaption className="px-4 py-2.5 text-[11px] font-tabular-mono text-[#CBD0E0] bg-[#151822] border-t border-[#FAF8F5]/10 flex items-center justify-between gap-2">
                    <span className="truncate">{project.coverLabel}</span>
                    <span className="text-[#949BB2] shrink-0">Click image to inspect</span>
                  </figcaption>
                </figure>
              </div>

              {!chaptersReady ? (
                <div className="space-y-6 pt-2">
                  <div className="rounded-2xl bg-[#141722] border border-[#FAF8F5]/10 p-6 space-y-3">
                    <div className="h-3 w-28 rounded-full bg-white/10 animate-pulse" />
                    <div className="h-5 w-64 rounded-full bg-white/10 animate-pulse" />
                    <div className="aspect-[16/7] w-full rounded-xl bg-white/[0.04] border border-white/5 animate-pulse" />
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  {project.chapters.map((chapter, chapterIdx) => {
                    const isNarrativeKv =
                      chapter.layout === 'narrative' || chapter.layout === 'narrative-kv';
                    const isItemShowcase = chapter.layout === 'item-showcase';
                    const isFacebookMockups = chapter.layout === 'facebook-mockups';
                    const isHoverBleed =
                      chapter.layout === 'hover-bleed' || chapter.layout === 'grid-hover-bleed';
                    const isSocialBleed =
                      chapter.layout === 'social-bleed' || chapter.layout === 'grid-social';

                    const gridColsClass =
                      chapter.layout === 'grid-3' || isSocialBleed
                        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                        : isHoverBleed
                        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4'
                        : chapter.layout === 'grid-pdf'
                        ? 'grid-cols-1 gap-5'
                        : 'grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5';

                    return (
                      <section
                        key={chapter.index}
                        className="pt-8 border-t border-white/10 space-y-5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <p
                              className="font-tabular-mono text-[11px] font-bold uppercase tracking-[0.16em]"
                              style={{ color: project.accentSecondary }}
                            >
                              CHAPTER {chapter.index}
                            </p>
                            <h3 className="font-syne-display text-xl sm:text-2xl font-bold text-white mt-0.5 text-balance">
                              {chapter.title}
                            </h3>
                          </div>
                          <span className="font-tabular-mono text-[11px] text-[#949BB2] inline-flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5" />
                            <span>{chapter.assets.length} visuals</span>
                          </span>
                        </div>

                        {chapter.summary && (
                          <p className="text-xs sm:text-sm text-[#CBD0E0] max-w-3xl leading-relaxed text-pretty">
                            {chapter.summary}
                          </p>
                        )}

                        {isNarrativeKv ? (
                          <NarrativeKVStage
                            chapter={chapter}
                            project={project}
                            onInspectAsset={openAssetInLightbox}
                            isPaused={isChildOverlayOpen}
                          />
                        ) : isItemShowcase ? (
                          <ItemShowcaseStage
                            chapter={chapter}
                            project={project}
                            onInspectAsset={openAssetInLightbox}
                            isPaused={isChildOverlayOpen}
                          />
                        ) : isFacebookMockups ? (
                          <FacebookMockupShowcase
                            chapter={chapter}
                            project={project}
                            onInspectAsset={openAssetInLightbox}
                            isPaused={isChildOverlayOpen}
                          />
                        ) : (
                          <div className={`grid ${gridColsClass}`}>
                            {chapter.assets.map((asset) =>
                              asset.type === 'pdf' ? (
                                <DesignPdfDeckCard
                                  key={asset.src}
                                  asset={asset}
                                  project={project}
                                  isPaused={isChildOverlayOpen}
                                  onOpenPdf={(targetAsset, page = 1) =>
                                    setActivePdfState({ asset: targetAsset, initialPage: page })
                                  }
                                />
                              ) : asset.type === 'video' ? (
                                <DesignVideoCard
                                  key={asset.id || asset.url}
                                  video={asset}
                                  compact
                                  onPlay={() => openVideoInCinema(asset.id)}
                                />
                              ) : (
                                <figure
                                  key={asset.src}
                                  className={`${
                                    asset.span || ''
                                  } perf-card group relative rounded-2xl overflow-hidden bg-[#060609] border border-white/10 lg:hover:border-white/35 transition-all duration-300 flex flex-col`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => openAssetInLightbox(asset.src)}
                                    className={`design-shine-surface relative w-full ${
                                      asset.aspect || 'aspect-[16/10]'
                                    } overflow-hidden cursor-pointer text-left focus:outline-none flex-1`}
                                  >
                                    <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:group-hover:scale-[1.03]">
                                      <DesignAssetImage
                                        src={asset.src}
                                        alt={asset.title}
                                        accent={project.accent}
                                        accentSecondary={project.accentSecondary}
                                        fit={asset.fit || 'cover'}
                                        bg={asset.bg || '#000000'}
                                        stageBg={asset.stageBg || ''}
                                        floatMotion={Boolean(asset.floatMotion)}
                                        imgClassName={asset.imgClassName || ''}
                                        eager={chapterIdx === 0}
                                      />
                                    </div>

                                    {asset.creditBadge && (
                                      <span
                                        className={`absolute top-3 left-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-tabular-mono text-[10px] font-bold tracking-wide shadow-lg ${
                                          asset.creditHighlight
                                            ? 'text-[#08080A]'
                                            : 'bg-[#09090E]/82 border border-white/20 text-white/90'
                                        }`}
                                        style={
                                          asset.creditHighlight
                                            ? {
                                                backgroundColor:
                                                  project.accentSecondary || '#F4EF81',
                                              }
                                            : undefined
                                        }
                                      >
                                        {asset.creditBadge}
                                      </span>
                                    )}

                                    <span className="pointer-events-none absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/20 font-tabular-mono text-[10px] text-white opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200">
                                      <Maximize2 className="w-3 h-3" />
                                      <span>Zoom</span>
                                    </span>

                                    {(isHoverBleed || isSocialBleed) && (
                                      <div className="hidden lg:block pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 bg-gradient-to-t from-black/92 via-black/72 to-transparent opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
                                        <p className="text-xs sm:text-sm font-semibold text-white leading-snug text-balance">
                                          {asset.title}
                                        </p>
                                        <p className="mt-1 text-[11px] sm:text-xs text-white/75 leading-relaxed text-pretty line-clamp-2">
                                          {asset.caption}
                                        </p>
                                      </div>
                                    )}
                                  </button>

                                  {isHoverBleed || isSocialBleed ? (
                                    <figcaption className="lg:hidden px-3.5 py-3 bg-[#101015] border-t border-white/[0.07]">
                                      <p className="text-xs font-semibold text-white text-balance">
                                        {asset.title}
                                      </p>
                                      <p className="mt-0.5 text-[11px] text-white/65 leading-relaxed line-clamp-2 text-pretty">
                                        {asset.caption}
                                      </p>
                                    </figcaption>
                                  ) : (
                                    <figcaption className="px-4 py-3.5 bg-[#101015] border-t border-white/[0.07]">
                                      <p className="text-xs sm:text-sm font-semibold text-white text-balance">
                                        {asset.title}
                                      </p>
                                      <p className="mt-1 text-xs text-white/60 leading-relaxed text-pretty">
                                        {asset.caption}
                                      </p>
                                    </figcaption>
                                  )}
                                </figure>
                              )
                            )}
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {totalProjects > 1 && (
            <div className="safe-bottom flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 border-t border-[#FAF8F5]/10 bg-[#151822] shrink-0">
              <button
                type="button"
                onClick={() => onNavigateProject(-1)}
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] py-2 rounded-full bg-white/[0.07] hover:bg-white/15 border border-white/12 text-xs font-tabular-mono text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev project</span>
              </button>

              <span className="font-tabular-mono text-[11px] text-white/45 hidden sm:inline">
                {formatIndex(projectIndex)} / {formatIndex(totalProjects - 1)}
              </span>

              <button
                type="button"
                onClick={() => onNavigateProject(1)}
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] py-2 rounded-full text-xs font-tabular-mono font-bold text-[#08080A] transition-all hover:brightness-110 cursor-pointer"
                style={{ backgroundColor: project.accentSecondary }}
              >
                <span>Next project</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {activeMedia && (
        <Suspense fallback={null}>
          <MediaViewerModal
            media={activeMedia}
            instant={false}
            onClose={() => {
              setLightboxIndex(null);
              setActivePdfState(null);
              setActiveVideoIndex(null);
            }}
          />
        </Suspense>
      )}
    </>
  );
}
