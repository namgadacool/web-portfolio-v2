import React, { useState, useEffect, useRef, useMemo, useCallback, lazy, Suspense } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Film,
  Mail,
  Maximize2,
  Palette,
  Play,
} from 'lucide-react';
import { PROFILE } from '../../data/coreCatalog';
import {
  CREATIVE_DISCIPLINES,
  CREATIVE_PROJECTS,
  CREATIVE_VIDEOS,
  DESIGN_FILTER_CATEGORIES,
  DESIGN_PROFILE,
  OTHER_CREATIVE_PROJECTS,
} from '../../data/creativeCatalog';
import {
  extractYouTubeId,
  formatIndex,
  preloadImageUrl,
  preloadProjectImages,
} from '../../lib/mediaPipeline';
import {
  getInstantPreviewFlags,
  parseDeepLinkState,
  shouldInterceptLinkClick,
  subscribeHistoryNavigation,
  syncBrowserUrl,
} from '../../lib/router';
import { telemetryAdapter } from '../../lib/telemetryAdapter';
import { DesignAssetImage } from './creativeShared';

const CreativeProjectModal = lazy(() => import('./CreativeProjectModal'));
const MediaViewerModal = lazy(() => import('./MediaViewerModal'));

const getYouTubeThumb = (url = '') => {
  const ytId = extractYouTubeId(url);
  return ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null;
};

/**
 * Curated Gallery Grid Creative Mode surface (`/portfolio`).
 * Uses Bricolage Grotesque display headings, real <a href> triggers across
 * all projects/videos/standalone works, and a single unified MediaViewerModal.
 */
export default function CreativeModeView({
  onSwitchMode,
  isSwitching = false,
  onCopy,
  copiedKey,
  isExternalOverlayOpen = false,
}) {
  const initialDeepLink = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parseDeepLinkState(
            window.location.pathname,
            window.location.search,
            window.location.hash
          )
        : { projectId: null, otherId: null, videoId: null },
    []
  );

  const initialInstant = useMemo(
    () => getInstantPreviewFlags(initialDeepLink),
    [initialDeepLink]
  );

  const otherImageAssets = useMemo(
    () =>
      OTHER_CREATIVE_PROJECTS.filter((item) => item.type !== 'pdf').map(
        (item) => ({
          ...item,
          chapterTitle: `${item.orgBadge} · ${item.category}`,
        })
      ),
    []
  );

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeProjectId, setActiveProjectId] = useState(() => initialDeepLink.projectId);
  const [isInstantProject, setIsInstantProject] = useState(initialInstant.instantProject);

  const [activeVideoIndex, setActiveVideoIndex] = useState(() => {
    if (!initialDeepLink.videoId) return null;
    const idx = CREATIVE_VIDEOS.findIndex((v) => v.id === initialDeepLink.videoId);
    return idx >= 0 ? idx : null;
  });
  const [isInstantVideo, setIsInstantVideo] = useState(initialInstant.instantVideo);

  const [otherLightboxIndex, setOtherLightboxIndex] = useState(() => {
    if (!initialDeepLink.otherId) return null;
    const idx = otherImageAssets.findIndex((a) => a.id === initialDeepLink.otherId);
    return idx >= 0 ? idx : null;
  });
  const [otherPdfState, setOtherPdfState] = useState(() => {
    if (!initialDeepLink.otherId) return null;
    const found = OTHER_CREATIVE_PROJECTS.find(
      (item) => item.id === initialDeepLink.otherId && item.type === 'pdf'
    );
    return found ? { asset: found, initialPage: 1 } : null;
  });
  const [isInstantOther, setIsInstantOther] = useState(initialInstant.instantOther);

  const preloadTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (preloadTimerRef.current) clearTimeout(preloadTimerRef.current);
    };
  }, []);

  const scheduleProjectPreload = useCallback((project) => {
    if (preloadTimerRef.current) clearTimeout(preloadTimerRef.current);
    preloadTimerRef.current = setTimeout(() => {
      preloadProjectImages(project);
    }, 120);
  }, []);

  const visibleProjects = useMemo(() => {
    if (selectedCategory === 'all') return CREATIVE_PROJECTS;
    return CREATIVE_PROJECTS.filter((p) => p.categories.includes(selectedCategory));
  }, [selectedCategory]);

  const activeProjectIndex = visibleProjects.findIndex((p) => p.id === activeProjectId);
  const activeProject =
    activeProjectIndex >= 0 ? visibleProjects[activeProjectIndex] : null;

  useEffect(() => {
    const syncFromUrl = () => {
      const dl = parseDeepLinkState(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      if (dl.mode !== 'creative') return;
      setIsInstantProject(false);
      setIsInstantOther(false);
      setIsInstantVideo(false);
      setActiveProjectId(dl.projectId);
      if (dl.videoId) {
        const vIdx = CREATIVE_VIDEOS.findIndex((v) => v.id === dl.videoId);
        setActiveVideoIndex(vIdx >= 0 ? vIdx : null);
      } else {
        setActiveVideoIndex(null);
      }
      if (dl.otherId) {
        const found = OTHER_CREATIVE_PROJECTS.find((o) => o.id === dl.otherId);
        if (found?.type === 'pdf') {
          setOtherLightboxIndex(null);
          setOtherPdfState({ asset: found, initialPage: 1 });
        } else {
          const idx = otherImageAssets.findIndex((a) => a.id === dl.otherId);
          setOtherPdfState(null);
          setOtherLightboxIndex(idx >= 0 ? idx : null);
        }
      } else {
        setOtherLightboxIndex(null);
        setOtherPdfState(null);
      }
    };
    return subscribeHistoryNavigation(syncFromUrl);
  }, [otherImageAssets]);

  const openProjectModal = useCallback((projectId) => {
    setIsInstantProject(false);
    setActiveProjectId(projectId);
    syncBrowserUrl('creative', 'push', { project: projectId });
  }, []);

  const closeProjectModal = useCallback(() => {
    setIsInstantProject(false);
    setActiveProjectId(null);
    syncBrowserUrl('creative', 'replace');
  }, []);

  const handleNavigateProject = useCallback(
    (delta) => {
      if (visibleProjects.length <= 1) return;
      setIsInstantProject(false);
      setActiveProjectId((prevId) => {
        const idx = visibleProjects.findIndex((p) => p.id === prevId);
        const nextId =
          idx === -1
            ? visibleProjects[0]?.id ?? null
            : visibleProjects[(idx + delta + visibleProjects.length) % visibleProjects.length].id;
        if (nextId) syncBrowserUrl('creative', 'replace', { project: nextId });
        return nextId;
      });
    },
    [visibleProjects]
  );

  const openOtherModal = useCallback(
    (item) => {
      if (!item) return;
      setIsInstantOther(false);
      if (item.type === 'pdf') {
        setOtherPdfState({ asset: item, initialPage: 1 });
      } else {
        const idx = otherImageAssets.findIndex((a) => a.id === item.id);
        setOtherLightboxIndex(idx >= 0 ? idx : 0);
      }
      syncBrowserUrl('creative', 'push', { other: item.id });
    },
    [otherImageAssets]
  );

  const closeOtherModal = useCallback(() => {
    setIsInstantOther(false);
    setOtherLightboxIndex(null);
    setOtherPdfState(null);
    syncBrowserUrl('creative', 'replace');
  }, []);

  const openVideoById = useCallback((videoId) => {
    const idx = CREATIVE_VIDEOS.findIndex((v) => v.id === videoId);
    if (idx < 0) return;
    setIsInstantVideo(false);
    setActiveVideoIndex(idx);
    syncBrowserUrl('creative', 'push', { video: videoId });
  }, []);

  const closeVideoModal = useCallback(() => {
    setIsInstantVideo(false);
    setActiveVideoIndex(null);
    syncBrowserUrl('creative', 'replace');
  }, []);

  const navigateCreativeVideo = useCallback((delta) => {
    setIsInstantVideo(false);
    setActiveVideoIndex((prev) => {
      if (prev === null || CREATIVE_VIDEOS.length <= 1) return prev;
      const next = (prev + delta + CREATIVE_VIDEOS.length) % CREATIVE_VIDEOS.length;
      const nextId = CREATIVE_VIDEOS[next]?.id;
      if (nextId) syncBrowserUrl('creative', 'replace', { video: nextId });
      return next;
    });
  }, []);

  const activeVideoItem =
    activeVideoIndex !== null ? CREATIVE_VIDEOS[activeVideoIndex] || null : null;

  const activeOtherAsset =
    otherLightboxIndex !== null ? otherImageAssets[otherLightboxIndex] || null : null;

  useEffect(() => {
    if (!activeProject) return undefined;
    telemetryAdapter.openItem('project', {
      targetId: activeProject.id,
      targetLabel: activeProject.title,
      openEvent: 'project_open',
      closeEvent: 'project_close',
    });
    return () => telemetryAdapter.closeItem('project');
  }, [activeProject]);

  useEffect(() => {
    if (!activeVideoItem) return undefined;
    telemetryAdapter.openItem('video', {
      targetId: activeVideoItem.id,
      targetLabel: activeVideoItem.title,
      openEvent: 'video_play',
      closeEvent: 'video_close',
    });
    return () => telemetryAdapter.closeItem('video');
  }, [activeVideoItem]);

  useEffect(() => {
    const targetOther = activeOtherAsset || otherPdfState?.asset;
    if (!targetOther) return undefined;
    telemetryAdapter.openItem('other_project', {
      targetId: targetOther.id,
      targetLabel: targetOther.title,
      openEvent: 'other_project_open',
      closeEvent: 'other_project_close',
    });
    return () => telemetryAdapter.closeItem('other_project');
  }, [activeOtherAsset, otherPdfState]);

  const scrollCreative = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const hasFullscreenModalOpen =
    activeProject !== null ||
    activeVideoItem !== null ||
    otherLightboxIndex !== null ||
    otherPdfState !== null;

  const isInstantDeepLinkOverlay =
    (isInstantProject && activeProject !== null) ||
    (isInstantVideo && activeVideoItem !== null) ||
    (isInstantOther && (otherLightboxIndex !== null || otherPdfState !== null));

  useEffect(() => {
    if (isInstantDeepLinkOverlay) return undefined;
    const timer = setTimeout(() => {
      CREATIVE_PROJECTS.forEach((p, idx) => {
        if (idx < 3 && p.coverSrc) preloadImageUrl(p.coverSrc);
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [isInstantDeepLinkOverlay]);

  let activeTopMedia = null;
  let activeTopInstant = false;
  let onCloseTopMedia = closeOtherModal;

  if (otherLightboxIndex !== null) {
    activeTopMedia = {
      kind: 'image',
      assets: otherImageAssets,
      currentIndex: otherLightboxIndex,
      project: {
        id: 'other-creative',
        title: 'Standalone Design & Archive',
        accent: '#EE0033',
        accentSecondary: '#FDA4AF',
      },
      onNavigate: (delta) => {
        if (otherLightboxIndex === null || otherImageAssets.length <= 1) return;
        const nextIdx =
          (otherLightboxIndex + delta + otherImageAssets.length) % otherImageAssets.length;
        setOtherLightboxIndex(nextIdx);
        const nextId = otherImageAssets[nextIdx]?.id;
        if (nextId) syncBrowserUrl('creative', 'replace', { other: nextId });
      },
    };
    activeTopInstant = isInstantOther;
    onCloseTopMedia = closeOtherModal;
  } else if (otherPdfState !== null) {
    activeTopMedia = {
      kind: 'pdf',
      docState: otherPdfState,
      project: {
        id: otherPdfState.asset.id,
        title: otherPdfState.asset.title,
        accent: otherPdfState.asset.accent || '#EE0033',
        accentSecondary: otherPdfState.asset.accentSecondary || '#FDA4AF',
      },
    };
    activeTopInstant = isInstantOther;
    onCloseTopMedia = closeOtherModal;
  } else if (activeVideoIndex !== null) {
    activeTopMedia = {
      kind: 'video',
      videos: CREATIVE_VIDEOS,
      currentIndex: activeVideoIndex,
      contextLabel: 'Video Production',
      onNavigate: navigateCreativeVideo,
    };
    activeTopInstant = isInstantVideo;
    onCloseTopMedia = closeVideoModal;
  }

  return (
    <div
      id="creative-top"
      data-surface="creative"
      data-testid="creative-surface"
      className="min-h-screen bg-[var(--surface-canvas,#0C0E14)] text-[var(--ink-primary,#FAF8F5)] selection:bg-[#FFD147] selection:text-[#11131C] pb-24"
    >
      {!isInstantDeepLinkOverlay && (
        <div
          className={`animate-mode-in ${
            hasFullscreenModalOpen || isExternalOverlayOpen ? 'app-bg-frozen' : ''
          }`}
        >
          {/* Clean Studio Header */}
          <header className="sticky top-0 z-40 bg-[#0C0E14]/90 backdrop-blur-md border-b border-white/[0.08]">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => scrollCreative('creative-top')}
                className="flex items-center gap-2.5 min-h-[36px] cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-[#FF5E3A] text-[#11131C] font-syne-display font-extrabold text-xs flex items-center justify-center">
                  {PROFILE.initials}
                </span>
                <span className="font-tabular-mono text-xs text-[#CBD0E0] hidden sm:inline">
                  {DESIGN_PROFILE.studioTag}
                </span>
              </button>

              <nav
                aria-label="Creative Mode sections"
                className="hidden md:flex items-center gap-5 font-tabular-mono text-xs text-[#8F96AD]"
              >
                {[
                  ['creative-works', 'Works'],
                  ['creative-videos', 'Videos'],
                  ['creative-other', 'Other'],
                  ['creative-craft', 'Craft'],
                  ['creative-contact', 'Contact'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollCreative(id)}
                    className="hover:text-[#FFD147] transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                ))}
              </nav>

              <div
                aria-label="Mode Switcher"
                className="inline-flex items-center rounded-full bg-[#141722] border border-white/10 p-0.5 text-xs font-medium"
              >
                <a
                  href="/business"
                  onClick={(e) => {
                    if (!shouldInterceptLinkClick(e)) return;
                    e.preventDefault();
                    if (!isSwitching) onSwitchMode(e);
                  }}
                  className="px-3 py-1.5 rounded-full text-[#8F96AD] hover:text-[#FAF8F5] transition-colors no-underline"
                >
                  Business
                </a>
                <span className="px-3 py-1.5 rounded-full bg-[#FFD147] text-[#11131C] font-semibold">
                  Creative
                </span>
              </div>
            </div>
          </header>

          <main className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 sm:pt-12 space-y-14">
            {/* 1. GALLERY HERO + 3-COLOR-RIBBON STUDIO BIO */}
            <section id="creative-hero" className="scroll-mt-20 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                <div className="lg:col-span-8 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141722] border border-[#FF5E3A]/35 font-tabular-mono text-[11px] uppercase tracking-[0.14em] text-[#FAF8F5]">
                    <span className="w-2 h-2 rounded-full bg-[#FF5E3A]" />
                    <span>Visual &amp; Campaign Archive · 2024–2026</span>
                  </div>

                  <h1 className="font-syne-display text-3xl sm:text-5xl xl:text-[54px] font-extrabold tracking-[-0.03em] leading-[1.05]">
                    <span className="block text-[#FAF8F5]">
                      {DESIGN_PROFILE.philosophyLine1}
                    </span>
                    <span className="block bg-gradient-to-r from-[#FFD147] via-[#FF8E42] to-[#FF5E3A] bg-clip-text text-transparent pb-1">
                      {DESIGN_PROFILE.philosophyLine2}
                    </span>
                  </h1>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => scrollCreative('creative-works')}
                      className="inline-flex items-center gap-2 px-5 min-h-[44px] py-2.5 rounded-full bg-gradient-to-r from-[#FF5E3A] to-[#FF8E42] hover:brightness-110 active:scale-[0.98] text-[#11131C] font-tabular-mono text-xs font-bold tracking-wide shadow-[0_10px_24px_rgba(255,94,58,0.28)] cursor-pointer transition-all"
                    >
                      <span>Explore Selected Works</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollCreative('creative-videos')}
                      className="inline-flex items-center gap-2 px-5 min-h-[44px] py-2.5 rounded-full bg-[#141722] hover:bg-[#1B1F2E] border border-white/15 text-[#FAF8F5] font-tabular-mono text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <Film className="w-3.5 h-3.5 text-[#FFD147]" />
                      <span>Watch Event Films</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-4 relative overflow-hidden rounded-2xl bg-[#141722] border border-white/[0.1] p-5 space-y-3.5">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FFD147] via-[#FF5E3A] to-[#38BDF8]"
                  />
                  <p className="font-tabular-mono text-[11px] font-bold text-[#FFD147] pt-0.5">
                    Nam Hoang · Visual &amp; Brand Craft
                  </p>
                  <p className="text-xs sm:text-sm text-[#CBD0E0] leading-relaxed">
                    {DESIGN_PROFILE.about}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {CREATIVE_DISCIPLINES.slice(0, 5).map((d) => (
                      <span
                        key={d}
                        className="px-2 py-0.5 rounded bg-white/[0.06] font-tabular-mono text-[10px] text-[#CBD0E0]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 2. UNIFORM CURATED GALLERY GRID */}
            <section id="creative-works" className="scroll-mt-20 space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
                <div>
                  <p className="font-tabular-mono text-[11px] uppercase tracking-[0.16em] text-[#FF5E3A]">
                    01 · Selected Case Studies
                  </p>
                  <h2 className="font-syne-display text-3xl sm:text-4xl font-extrabold mt-1">
                    Featured Works
                  </h2>
                </div>

                <div className="flex flex-nowrap overflow-x-auto sm:flex-wrap gap-2 pb-1 sm:pb-0">
                  {DESIGN_FILTER_CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedCategory(cat.id);
                          telemetryAdapter.trackAction('category_filter', {
                            targetId: cat.id,
                            targetLabel: cat.label,
                          });
                        }}
                        className={`shrink-0 px-3.5 min-h-[36px] py-1.5 rounded-full font-tabular-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FFD147] text-[#11131C]'
                            : 'bg-[#141722] text-[#CBD0E0] border border-white/10 hover:border-white/25'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {visibleProjects.map((project, idx) => (
                  <a
                    key={project.id}
                    href={`/portfolio?project=${encodeURIComponent(project.id)}`}
                    onPointerEnter={() => scheduleProjectPreload(project)}
                    onClick={(e) => {
                      if (!shouldInterceptLinkClick(e)) return;
                      e.preventDefault();
                      openProjectModal(project.id);
                    }}
                    className="group rounded-2xl bg-[#141722] border border-white/[0.09] hover:border-[#FFD147]/55 hover:-translate-y-0.5 overflow-hidden flex flex-col transition-all duration-200 no-underline text-inherit"
                  >
                    <div className="design-shine-surface relative aspect-[16/9] w-full bg-[#0A0C12] overflow-hidden">
                      <div className="w-full h-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:group-hover:scale-[1.03]">
                        <DesignAssetImage
                          src={project.coverSrc}
                          alt={project.coverLabel}
                          accent={project.accent}
                          accentSecondary={project.accentSecondary}
                          fit={project.coverFit || 'cover'}
                          bg={project.coverBg || '#0A0C12'}
                          imgClassName={project.coverImgClass || ''}
                          eager={idx < 2}
                          priority={idx < 2}
                        />
                      </div>
                      <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#0C0E14]/85 border border-white/15 font-tabular-mono text-[10.5px] font-semibold text-[#FFD147]">
                          {formatIndex(idx)}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[#0C0E14]/85 border border-white/15 font-tabular-mono text-[10.5px] text-[#FAF8F5]">
                          {project.orgBadge}
                        </span>
                      </div>
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0C0E14]/85 border border-white/15 font-tabular-mono text-[10.5px] text-[#FAF8F5] group-hover:bg-[#FFD147] group-hover:text-[#11131C] transition-colors">
                        <span>Open Stage</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </div>

                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 font-tabular-mono text-[11px] text-[#8F96AD]">
                          <span className="truncate">{project.role}</span>
                          <span>{project.year}</span>
                        </div>
                        <h3 className="font-syne-display text-xl font-extrabold group-hover:text-[#FFD147] transition-colors">
                          {project.title}
                        </h3>
                        <p className="text-xs text-[#CBD0E0] line-clamp-2 leading-relaxed">
                          {project.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {project.deliverables.slice(0, 3).map((d) => (
                            <span
                              key={d}
                              className="px-2 py-0.5 rounded bg-white/[0.06] font-tabular-mono text-[10px] text-[#CBD0E0]"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center -space-x-1 shrink-0">
                          {project.palette.slice(0, 4).map((hex) => (
                            <span
                              key={hex}
                              className="w-3.5 h-3.5 rounded-full border border-[#141722]"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </section>

            {/* 3. VIDEO PRODUCTION (real <a href="/portfolio?video=..."> links for native Haptic Touch) */}
            <section id="creative-videos" className="scroll-mt-20 space-y-6">
              <div className="flex items-end justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <p className="font-tabular-mono text-[11px] uppercase tracking-[0.16em] text-[#38BDF8]">
                    02 · Motion &amp; Event Films
                  </p>
                  <h2 className="font-syne-display text-2xl sm:text-3xl font-extrabold mt-1 flex items-center gap-2.5">
                    <Film className="w-6 h-6 text-[#38BDF8]" />
                    <span>Video Production</span>
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {CREATIVE_VIDEOS.map((v) => {
                  const thumb = getYouTubeThumb(v.url);
                  return (
                    <a
                      key={v.id}
                      href={`/portfolio?video=${encodeURIComponent(v.id)}`}
                      onClick={(e) => {
                        if (!shouldInterceptLinkClick(e)) return;
                        e.preventDefault();
                        openVideoById(v.id);
                      }}
                      className="group text-left rounded-2xl bg-[#141722] border border-white/[0.09] hover:border-[#38BDF8]/55 hover:-translate-y-0.5 overflow-hidden flex flex-col cursor-pointer transition-all no-underline text-inherit"
                    >
                      <div className="relative aspect-[16/9] w-full bg-[#0A0C12] overflow-hidden">
                        {thumb && (
                          <img
                            src={thumb}
                            alt={v.title}
                            className="w-full h-full object-cover opacity-85 group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        )}
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <span className="w-12 h-12 rounded-full bg-[#FFD147] text-[#11131C] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </span>
                        </div>
                      </div>
                      <div className="p-5 space-y-1.5">
                        <p className="font-tabular-mono text-[11px] text-[#7DD3FC]">
                          {v.program} · {v.ownershipBadge}
                        </p>
                        <h3 className="font-syne-display text-lg font-bold group-hover:text-[#FFD147] transition-colors">
                          {v.title}
                        </h3>
                        <p className="text-xs text-[#CBD0E0] line-clamp-2">{v.caption}</p>
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>

            {/* 4. STANDALONE & DAILY TOOLKIT */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div id="creative-other" className="scroll-mt-20 lg:col-span-5 space-y-4">
                <p className="font-tabular-mono text-[11px] uppercase tracking-[0.16em] text-emerald-400">
                  03 · Standalone
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {OTHER_CREATIVE_PROJECTS.map((item) => (
                    <a
                      key={item.id}
                      href={`/portfolio?other=${encodeURIComponent(item.id)}`}
                      onClick={(e) => {
                        if (!shouldInterceptLinkClick(e)) return;
                        e.preventDefault();
                        openOtherModal(item);
                      }}
                      className="group block rounded-2xl bg-[var(--surface-elevated,#141722)] border border-white/[0.09] hover:border-emerald-400/50 overflow-hidden no-underline text-inherit transition-colors"
                    >
                      <div className="design-shine-surface relative bg-[#0A0C12] overflow-hidden">
                        {item.type === 'pdf' && !item.coverSrc ? (
                          <div className="w-full h-44 sm:h-48 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#141722] to-[#0A0C12] px-4 text-center">
                            <span className="px-2.5 py-1 rounded-full bg-emerald-400/15 border border-emerald-400/35 font-tabular-mono text-[10px] uppercase tracking-[0.14em] text-emerald-300">
                              PDF Deck · {item.pageCount || 'Multi-page'}
                            </span>
                            <span className="font-syne-display text-sm font-bold text-[#FAF8F5] line-clamp-2">
                              {item.title}
                            </span>
                          </div>
                        ) : (
                          <div className="w-full transition-transform duration-300 lg:group-hover:scale-[1.02]">
                            <DesignAssetImage
                              src={item.coverSrc || item.src}
                              alt={item.title}
                              accent={item.accent}
                              accentSecondary={item.accentSecondary}
                              fit="natural"
                              bg={item.bg || '#10131C'}
                              eager
                            />
                          </div>
                        )}
                        <span className="pointer-events-none absolute top-3 right-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--surface-canvas,#0C0E14)]/85 border border-white/15 font-tabular-mono text-[10px]">
                          <Maximize2 className="w-3 h-3" />
                          <span>{item.type === 'pdf' ? 'Read PDF' : 'Inspect'}</span>
                        </span>
                      </div>
                      <div className="p-4">
                        <h3 className="font-syne-display text-base font-bold">{item.title}</h3>
                        <p className="text-xs text-[var(--ink-secondary,#CBD0E0)] mt-1">
                          {item.caption}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              <div
                id="creative-craft"
                className="scroll-mt-20 lg:col-span-7 rounded-2xl bg-[var(--surface-elevated,#141722)] border border-white/[0.09] p-6 space-y-5"
              >
                <div>
                  <p className="font-tabular-mono text-[11px] uppercase tracking-[0.16em] text-[#C4B5FD]">
                    04 · Daily Toolkit
                  </p>
                  <h2 className="font-syne-display text-2xl font-bold mt-1 flex items-center gap-2">
                    <Palette className="w-5 h-5 text-[#C4B5FD]" />
                    <span>Tools of the Trade</span>
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {DESIGN_PROFILE.tools.map((tool) => (
                    <div
                      key={tool.code}
                      className="rounded-xl bg-[var(--surface-subtle,#1B1F2E)] border border-white/[0.08] p-4 flex items-start gap-3.5"
                    >
                      <span
                        className="w-10 h-10 rounded-lg flex items-center justify-center font-syne-display font-extrabold text-sm text-[#11131C] shrink-0"
                        style={{ backgroundColor: tool.accent }}
                      >
                        {tool.code}
                      </span>
                      <div>
                        <h3 className="font-syne-display text-sm font-bold">{tool.name}</h3>
                        <p className="text-xs text-[var(--ink-secondary,#CBD0E0)] mt-0.5 leading-relaxed">
                          {tool.role}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 5. STUDIO CONTACT */}
            <footer
              id="creative-contact"
              className="scroll-mt-20 rounded-2xl bg-[var(--surface-elevated,#141722)] border border-white/[0.1] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div>
                <p className="font-tabular-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-primary,#FFD147)]">
                  05 · Say Hello
                </p>
                <h2 className="font-syne-display text-2xl sm:text-4xl font-extrabold mt-1">
                  Always up for ideas that are anything but boring.
                </h2>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={`mailto:${PROFILE.contact.email}`}
                  onClick={(e) => {
                    if (!shouldInterceptLinkClick(e)) return;
                    e.preventDefault();
                    onCopy(PROFILE.contact.email, 'Email', 'creative-email');
                  }}
                  className="inline-flex items-center gap-2 px-5 min-h-[44px] py-3 rounded-full bg-[#FFD147] text-[#11131C] font-tabular-mono text-xs font-bold no-underline"
                >
                  <Mail className="w-4 h-4" />
                  <span>{PROFILE.contact.email}</span>
                  {copiedKey === 'creative-email' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 opacity-75" />
                  )}
                </a>
                <a
                  href="/business"
                  onClick={(e) => {
                    if (!shouldInterceptLinkClick(e)) return;
                    e.preventDefault();
                    if (!isSwitching) onSwitchMode(e);
                  }}
                  className="inline-flex items-center gap-2 px-5 min-h-[44px] py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 font-tabular-mono text-xs font-semibold text-[#FAF8F5] no-underline"
                >
                  <span>Business Mode</span>
                  <ArrowUpRight className="w-4 h-4 text-[#FFD147]" />
                </a>
              </div>
            </footer>
          </main>
        </div>
      )}

      {activeProject && (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 z-50 bg-[#0D1017]/95"
              aria-busy="true"
              aria-label="Loading creative project"
            />
          }
        >
          <CreativeProjectModal
            project={activeProject}
            projectIndex={activeProjectIndex >= 0 ? activeProjectIndex : 0}
            totalProjects={visibleProjects.length}
            instant={isInstantProject}
            onClose={closeProjectModal}
            onNavigateProject={handleNavigateProject}
            onCopyColor={(hex) => onCopy(hex, `Color ${hex}`, `hex-${hex}`)}
          />
        </Suspense>
      )}

      {activeTopMedia && (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 z-[85] bg-black/80"
              aria-busy="true"
              aria-label="Loading media viewer"
            />
          }
        >
          <MediaViewerModal
            media={activeTopMedia}
            instant={activeTopInstant}
            onClose={onCloseTopMedia}
          />
        </Suspense>
      )}
    </div>
  );
}
