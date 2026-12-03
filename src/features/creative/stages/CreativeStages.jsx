import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
  Lock,
  Maximize2,
  Search,
  X,
} from 'lucide-react';
import {
  getImageCandidates,
  isSafeHttpUrl,
  renderPdfPageToImage,
} from '../../../lib/mediaPipeline';
import {
  updatePointerFromElement,
  updatePointerFromEvent,
} from '../../../lib/pointerTracker';
import { useCompactTouchViewport } from '../../../lib/useCompactTouchViewport';
import {
  AdjacentLayerTooltip,
  CursorFollowTooltip,
  DesignAssetImage,
  SelectedBeacon,
  SmartLayerImg,
  TrimmedLayerImg,
} from '../creativeShared';

export const InteractiveHandbookShowcase = ({ asset, project, isPaused = false, onOpenPdf }) => {
  const isCompact = useCompactTouchViewport();
  const [totalPages, setTotalPages] = useState(asset.pageCount || 30);
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [isCoverHovered, setIsCoverHovered] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [flipState, setFlipState] = useState(null); // { direction: 'next' | 'prev', fromStep, toStep }
  // Mobile/Tablet single-page state
  const [mobilePage, setMobilePage] = useState(1);
  const [mobileTurn, setMobileTurn] = useState(null); // { dir: 'next' | 'prev', fromPage, toPage }
  const [mobileDragX, setMobileDragX] = useState(0);

  const [pageTextures, setPageTextures] = useState({});
  const [pageAspect, setPageAspect] = useState(0.707); // Auto-updated from real PDF page 1
  const [isInView, setIsInView] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const containerRef = useRef(null);
  const isCoverHoveredRef = useRef(false);
  const isHoveringBookRef = useRef(false);
  const lastManualRef = useRef(0);
  const lastAutoFlipRef = useRef(Date.now());
  const flipTimerRef = useRef(null);
  const mobileTurnTimerRef = useRef(null);
  const pointerStartXRef = useRef(null);
  const mobileTouchRef = useRef(null);

  const accentSecondary = project?.accentSecondary || '#FDA4AF';

  // Always pair 2 distinct PDF pages into 1 open spread (Page 1 | Page 2, Page 3 | Page 4...)
  const totalSteps = Math.max(1, Math.ceil(totalPages / 2));
  const openSpreadAspect = pageAspect * 2;
  const renderResolution = 1120;

  useEffect(() => {
    setTotalPages(asset.pageCount || 30);
    setIsBookOpen(false);
    setIsCoverHovered(false);
    setCurrentStep(0);
    setFlipState(null);
    setMobilePage(1);
    setMobileTurn(null);
    setMobileDragX(0);
    setLoadFailed(false);
    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    if (mobileTurnTimerRef.current) clearTimeout(mobileTurnTimerRef.current);
  }, [asset?.src, asset?.pageCount]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    const scroller = el?.closest('.modal-scroll-area');
    if (!scroller) return;
    const onModalScroll = () => {
      if (isCoverHoveredRef.current) {
        isCoverHoveredRef.current = false;
        setIsCoverHovered(false);
      }
    };
    scroller.addEventListener('scroll', onModalScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onModalScroll);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
      if (mobileTurnTimerRef.current) clearTimeout(mobileTurnTimerRef.current);
    };
  }, []);

  const ensurePagesLoaded = useCallback(
    (pages, width = renderResolution) => {
      if (!asset?.src) return;
      pages.forEach((p) => {
        if (p < 1 || p > totalPages) return;
        renderPdfPageToImage(asset.src, p, width)
          .then((res) => {
            if (!res) return;
            if (res.numPages && res.numPages !== totalPages) {
              setTotalPages(res.numPages);
            }
            if (p === 1 && res.aspectRatio) {
              setPageAspect(res.aspectRatio);
            }
            setPageTextures((prev) =>
              prev[p] === res.url ? prev : { ...prev, [p]: res.url }
            );
          })
          .catch(() => {
            if (p === 1) setLoadFailed(true);
          });
      });
    },
    [asset?.src, totalPages]
  );

  // Preload first 4 pages immediately so opening the book feels instant
  useEffect(() => {
    ensurePagesLoaded([1, 2, 3, 4], renderResolution);
  }, [asset?.src]);

  // Preload current + adjacent pages/spreads for zero-stutter turns (desktop & mobile)
  useEffect(() => {
    if (!isBookOpen) return;
    if (isCompact) {
      ensurePagesLoaded(
        [
          mobilePage,
          Math.min(totalPages, mobilePage + 1),
          Math.min(totalPages, mobilePage + 2),
          Math.max(1, mobilePage - 1),
          Math.max(1, mobilePage - 2),
        ],
        960
      );
      return;
    }
    const next1 = (currentStep + 1) % totalSteps;
    const next2 = (currentStep + 2) % totalSteps;
    const prev1 = (currentStep - 1 + totalSteps) % totalSteps;

    ensurePagesLoaded(
      [
        currentStep * 2 + 1,
        currentStep * 2 + 2,
        next1 * 2 + 1,
        next1 * 2 + 2,
        next2 * 2 + 1,
        next2 * 2 + 2,
        prev1 * 2 + 1,
        prev1 * 2 + 2,
      ],
      renderResolution
    );
  }, [isBookOpen, isCompact, mobilePage, totalPages, currentStep, totalSteps, ensurePagesLoaded]);

  const triggerFlip = useCallback(
    (direction, isAuto = false) => {
      if (flipState || totalSteps <= 1) return;
      if (!isAuto) {
        lastManualRef.current = Date.now();
      }
      const targetStep =
        direction === 'next'
          ? (currentStep + 1) % totalSteps
          : (currentStep - 1 + totalSteps) % totalSteps;

      ensurePagesLoaded(
        [targetStep * 2 + 1, targetStep * 2 + 2],
        renderResolution
      );

      setFlipState({
        direction,
        fromStep: currentStep,
        toStep: targetStep,
      });

      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
      flipTimerRef.current = setTimeout(() => {
        setCurrentStep(targetStep);
        setFlipState(null);
      }, 560);
    },
    [flipState, totalSteps, currentStep, ensurePagesLoaded]
  );

  // Smooth auto-flip on desktop only (mobile/tablet readers flip manually at their own pace)
  useEffect(() => {
    if (isCompact || !isBookOpen || !isInView || isPaused || totalSteps <= 1) return;
    const interval = setInterval(() => {
      if (document.hidden || isHoveringBookRef.current || flipState) return;
      const now = Date.now();
      if (now - lastManualRef.current < 3200) return;
      if (now - lastAutoFlipRef.current < 2600) return;

      lastAutoFlipRef.current = now;
      triggerFlip('next', true);
    }, 250);

    return () => clearInterval(interval);
  }, [isBookOpen, isInView, isPaused, totalSteps, flipState, triggerFlip]);

  const handleOpenBook = () => {
    isCoverHoveredRef.current = false;
    setIsCoverHovered(false);
    setCurrentStep(0);
    setMobilePage(1);
    setMobileTurn(null);
    setMobileDragX(0);
    lastManualRef.current = 0;
    lastAutoFlipRef.current = Date.now() - 800;
    setIsBookOpen(true);
  };

  const turnMobilePage = useCallback(
    (delta) => {
      if (mobileTurn || totalPages <= 1) return;
      const target = Math.min(totalPages, Math.max(1, mobilePage + delta));
      if (target === mobilePage) return;
      const dir = target > mobilePage ? 'next' : 'prev';
      ensurePagesLoaded(
        [target, Math.min(totalPages, target + 1), Math.max(1, target - 1)],
        960
      );
      setMobileTurn({ dir, fromPage: mobilePage, toPage: target });
      if (mobileTurnTimerRef.current) clearTimeout(mobileTurnTimerRef.current);
      mobileTurnTimerRef.current = setTimeout(() => {
        setMobilePage(target);
        setMobileTurn(null);
      }, 360);
    },
    [mobileTurn, mobilePage, totalPages, ensurePagesLoaded]
  );

  const jumpMobilePage = useCallback(
    (targetRaw) => {
      const target = Math.min(totalPages, Math.max(1, Number(targetRaw) || 1));
      if (mobileTurnTimerRef.current) clearTimeout(mobileTurnTimerRef.current);
      setMobileTurn(null);
      setMobileDragX(0);
      setMobilePage(target);
      ensurePagesLoaded(
        [target, Math.min(totalPages, target + 1), Math.max(1, target - 1)],
        960
      );
    },
    [totalPages, ensurePagesLoaded]
  );

  // Map each open spread strictly to two whole consecutive PDF pages
  const getPageNum = (stepIdx, side) =>
    side === 'left' ? stepIdx * 2 + 1 : stepIdx * 2 + 2;

  const isFlippingNext = flipState?.direction === 'next';
  const isFlippingPrev = flipState?.direction === 'prev';

  const baseLeftPage = getPageNum(
    isFlippingPrev ? flipState.toStep : currentStep,
    'left'
  );
  const baseRightPage = getPageNum(
    isFlippingNext ? flipState.toStep : currentStep,
    'right'
  );
  const flipFrontPage = flipState
    ? getPageNum(flipState.fromStep, isFlippingNext ? 'right' : 'left')
    : null;
  const flipBackPage = flipState
    ? getPageNum(flipState.toStep, isFlippingNext ? 'left' : 'right')
    : null;

  const displayStep = flipState ? flipState.toStep : currentStep;
  const startPage = displayStep * 2 + 1;
  const endPage = Math.min(totalPages, displayStep * 2 + 2);
  const pageIndicatorLabel =
    startPage === endPage
      ? `Page ${String(startPage).padStart(2, '0')} / ${totalPages}`
      : `Pages ${String(startPage).padStart(2, '0')}-${String(endPage).padStart(
          2,
          '0'
        )} / ${totalPages}`;

  const renderBookFace = (pageNum, side) => {
    if (!pageNum) return null;
    const isLeft = side === 'left';

    // Clean blank paper sheet if total PDF page count is odd
    if (pageNum > totalPages) {
      return (
        <div className="relative w-full h-full bg-[#F5F5F7] select-none">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.04) 6%, transparent 14%)',
            }}
          />
        </div>
      );
    }

    const tex = pageTextures[pageNum];

    return (
      <div className="relative w-full h-full bg-white overflow-hidden select-none">
        {tex ? (
          <img
            src={tex}
            alt={`Page ${pageNum}`}
            draggable={false}
            className="w-full h-full object-contain bg-white"
          />
        ) : loadFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#121218] text-white/75">
            <BookOpen className="w-7 h-7 mb-2 text-[#FDA4AF]" />
            <p className="font-syne text-sm font-bold">{asset.title}</p>
            <p className="font-mono-tech text-[10px] text-white/50 mt-1">
              Page {pageNum} / {totalPages}
            </p>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#F4F4F6] text-[#6B7280]">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        )}

        {/* Realistic Subtle Paper Fold & Spine Curvature Lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isLeft
              ? 'linear-gradient(270deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.05) 3.5%, transparent 11%)'
              : 'linear-gradient(90deg, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.28) 2.5%, rgba(0,0,0,0.05) 6%, transparent 12%)',
          }}
        />
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative rounded-[24px] border border-white/12 bg-[#08090E] px-3 sm:px-6 py-6 sm:py-8 shadow-[0_24px_64px_rgba(0,0,0,0.65)] select-none ${
        isPaused || !isInView ? 'stage-paused' : ''
      }`}
      style={{
        backgroundImage: `
          radial-gradient(ellipse 64% 52% at 50% 48%, rgba(225,29,72,0.18) 0%, transparent 68%),
          radial-gradient(ellipse 84% 26% at 50% 95%, rgba(255,255,255,0.05) 0%, transparent 72%)
        `,
      }}
    >
      {!isBookOpen ? (
        <div className="flex flex-col items-center justify-center min-h-[380px] sm:min-h-[470px] lg:min-h-[540px]">
          <button
            type="button"
            onPointerEnter={(e) => {
              if (e?.pointerType === 'touch' || isCompact) return;
              updatePointerFromEvent(e);
              if (!isCoverHoveredRef.current) {
                isCoverHoveredRef.current = true;
                setIsCoverHovered(true);
              }
            }}
            onPointerMove={(e) => {
              if (e?.pointerType === 'touch' || isCompact) return;
              updatePointerFromEvent(e);
              if (!isCoverHoveredRef.current) {
                isCoverHoveredRef.current = true;
                setIsCoverHovered(true);
              }
            }}
            onPointerLeave={() => {
              if (isCoverHoveredRef.current) {
                isCoverHoveredRef.current = false;
                setIsCoverHovered(false);
              }
            }}
            onFocus={(e) => {
              if (isCompact) return;
              updatePointerFromElement(e.currentTarget);
              isCoverHoveredRef.current = true;
              setIsCoverHovered(true);
            }}
            onBlur={() => {
              isCoverHoveredRef.current = false;
              setIsCoverHovered(false);
            }}
            onClick={handleOpenBook}
            aria-label={`Open ${asset.title}`}
            className="group relative flex flex-col items-center w-full bg-transparent border-0 p-1 sm:p-2 cursor-pointer focus:outline-none"
          >

            <div className="relative transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2 group-hover:scale-[1.03]">
              <div
                aria-hidden="true"
                className="absolute top-[5px] bottom-[5px] -right-[9px] w-[10px] rounded-r-[4px] border-y border-r border-black/30 shadow-md"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, #F9FAFB 0px, #F9FAFB 1.5px, #D1D5DB 1.5px, #D1D5DB 3px)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-[5px] left-[6px] right-[-6px] h-[6px] rounded-b-[4px] bg-gradient-to-b from-[#D1D5DB] to-[#9CA3AF] opacity-85"
              />

              <div
                style={{
                  aspectRatio: `${pageAspect}`,
                  width: isCompact
                    ? `min(72vw, 340px, calc(50dvh * ${pageAspect}))`
                    : `min(82vw, 680px, calc(68dvh * ${pageAspect}))`,
                }}
                className="relative rounded-r-[12px] rounded-l-[4px] overflow-hidden bg-white shadow-[0_28px_68px_rgba(0,0,0,0.85)] ring-1 ring-white/25"
              >
                {pageTextures[1] ? (
                  <img
                    src={pageTextures[1]}
                    alt={asset.title}
                    className="w-full h-full object-contain bg-white"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#13131A] text-white">
                    <Loader2 className="w-6 h-6 animate-spin text-[#FDA4AF] mb-2" />
                    <span className="font-mono-tech text-[10px] text-white/60">
                      Loading handbook...
                    </span>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(0,0,0,0.42) 0%, rgba(255,255,255,0.28) 2.5%, rgba(0,0,0,0.2) 5%, rgba(255,255,255,0.08) 7%, transparent 14%)',
                  }}
                />
              </div>
            </div>

            <span className="mt-6 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.08] group-hover:bg-white group-hover:text-[#08080A] border border-white/15 font-mono-tech text-[11px] font-semibold text-white/90 transition-colors">
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                {isCompact
                  ? `Tap to read (${totalPages} pages · 1-page view)`
                  : `Open handbook (${totalPages} pages · 2-page spread)`}
              </span>
            </span>
          </button>

          <CursorFollowTooltip
            visible={isCoverHovered && !isBookOpen && !isPaused}
            badge={`${totalPages} pages · View only`}
            actionLabel="Click to open"
            title={asset.title}
            caption={asset.caption}
            accentSecondary={accentSecondary}
          />
        </div>
      ) : isCompact ? (
        /* MOBILE / TABLET: Consistently LARGER than closed cover, right-anchored with bound left spine */
        <div className="flex flex-col items-center justify-between w-full min-h-[460px] sm:min-h-[540px] anim-book-mobile-open">
          {/* Top Reader Header Bar */}
          <div className="w-full flex items-center justify-between gap-2 mb-3 px-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/12 font-mono-tech text-[10.5px] font-semibold text-white">
              <span>
                Page {String(mobileTurn ? mobileTurn.toPage : mobilePage).padStart(2, '0')} / {totalPages}
              </span>
            </span>
            <span className="font-mono-tech text-[10px] text-white/55">
              Swipe left/right to flip
            </span>
          </div>

          {/* Right-Anchored Expanded Single-Page Book Frame (always wider & clearer than closed cover) */}
          <div className="w-full flex justify-end pl-3 sm:pl-5">
            <div
              onTouchStart={(e) => {
                const t = e.touches?.[0];
                if (!t) return;
                mobileTouchRef.current = {
                  x: t.clientX,
                  y: t.clientY,
                  time: Date.now(),
                  locked: null,
                };
              }}
              onTouchMove={(e) => {
                const st = mobileTouchRef.current;
                const t = e.touches?.[0];
                if (!st || !t) return;
                const dx = t.clientX - st.x;
                const dy = t.clientY - st.y;
                if (st.locked === null) {
                  if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
                    st.locked = 'x';
                  } else if (Math.abs(dy) > 10) {
                    st.locked = 'y';
                  }
                }
                if (st.locked === 'x') {
                  const clamped = Math.max(-130, Math.min(130, dx));
                  setMobileDragX(clamped);
                }
              }}
              onTouchEnd={(e) => {
                const st = mobileTouchRef.current;
                mobileTouchRef.current = null;
                setMobileDragX(0);
                if (!st || st.locked !== 'x') return;
                const t = e.changedTouches?.[0];
                if (!t) return;
                const dx = t.clientX - st.x;
                const dt = Math.max(1, Date.now() - st.time);
                const velocity = Math.abs(dx) / dt;
                if (Math.abs(dx) > 34 || (Math.abs(dx) > 18 && velocity > 0.35)) {
                  turnMobilePage(dx < 0 ? 1 : -1);
                }
              }}
              onTouchCancel={() => {
                mobileTouchRef.current = null;
                setMobileDragX(0);
              }}
              style={{
                aspectRatio: `${pageAspect}`,
                width: `min(96%, 540px, calc(74dvh * ${pageAspect}))`,
              }}
              className="book-stage-perspective relative rounded-r-[14px] rounded-l-[5px] bg-gradient-to-b from-[#23252E] via-[#15161D] to-[#0E0F14] p-[5px] pl-[7px] shadow-[0_28px_72px_rgba(0,0,0,0.88)] ring-1 ring-white/18 touch-pan-y"
            >
              {/* Left Turned-Page Stack Peek (gives realistic open-book right-page depth) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[6px] bottom-[6px] -left-[10px] w-[10px] rounded-l-[4px] border-y border-l border-white/15 shadow-lg"
                style={{
                  background:
                    mobilePage > 1
                      ? 'repeating-linear-gradient(90deg, #4B5563 0px, #D1D5DB 1.5px, #9CA3AF 3px)'
                      : 'linear-gradient(90deg, #1E202B 0%, #2D3040 100%)',
                }}
              />
              {/* Right Remaining-Page Stack Edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[6px] bottom-[6px] -right-[7px] w-[7px] rounded-r-[3px] border-y border-r border-black/30"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, #F9FAFB 0px, #E5E7EB 1.5px, #D1D5DB 3px)',
                }}
              />

              {/* Single Crisp Full-Size Page Stage */}
              <div className="relative w-full h-full rounded-r-[9px] rounded-l-[3px] overflow-hidden bg-white">
                {/* Base / Destination Page */}
                <div className="absolute inset-0">
                  {renderBookFace(
                    mobileTurn?.dir === 'next' ? mobileTurn.toPage : mobilePage,
                    'right'
                  )}
                </div>

                {/* Live Interactive Drag Curl Overlay (follows finger while swiping) */}
                {!mobileTurn && mobileDragX !== 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20"
                    style={{
                      transformOrigin: 'left center',
                      transform: `rotateY(${Math.max(
                        -28,
                        Math.min(18, mobileDragX * 0.22)
                      ).toFixed(1)}deg)`,
                      boxShadow:
                        mobileDragX < 0
                          ? 'inset -18px 0 28px rgba(0,0,0,0.16)'
                          : 'inset 18px 0 28px rgba(0,0,0,0.14)',
                    }}
                  />
                )}

                {/* Animated Turning Page Leaf */}
                {mobileTurn && (
                  <div
                    key={`${mobileTurn.dir}-${mobileTurn.fromPage}-${mobileTurn.toPage}`}
                    className={`pointer-events-none absolute inset-0 z-20 shadow-[0_14px_34px_rgba(0,0,0,0.45)] ${
                      mobileTurn.dir === 'next'
                        ? 'anim-single-turn-next'
                        : 'anim-single-turn-prev'
                    }`}
                  >
                    {renderBookFace(
                      mobileTurn.dir === 'next'
                        ? mobileTurn.fromPage
                        : mobileTurn.toPage,
                      'right'
                    )}
                  </div>
                )}

                {/* Subtle Tap Zones: Left 28% = Prev Page, Right 72% = Next Page */}
                <button
                  type="button"
                  onClick={() => turnMobilePage(-1)}
                  disabled={mobilePage <= 1}
                  aria-label="Previous page"
                  className="absolute inset-y-0 left-0 w-[28%] z-30 bg-transparent border-0 cursor-pointer disabled:cursor-default focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => turnMobilePage(1)}
                  disabled={mobilePage >= totalPages}
                  aria-label="Next page"
                  className="absolute inset-y-0 right-0 w-[72%] z-30 bg-transparent border-0 cursor-pointer disabled:cursor-default focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Thumb Page Scrubber + Navigation Controls */}
          <div className="w-full mt-4 space-y-3 px-1">
            <div className="flex items-center gap-3">
              <span className="font-mono-tech text-[10px] text-white/50 shrink-0">01</span>
              <input
                type="range"
                min={1}
                max={totalPages}
                value={mobileTurn ? mobileTurn.toPage : mobilePage}
                onChange={(e) => jumpMobilePage(e.target.value)}
                aria-label="Flip through handbook pages"
                className="handbook-scrubber flex-1"
              />
              <span className="font-mono-tech text-[10px] text-white/50 shrink-0">
                {String(totalPages).padStart(2, '0')}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => turnMobilePage(-1)}
                disabled={mobilePage <= 1}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white/[0.08] active:bg-white/20 disabled:opacity-35 border border-white/12 font-mono-tech text-xs text-white cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsBookOpen(false);
                  setMobileTurn(null);
                  setMobileDragX(0);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.05] active:bg-white/15 border border-white/10 font-mono-tech text-[11px] text-white/75 cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Close</span>
              </button>

              <button
                type="button"
                onClick={() => turnMobilePage(1)}
                disabled={mobilePage >= totalPages}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white/[0.08] active:bg-white/20 disabled:opacity-35 border border-white/12 font-mono-tech text-xs text-white cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onMouseEnter={() => {
            isHoveringBookRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveringBookRef.current = false;
            lastAutoFlipRef.current = Date.now() - 1200;
          }}
          className="flex flex-col items-center anim-book-open"
        >
          <div
            onPointerDown={(e) => {
              pointerStartXRef.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (pointerStartXRef.current === null) return;
              const dx = e.clientX - pointerStartXRef.current;
              pointerStartXRef.current = null;
              if (Math.abs(dx) > 45) {
                triggerFlip(dx < 0 ? 'next' : 'prev', false);
              }
            }}
            style={{
              aspectRatio: `${openSpreadAspect}`,
              width: `min(100%, 1520px, calc(78dvh * ${openSpreadAspect}))`,
            }}
            className="book-stage-perspective relative rounded-[14px] bg-gradient-to-b from-[#23252E] via-[#15161D] to-[#0E0F14] p-[6px] sm:p-[9px] shadow-[0_34px_92px_rgba(0,0,0,0.9)] ring-1 ring-white/15"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[10px] bottom-[10px] left-[2px] w-[5px] rounded-l-sm"
              style={{
                background:
                  'repeating-linear-gradient(90deg, #9CA3AF 0px, #E5E7EB 1.5px, #D1D5DB 3px)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[10px] bottom-[10px] right-[2px] w-[5px] rounded-r-sm"
              style={{
                background:
                  'repeating-linear-gradient(90deg, #D1D5DB 0px, #E5E7EB 1.5px, #9CA3AF 3px)',
              }}
            />

            <div className="relative w-full h-full grid grid-cols-2 rounded-[9px] overflow-hidden bg-white">
              <div
                role="button"
                tabIndex={0}
                onClick={() => triggerFlip('prev', false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerFlip('prev', false);
                  }
                }}
                aria-label="Turn to previous spread"
                className="relative w-full h-full cursor-pointer group/left"
              >
                {renderBookFace(baseLeftPage, 'left')}

                {isFlippingPrev && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/55 via-black/20 to-transparent anim-book-under-reveal"
                  />
                )}

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 w-10 h-10 opacity-0 group-hover/left:opacity-100 transition-opacity duration-200"
                  style={{
                    background:
                      'linear-gradient(45deg, rgba(0,0,0,0.18) 0%, rgba(255,255,255,0.85) 45%, transparent 52%)',
                  }}
                />
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => triggerFlip('next', false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerFlip('next', false);
                  }
                }}
                aria-label="Turn to next spread"
                className="relative w-full h-full cursor-pointer group/right"
              >
                {renderBookFace(baseRightPage, 'right')}

                {isFlippingNext && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent anim-book-under-reveal"
                  />
                )}

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 w-10 h-10 opacity-0 group-hover/right:opacity-100 transition-opacity duration-200"
                  style={{
                    background:
                      'linear-gradient(315deg, rgba(0,0,0,0.18) 0%, rgba(255,255,255,0.85) 45%, transparent 52%)',
                  }}
                />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[10px] z-20"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.16) 45%, rgba(0,0,0,0.28) 50%, rgba(0,0,0,0.12) 56%, transparent 100%)',
                }}
              />

              {flipState && (
                <div
                  className={`book-leaf-3d pointer-events-none absolute inset-y-0 w-1/2 z-30 shadow-[0_14px_38px_rgba(0,0,0,0.48)] ${
                    isFlippingNext
                      ? 'left-1/2 anim-book-flip-next'
                      : 'left-0 anim-book-flip-prev'
                  }`}
                >
                  <div className="book-face-front absolute inset-0 overflow-hidden">
                    {renderBookFace(
                      flipFrontPage,
                      isFlippingNext ? 'right' : 'left'
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 anim-book-front-shade"
                      style={{
                        background: isFlippingNext
                          ? 'linear-gradient(90deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.06) 35%, rgba(0,0,0,0.34) 100%)'
                          : 'linear-gradient(270deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.06) 35%, rgba(0,0,0,0.34) 100%)',
                      }}
                    />
                  </div>

                  <div className="book-face-back absolute inset-0 overflow-hidden">
                    {renderBookFace(
                      flipBackPage,
                      isFlippingNext ? 'left' : 'right'
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 anim-book-back-shade"
                      style={{
                        background: isFlippingNext
                          ? 'linear-gradient(270deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.18) 22%, rgba(0,0,0,0.14) 100%)'
                          : 'linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.18) 22%, rgba(0,0,0,0.14) 100%)',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => triggerFlip('prev', false)}
              aria-label="Previous spread"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/18 border border-white/12 font-mono-tech text-xs text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>

            <span className="px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10 font-mono-tech text-xs text-white/85">
              {pageIndicatorLabel}
            </span>

            <button
              type="button"
              onClick={() => triggerFlip('next', false)}
              aria-label="Next spread"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/18 border border-white/12 font-mono-tech text-xs text-white transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsBookOpen(false);
                setFlipState(null);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/12 border border-white/10 font-mono-tech text-[11px] text-white/65 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Close book</span>
            </button>
            {onOpenPdf && (
              <button
                type="button"
                onClick={() => onOpenPdf(asset, isCompact ? mobilePage : Math.max(1, currentStep))}
                aria-label={`Open full PDF reader for ${asset.title}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-mono-tech text-[11px] text-white transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Reader</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 5D-2B. STAGE LED SCREEN PRESENTATION DECK SHOWCASE
// Balanced stage LED display scale, snappy auto-advance + manual swipe/arrows
// ============================================================================

export const LedStageDeckShowcase = ({ asset, project, isPaused = false, onOpenPdf }) => {
  const isCompact = useCompactTouchViewport();
  const [totalSlides, setTotalSlides] = useState(asset.pageCount || 6);
  const [currentSlide, setCurrentSlide] = useState(1);
  const [slideDir, setSlideDir] = useState('next');
  const [slideTextures, setSlideTextures] = useState({});
  const [slideAspect, setSlideAspect] = useState(16 / 9);
  const [isInView, setIsInView] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const stageRef = useRef(null);
  const mobileRailRef = useRef(null);
  const isHoveringRef = useRef(false);
  const lastManualRef = useRef(0);
  const lastAutoStepRef = useRef(Date.now());
  const touchStartXRef = useRef(null);

  const accent = project?.accent || '#EE0033';
  const accentSecondary = project?.accentSecondary || '#FDA4AF';

  useEffect(() => {
    setTotalSlides(asset.pageCount || 6);
    setCurrentSlide(1);
    setSlideDir('next');
    setSlideAspect(16 / 9);
    setLoadFailed(false);
  }, [asset?.src, asset?.pageCount]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ensureSlidesLoaded = useCallback(
    (slides) => {
      if (!asset?.src) return;
      slides.forEach((s) => {
        if (s < 1 || s > totalSlides) return;
        renderPdfPageToImage(asset.src, s, 1180)
          .then((res) => {
            if (!res) return;
            if (res.numPages && res.numPages !== totalSlides) {
              setTotalSlides(res.numPages);
            }
            if (s === 1 && res.aspectRatio) {
              setSlideAspect(res.aspectRatio);
            }
            setSlideTextures((prev) =>
              prev[s] === res.url ? prev : { ...prev, [s]: res.url }
            );
          })
          .catch(() => {
            if (s === 1) setLoadFailed(true);
          });
      });
    },
    [asset?.src, totalSlides]
  );

  // Preload active slide + adjacent slides (and all slides for short mobile decks)
  useEffect(() => {
    if (isCompact && totalSlides <= 10) {
      ensureSlidesLoaded(Array.from({ length: totalSlides }, (_, i) => i + 1));
      return;
    }
    const nextSlide = (currentSlide % totalSlides) + 1;
    const next2 = ((currentSlide + 1) % totalSlides) + 1;
    const prevSlide = ((currentSlide - 2 + totalSlides) % totalSlides) + 1;
    ensureSlidesLoaded([1, currentSlide, nextSlide, next2, prevSlide]);
  }, [isCompact, currentSlide, totalSlides, ensureSlidesLoaded]);

  const goSlide = useCallback(
    (delta, isAuto = false) => {
      if (totalSlides <= 1) return;
      if (!isAuto) {
        lastManualRef.current = Date.now();
      }
      setSlideDir(delta >= 0 ? 'next' : 'prev');
      setCurrentSlide((prev) => ((prev - 1 + delta + totalSlides) % totalSlides) + 1);
    },
    [totalSlides]
  );

  const jumpToSlide = useCallback(
    (target) => {
      if (target === currentSlide) return;
      lastManualRef.current = Date.now();
      setSlideDir(target > currentSlide ? 'next' : 'prev');
      setCurrentSlide(target);
    },
    [currentSlide]
  );

  // Snappy auto-advance slides on desktop only (mobile uses smooth native swipe rail)
  useEffect(() => {
    if (isCompact || !isInView || isPaused || totalSlides <= 1) return;
    const timer = setInterval(() => {
      if (document.hidden || isHoveringRef.current) return;
      const now = Date.now();
      if (now - lastManualRef.current < 3200) return;
      if (now - lastAutoStepRef.current < 2600) return;

      lastAutoStepRef.current = now;
      goSlide(1, true);
    }, 250);

    return () => clearInterval(timer);
  }, [isInView, isPaused, totalSlides, goSlide]);

  const scrollMobileSlideTo = useCallback((slideNum) => {
    const rail = mobileRailRef.current;
    if (!rail) return;
    const targetCard = rail.children[slideNum - 1];
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    setCurrentSlide(slideNum);
  }, []);

  const handleMobileRailScroll = useCallback(() => {
    const rail = mobileRailRef.current;
    if (!rail || totalSlides <= 1) return;
    const center = rail.scrollLeft + rail.clientWidth / 2;
    let best = 1;
    let bestDist = Infinity;
    Array.from(rail.children).forEach((child, idx) => {
      const mid = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(mid - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = idx + 1;
      }
    });
    if (best !== currentSlide) setCurrentSlide(best);
  }, [currentSlide, totalSlides]);

  if (isCompact) {
    return (
      <div
        ref={stageRef}
        onContextMenu={(e) => e.preventDefault()}
        className="space-y-3 select-none"
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <span
            className="px-2.5 py-0.5 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A]"
            style={{ backgroundColor: accentSecondary }}
          >
            Slide {String(currentSlide).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
          </span>
          <span className="font-mono-tech text-[10px] text-white/55">
            Swipe slides ↔ · View only
          </span>
        </div>

        <div
          ref={mobileRailRef}
          onScroll={handleMobileRailScroll}
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar touch-pan-x pb-1 -mx-1 px-1"
        >
          {Array.from({ length: totalSlides }, (_, idx) => {
            const sNum = idx + 1;
            const tex = slideTextures[sNum];
            return (
              <div
                key={sNum}
                style={{ aspectRatio: `${slideAspect}` }}
                className="w-[92%] sm:w-[84%] shrink-0 snap-center rounded-2xl overflow-hidden bg-black border border-white/14 shadow-[0_12px_32px_rgba(0,0,0,0.55)] relative"
              >
                {tex ? (
                  <img
                    src={tex}
                    alt={`${asset.title} - Slide ${sNum}`}
                    draggable={false}
                    className="w-full h-full object-contain bg-black"
                  />
                ) : loadFailed ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-white/75">
                    <FileText className="w-6 h-6 mb-1.5 text-[#FDA4AF]" />
                    <p className="font-mono-tech text-[11px]">Slide {sNum} / {totalSlides}</p>
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/60">
                    <Loader2 className="w-5 h-5 animate-spin text-[#F4EF81]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {totalSlides > 1 && (
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => scrollMobileSlideTo(currentSlide <= 1 ? totalSlides : currentSlide - 1)}
              aria-label="Previous slide"
              className="w-8 h-8 rounded-full bg-white/[0.08] active:bg-white/20 border border-white/12 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalSlides }, (_, idx) => {
                const sNum = idx + 1;
                return (
                  <button
                    key={sNum}
                    type="button"
                    onClick={() => scrollMobileSlideTo(sNum)}
                    aria-label={`Slide ${sNum}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      currentSlide === sNum ? 'w-5 bg-white' : 'w-1.5 bg-white/25'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollMobileSlideTo(currentSlide >= totalSlides ? 1 : currentSlide + 1)}
              aria-label="Next slide"
              className="w-8 h-8 rounded-full bg-white/[0.08] active:bg-white/20 border border-white/12 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  const activeTex = slideTextures[currentSlide];

  return (
    <div
      ref={stageRef}
      onContextMenu={(e) => e.preventDefault()}
      onMouseEnter={() => {
        isHoveringRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveringRef.current = false;
        lastAutoStepRef.current = Date.now() - 1200;
      }}
      className="relative max-w-[1380px] mx-auto rounded-[24px] border border-white/12 bg-[#07070B] px-4 sm:px-7 pt-5 pb-5 sm:pt-7 sm:pb-6 shadow-[0_22px_58px_rgba(0,0,0,0.68)] select-none overflow-hidden"
      style={{
        backgroundImage: `
          radial-gradient(ellipse 72% 42% at 50% 6%, ${accent}2E 0%, transparent 66%),
          radial-gradient(ellipse 84% 28% at 50% 96%, ${accent}22 0%, transparent 72%)
        `,
      }}
    >
      {/* Compact Well-Proportioned Stage LED Screen Assembly */}
      <div
        className="relative mx-auto"
        style={{
          width: `min(100%, 1260px, calc(72dvh * ${slideAspect}))`,
        }}
      >
        {/* Overhead Stage Truss Rigging Mounts */}
        <div
          aria-hidden="true"
          className="flex items-center justify-between px-10 sm:px-20"
        >
          <span className="w-7 sm:w-10 h-2 rounded-t-md bg-gradient-to-b from-[#2A2C36] to-[#14151B] border-x border-t border-white/15" />
          <span className="w-7 sm:w-10 h-2 rounded-t-md bg-gradient-to-b from-[#2A2C36] to-[#14151B] border-x border-t border-white/15" />
        </div>

        {/* Anodized LED Cabinet Bezel */}
        <div
          className="rounded-[15px] p-[5px] sm:p-[8px] bg-gradient-to-b from-[#272933] via-[#13141A] to-[#0B0C10] border border-white/15"
          style={{
            boxShadow: `0 20px 60px rgba(0,0,0,0.85), 0 0 40px ${accent}22`,
          }}
        >
          {/* Illuminated Auto-Ratio LED Screen Viewport */}
          <div
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const endX =
                e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
              const dx = endX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(dx) > 40) {
                goSlide(dx < 0 ? 1 : -1, false);
              }
            }}
            style={{ aspectRatio: `${slideAspect}` }}
            className="group/led relative w-full rounded-[9px] overflow-hidden bg-black ring-1 ring-white/10"
          >
            {activeTex ? (
              <img
                key={`${asset.src}-${currentSlide}`}
                src={activeTex}
                alt={`${asset.title} - Slide ${currentSlide}`}
                draggable={false}
                className={`w-full h-full object-contain bg-black ${
                  slideDir === 'next' ? 'anim-led-next' : 'anim-led-prev'
                }`}
              />
            ) : loadFailed ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/75">
                <FileText className="w-7 h-7 mb-2 text-[#FDA4AF]" />
                <p className="font-syne text-sm font-bold">{asset.title}</p>
                <p className="font-mono-tech text-xs text-white/50 mt-1">
                  Slide {currentSlide} / {totalSlides}
                </p>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/65">
                <Loader2 className="w-5 h-5 animate-spin text-[#F4EF81]" />
                <span className="font-mono-tech text-[11px]">
                  Loading stage screen...
                </span>
              </div>
            )}

            {/* Subtle LED Diode Pixel-Grid Texture Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255,255,255,0.22) 0.6px, transparent 0.6px)',
                backgroundSize: '4px 4px',
              }}
            />

            {/* Top Stage Status Pills */}
            <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
              <span
                className="px-2.5 py-0.5 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A]"
                style={{ backgroundColor: accentSecondary }}
              >
                Slide {String(currentSlide).padStart(2, '0')} /{' '}
                {String(totalSlides).padStart(2, '0')}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/75 border border-white/15 font-mono-tech text-[10px] text-white/80">
                <Lock className="w-2.5 h-2.5" />
                <span>View only</span>
              </span>
            </div>

            {/* Manual Prev / Next Stage Controls */}
            {totalSlides > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => goSlide(-1, false)}
                  aria-label="Previous slide"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/70 hover:bg-white hover:text-[#08080A] border border-white/20 text-white flex items-center justify-center opacity-85 sm:opacity-0 group-hover/led:opacity-100 transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goSlide(1, false)}
                  aria-label="Next slide"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/70 hover:bg-white hover:text-[#08080A] border border-white/20 text-white flex items-center justify-center opacity-85 sm:opacity-0 group-hover/led:opacity-100 transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Stage Floor Reflection Glow */}
        <div
          aria-hidden="true"
          className="mx-auto w-[84%] h-2 rounded-b-full opacity-45"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${accent} 50%, transparent 100%)`,
          }}
        />
      </div>

      {/* Stage Deck Slide Selector Strip */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 max-w-[1260px] mx-auto px-1">
        <p className="font-syne text-xs sm:text-sm font-bold text-white/85 truncate">
          {asset.title}
        </p>

        <div className="flex items-center gap-3">
          {onOpenPdf && (
            <button
              type="button"
              onClick={() => onOpenPdf(asset, currentSlide)}
              aria-label={`Open full PDF reader for ${asset.title}`}
              className="inline-flex items-center gap-1.5 px-3 min-h-[36px] py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-tabular-mono text-[11px] text-white transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Reader</span>
            </button>
          )}
          {totalSlides > 1 && (
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalSlides }, (_, idx) => {
                const sNum = idx + 1;
                const isActive = currentSlide === sNum;
                return (
                  <button
                    key={sNum}
                    type="button"
                    onClick={() => jumpToSlide(sNum)}
                    aria-label={`Slide ${sNum}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      isActive
                        ? 'w-6 bg-white'
                        : 'w-1.5 bg-white/25 hover:bg-white/55'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Dispatcher choosing between 3D Flipbook Handbook vs Stage LED Deck
export const DesignPdfDeckCard = ({ asset, project, isPaused = false, onOpenPdf }) => {
  if (asset.renderMode === 'handbook') {
    return (
      <div className={asset.span || 'sm:col-span-2'}>
        <InteractiveHandbookShowcase
          asset={asset}
          project={project}
          isPaused={isPaused}
          onOpenPdf={onOpenPdf}
        />
      </div>
    );
  }
  return (
    <div className={asset.span || 'sm:col-span-2'}>
      <LedStageDeckShowcase
        asset={asset}
        project={project}
        isPaused={isPaused}
        onOpenPdf={onOpenPdf}
      />
    </div>
  );
};

export const NarrativeKVStage = ({ chapter, project, onInspectAsset, isPaused = false }) => {
  const isCompact = useCompactTouchViewport();
  const [hoveredSlot, setHoveredSlot] = useState(null);
  const [isInView, setIsInView] = useState(true);
  const stageRef = useRef(null);
  const hoveredSlotRef = useRef(null);

  const setActiveLayer = useCallback((nextSlot) => {
    if (hoveredSlotRef.current === nextSlot) return;
    hoveredSlotRef.current = nextSlot;
    setHoveredSlot(nextSlot);
  }, []);

  // Auto-pause offscreen animations to guarantee smooth scrolling
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Dismiss desktop tooltip while scrolling
  useEffect(() => {
    const el = stageRef.current;
    const scroller = el?.closest('.modal-scroll-area');
    if (!scroller) return;
    const onModalScroll = () => {
      if (hoveredSlotRef.current !== null) {
        hoveredSlotRef.current = null;
        setHoveredSlot(null);
      }
    };
    scroller.addEventListener('scroll', onModalScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onModalScroll);
    };
  }, []);

  const bySlot = useMemo(() => {
    const map = {};
    (chapter.assets || []).forEach((item) => {
      if (item.slot) map[item.slot] = item;
    });
    return map;
  }, [chapter.assets]);

  const accentSecondary = project?.accentSecondary || '#FFD147';

  const getLayerProps = (slot) => {
    const target = bySlot[slot];
    return {
      onClick: () => {
        setActiveLayer(null);
        if (target) onInspectAsset(target.src);
      },
      onPointerEnter: (e) => {
        if (e?.pointerType === 'touch' || isCompact) return;
        updatePointerFromEvent(e);
        setActiveLayer(slot);
      },
      onPointerMove: (e) => {
        if (e?.pointerType === 'touch' || isCompact) return;
        updatePointerFromEvent(e);
        if (hoveredSlotRef.current !== slot) {
          setActiveLayer(slot);
        }
      },
      onPointerLeave: () => {
        if (isCompact) return;
        if (hoveredSlotRef.current === slot) {
          setActiveLayer(null);
        }
      },
      onFocus: (e) => {
        if (isCompact) return;
        updatePointerFromElement(e.currentTarget);
        setActiveLayer(slot);
      },
      onBlur: () => {
        if (isCompact) return;
        if (hoveredSlotRef.current === slot) {
          setActiveLayer(null);
        }
      },
    };
  };

  // GPU-only pure opacity dimming (desktop hover only; mobile stays clean)
  const dimClass = (slot) => {
    if (isCompact || !hoveredSlot) return 'opacity-100';
    if (hoveredSlot === slot) return 'opacity-100 z-30';
    return 'opacity-40';
  };

  const renderMobileSmartInfo = () => null;

  // Locks the stage strictly to 16:9 across every viewport height so height-based layers never clip
  const locked16x9Style = {
    width: 'min(100%, 1440px, calc(76dvh * 16 / 9))',
  };

  // --------------------------------------------------------------------------
  // SCENE 1: BULLSEYE IN S19HT — MECHA LAUNCHING MISSILE DART INTO DARTBOARD
  // --------------------------------------------------------------------------
  if (chapter.sceneType === 'bullseye-throw') {
    return (
      <div
        ref={stageRef}
        style={locked16x9Style}
        className={`relative mx-auto aspect-[16/9] rounded-[24px] overflow-hidden border border-white/15 bg-[#090B11] shadow-[0_24px_64px_rgba(0,0,0,0.72)] select-none ${
          isInView && !isPaused ? '' : 'stage-paused'
        }`}
      >
        <div className="relative w-full h-full">
          {/* Authentic Brushed-Steel KV Backdrop */}
          {chapter.bgSrc && (
            <SmartLayerImg
              src={chapter.bgSrc}
              alt="Bullseye brushed-steel backdrop"
              priority
              className="pointer-events-none absolute inset-0 w-full h-full object-cover"
            />
          )}

          {/* Subtle Metallic Gleam Sweep */}
          <div
            aria-hidden="true"
            className="anim-steel-gleam pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/12 to-transparent"
          />

          {/* Bottom-Left Shattered Dartboard (Trimmed & Anchored Past Corner to Hide Crop Edge) */}
          {bySlot.dartboard && (
            <button
              type="button"
              {...getLayerProps('dartboard')}
              aria-label={bySlot.dartboard.title}
              className={`absolute left-[-3.5%] bottom-[-5%] h-[54%] z-10 bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'dartboard'
              )}`}
            >
              <div className="anim-board-recoil origin-bottom-left relative h-full">
                {hoveredSlot === 'dartboard' && (
                  <SelectedBeacon
                    color={accentSecondary}
                    className="top-[24%] left-[48%]"
                  />
                )}
                <TrimmedLayerImg
                  src={bySlot.dartboard.src}
                  alt={bySlot.dartboard.title}
                  className="h-full w-auto block object-contain"
                />
                {/* Perspective Shockwave Ring & Smoke Locked Directly on Red Bullseye */}
                <span
                  aria-hidden="true"
                  className="anim-impact-ring pointer-events-none absolute left-[41.5%] top-[64%] z-20 w-24 h-24 rounded-full border-2 border-[#F4EF81]"
                />
                <span
                  aria-hidden="true"
                  className="anim-impact-smoke pointer-events-none absolute left-[41.5%] top-[64%] z-20 w-28 h-28 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,255,255,0.48) 0%, rgba(231,16,36,0.24) 45%, transparent 72%)',
                  }}
                />
              </div>
            </button>
          )}

          {/* Upper-Left Event Wordmark (Height-Locked Clean Proportion) */}
          {bySlot.title && (
            <button
              type="button"
              {...getLayerProps('title')}
              aria-label={bySlot.title.title}
              className={`absolute left-[8%] top-[7%] h-[33%] z-20 bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'title'
              )}`}
            >
              <div className="animate-typo-float relative h-full">
                {hoveredSlot === 'title' && (
                  <SelectedBeacon
                    color={accentSecondary}
                    className="top-1 right-2"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.title.src}
                  alt={bySlot.title.title}
                  priority
                  className="h-full w-auto block object-contain"
                />
              </div>
            </button>
          )}

          {/* Right Mecha Mascot Character (Height-Locked h-[86%] so Head Never Clips) */}
          {bySlot.mecha && (
            <button
              type="button"
              {...getLayerProps('mecha')}
              aria-label={bySlot.mecha.title}
              className={`absolute right-[6%] bottom-[3%] h-[86%] z-20 bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'mecha'
              )}`}
            >
              <div className="anim-mecha-throw relative h-full">
                {hoveredSlot === 'mecha' && (
                  <SelectedBeacon
                    color={accentSecondary}
                    className="top-[14%] left-[22%]"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.mecha.src}
                  alt={bySlot.mecha.title}
                  priority
                  className="h-full w-auto block object-contain"
                />
              </div>
            </button>
          )}

          {/* Foreground Missile Dart Launching Directly Into Center Bullseye */}
          {bySlot.dart && (
            <button
              type="button"
              {...getLayerProps('dart')}
              aria-label={bySlot.dart.title}
              className={`absolute left-[12.5%] bottom-[9.5%] h-[36%] z-[25] bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'dart'
              )}`}
            >
              <div className="anim-dart-launch relative h-full">
                {hoveredSlot === 'dart' && (
                  <SelectedBeacon
                    color={accentSecondary}
                    className="top-[32%] left-[44%]"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.dart.src}
                  alt={bySlot.dart.title}
                  priority
                  className="h-full w-auto block object-contain"
                />
              </div>
            </button>
          )}

          {/* Cursor-Following Hover Tooltip (Desktop) + Scroll-Stop Smart Info Box (Mobile/Tablet) */}
          {!isPaused && !isCompact && hoveredSlot && bySlot[hoveredSlot] && (
            <AdjacentLayerTooltip
              asset={bySlot[hoveredSlot]}
              accentSecondary={accentSecondary}
            />
          )}
          {renderMobileSmartInfo()}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // SCENE 2: FTU OPEN DAY 2025 — MAJESTIC VOYAGE TO THE OPEN SEA
  // --------------------------------------------------------------------------
  if (chapter.sceneType === 'nhts-voyage') {
    return (
      <div
        ref={stageRef}
        style={locked16x9Style}
        className={`relative mx-auto aspect-[16/9] rounded-[24px] overflow-hidden border border-white/15 bg-[#9AD7FF] shadow-[0_24px_64px_rgba(0,0,0,0.65)] select-none ${
          isInView && !isPaused ? '' : 'stage-paused'
        }`}
      >
        <div className="relative w-full h-full">
          {/* Official Sunlit Bridge, City & Ocean Backdrop */}
          {chapter.bgSrc && (
            <SmartLayerImg
              src={chapter.bgSrc}
              alt="FTU Open Day 2025 ocean horizon backdrop"
              priority
              className="anim-nhts-sky pointer-events-none absolute inset-0 w-full h-full object-cover"
            />
          )}

          {/* Prismatic Sunlight God-Rays */}
          <div
            aria-hidden="true"
            className="anim-nhts-prism pointer-events-none absolute -top-12 left-[22%] w-[46%] h-[125%]"
            style={{
              background:
                'linear-gradient(125deg, transparent 15%, rgba(255,255,255,0.42) 45%, rgba(253,224,71,0.18) 58%, transparent 82%)',
            }}
          />

          {/* High-Altitude Sea Wind Ribbons */}
          <span
            aria-hidden="true"
            className="anim-nhts-wind pointer-events-none absolute top-[24%] left-0 w-44 h-[2px] rounded-full bg-gradient-to-r from-transparent via-white/80 to-transparent"
          />
          <span
            aria-hidden="true"
            className="anim-nhts-wind pointer-events-none absolute top-[38%] left-0 w-32 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white/65 to-transparent"
            style={{ animationDelay: '2.4s' }}
          />

          {/* Illuminated Water Wake Beneath the Hull */}
          <div
            aria-hidden="true"
            className="anim-water-wake pointer-events-none absolute left-[10%] bottom-[6%] w-[44%] h-[12%] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255,255,255,0.75) 0%, rgba(56,189,248,0.35) 55%, transparent 78%)',
            }}
          />

          {/* Hero Crimson Container Ship Surging Forward */}
          {bySlot.ship && (
            <button
              type="button"
              {...getLayerProps('ship')}
              aria-label={bySlot.ship.title}
              className={`absolute left-[6%] bottom-[4%] w-[50%] z-20 bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'ship'
              )}`}
            >
              <div className="anim-ship-sail relative w-full">
                {hoveredSlot === 'ship' && (
                  <SelectedBeacon
                    color="#F97316"
                    className="top-[20%] right-[22%]"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.ship.src}
                  alt={bySlot.ship.title}
                  priority
                  className="w-full h-auto block object-contain"
                />
                {/* Dynamic Bow Splash Sparkle */}
                <span
                  aria-hidden="true"
                  className="anim-bow-spray pointer-events-none absolute left-[12%] bottom-[8%] w-[28%] h-[18%] rounded-full"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(255,255,255,0.85) 0%, rgba(186,230,253,0.4) 55%, transparent 78%)',
                  }}
                />
              </div>
            </button>
          )}

          {/* 3D Crystal Ring Typography Over Right Horizon */}
          {bySlot.title && (
            <button
              type="button"
              {...getLayerProps('title')}
              aria-label={bySlot.title.title}
              className={`absolute right-[5%] top-[16%] w-[44%] z-20 bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'title'
              )}`}
            >
              <div className="animate-typo-float relative w-full">
                {hoveredSlot === 'title' && (
                  <SelectedBeacon
                    color="#F97316"
                    className="top-1 left-2"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.title.src}
                  alt={bySlot.title.title}
                  priority
                  className="w-full h-auto block object-contain"
                />
              </div>
            </button>
          )}

          {!isPaused && !isCompact && hoveredSlot && bySlot[hoveredSlot] && (
            <AdjacentLayerTooltip
              asset={bySlot[hoveredSlot]}
              accentSecondary={accentSecondary}
            />
          )}
          {renderMobileSmartInfo()}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // SCENE 3: FTU ADMISSIONS BRAND EXPRESSION — BILLBOARD + 3D POP-ART BURST
  // (Billboard stays clean without hover tooltip; only 3D wordmark shows hover note)
  // --------------------------------------------------------------------------
  if (chapter.sceneType === 'ftu-brand-burst') {
    return (
      <div
        ref={stageRef}
        style={locked16x9Style}
        className={`relative mx-auto aspect-[16/9] rounded-[24px] overflow-hidden border border-white/15 bg-[#120607] shadow-[0_24px_64px_rgba(0,0,0,0.7)] select-none ${
          isInView && !isPaused ? '' : 'stage-paused'
        }`}
      >
        <div className="relative w-full h-full">
          {bySlot.billboard && (
            <button
              type="button"
              onClick={() => onInspectAsset(bySlot.billboard.src)}
              aria-label={bySlot.billboard.title}
              className="absolute inset-0 w-full h-full z-10 bg-transparent border-0 p-0 cursor-pointer focus:outline-none"
            >
              <SmartLayerImg
                src={bySlot.billboard.src}
                alt={bySlot.billboard.title}
                priority
                className="w-full h-full object-cover"
              />
            </button>
          )}

          {bySlot.popwordmark && (
            <button
              type="button"
              {...getLayerProps('popwordmark')}
              aria-label={bySlot.popwordmark.title}
              className="absolute right-[5%] bottom-[8%] w-[36%] z-20 bg-transparent border-0 p-0 cursor-pointer focus:outline-none"
            >
              <div className="anim-pop-burst relative w-full">
                {hoveredSlot === 'popwordmark' && (
                  <SelectedBeacon
                    color={accentSecondary}
                    className="top-1 right-2"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.popwordmark.src}
                  alt={bySlot.popwordmark.title}
                  priority
                  className="w-full h-auto block object-contain"
                />
              </div>
            </button>
          )}

          {!isPaused && !isCompact && hoveredSlot === 'popwordmark' && bySlot.popwordmark && (
            <AdjacentLayerTooltip
              asset={bySlot.popwordmark}
              accentSecondary={accentSecondary}
            />
          )}
          {renderMobileSmartInfo()}
        </div>
      </div>
    );
  }

  return null;
};

const FbVerifiedBadge = () => (
  <svg
    viewBox="0 0 16 16"
    className="w-3.5 h-3.5 shrink-0 inline-block"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="7.5" fill="#1877F2" />
    <path
      d="M5 8.2 7 10.2 11.2 5.8"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const FbGlobeIcon = () => (
  <svg
    viewBox="0 0 16 16"
    className="w-2.5 h-2.5 inline-block shrink-0 text-[#65676B]"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="6" />
    <ellipse cx="8" cy="8" rx="2.8" ry="6" />
    <line x1="2.2" y1="8" x2="13.8" y2="8" />
  </svg>
);

const FbActionIcons = {
  like: (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 10v12" />
      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
    </svg>
  ),
  comment: (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
    </svg>
  ),
  share: (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12v1a8 8 0 0 1 8-8h2" />
      <polyline points="14 2 18 5 14 8" />
      <path d="M18 13v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4" />
    </svg>
  ),
};

const FacebookFeedDevice = ({
  device,
  posts,
  pageInfo,
  project,
  isInView,
  onInspectAsset,
}) => {
  const scrollerRef = useRef(null);
  const postRefs = useRef([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);
  const lastManualRef = useRef(0);
  const lastAutoStepRef = useRef(Date.now());
  const isHoveringRef = useRef(false);
  const isProgrammaticRef = useRef(false);
  const progTimerRef = useRef(null);

  const isMobile = device === 'mobile';
  const idleResumeMs = 3200;
  const autoStepMs = isMobile ? 2100 : 2400;

  useEffect(() => {
    activeIdxRef.current = activeIdx;
  }, [activeIdx]);

  useEffect(() => {
    return () => {
      if (progTimerRef.current) clearTimeout(progTimerRef.current);
    };
  }, []);

  const markManualInteraction = useCallback(() => {
    lastManualRef.current = Date.now();
  }, []);

  const scrollToPost = useCallback((idx, isAuto = false) => {
    const scroller = scrollerRef.current;
    const node = postRefs.current[idx];
    if (!scroller || !node) return;
    if (!isAuto) {
      lastManualRef.current = Date.now();
    } else {
      isProgrammaticRef.current = true;
      if (progTimerRef.current) clearTimeout(progTimerRef.current);
      progTimerRef.current = setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 750);
    }
    const targetTop = Math.max(0, node.offsetTop - 8);
    scroller.scrollTo({ top: targetTop, behavior: 'smooth' });
    setActiveIdx(idx);
    activeIdxRef.current = idx;
  }, []);

  // Smart seamless auto-scroll: yields instantly to user input, pauses on hidden tab or overlay
  useEffect(() => {
    if (!isInView || posts.length <= 1) return;
    const tick = setInterval(() => {
      if (document.hidden || isHoveringRef.current) return;
      const now = Date.now();
      if (now - lastManualRef.current < idleResumeMs) return;
      if (now - lastAutoStepRef.current < autoStepMs) return;

      lastAutoStepRef.current = now;
      const next = (activeIdxRef.current + 1) % posts.length;
      scrollToPost(next, true);
    }, 250);

    return () => clearInterval(tick);
  }, [isInView, posts.length, autoStepMs, scrollToPost]);

  const handleManualScroll = useCallback(() => {
    if (!isProgrammaticRef.current) {
      lastManualRef.current = Date.now();
    }
    const scroller = scrollerRef.current;
    if (!scroller || posts.length <= 1) return;
    const scrollMid = scroller.scrollTop + scroller.clientHeight * 0.34;
    let closest = 0;
    let minDiff = Infinity;
    postRefs.current.forEach((node, idx) => {
      if (!node) return;
      const diff = Math.abs(node.offsetTop - scrollMid);
      if (diff < minDiff) {
        minDiff = diff;
        closest = idx;
      }
    });
    setActiveIdx(closest);
    activeIdxRef.current = closest;
  }, [posts.length]);

  const renderFeedPosts = () => (
    <div
      className={
        isMobile
          ? 'space-y-2 py-2'
          : 'space-y-3.5 py-3.5 px-3 max-w-[465px] mx-auto'
      }
    >
      {posts.map((post, idx) => (
        <article
          key={post.src}
          ref={(el) => {
            postRefs.current[idx] = el;
          }}
          className={`${
            isMobile
              ? 'bg-white border-y border-black/[0.08]'
              : 'rounded-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,0.12)] border border-black/[0.05]'
          } overflow-hidden text-[#050505]`}
        >
          {/* Authentic Facebook Post Header */}
          <div className="flex items-start justify-between gap-2 px-3 pt-2.5 pb-2">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-extrabold text-white shrink-0 ring-2 ring-[#1877F2]/25"
                style={{ backgroundColor: pageInfo?.accent || '#EE0033' }}
              >
                {pageInfo?.badge || 'FB'}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <p className="text-[12.5px] font-semibold leading-tight text-[#050505] truncate">
                    {pageInfo?.name || project?.client}
                  </p>
                  <FbVerifiedBadge />
                </div>
                <div className="flex items-center gap-1 text-[10.5px] text-[#65676B] leading-tight mt-0.5">
                  <span>{(post.fbTime || 'Public').split(' · ')[0]}</span>
                  <span>·</span>
                  <FbGlobeIcon />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[#65676B] pt-0.5 shrink-0">
              <span className="text-xs font-bold tracking-widest leading-none">
                •••
              </span>
              {isMobile && <X className="w-3.5 h-3.5 opacity-70" />}
            </div>
          </div>

          {/* Post Copy */}
          {post.fbText && (
            <p className="px-3 pb-2.5 text-[12px] leading-[1.38] text-[#050505] text-pretty">
              {post.fbText}
            </p>
          )}

          {/* Edge-to-Edge Clickable Post Graphic */}
          <button
            type="button"
            onClick={() => onInspectAsset(post.src)}
            className="group relative block w-full bg-[#F0F2F5] cursor-pointer focus:outline-none overflow-hidden"
            aria-label={`Inspect ${post.title}`}
          >
            <DesignAssetImage
              src={post.src}
              alt={post.title}
              projectId={project?.id}
              accent={project?.accent}
              accentSecondary={project?.accentSecondary}
              fit="natural"
              bg="#F0F2F5"
              eager
            />
            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 text-white font-mono-tech text-[9.5px] opacity-0 group-hover:opacity-100 transition-opacity duration-150">
              <Maximize2 className="w-2.5 h-2.5" />
              <span>Zoom</span>
            </span>
          </button>

          {/* Reactions & Metrics Bar */}
          <div className="mx-3 py-2 flex items-center justify-between text-[11px] text-[#65676B] border-b border-[#CED0D4]/60">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex items-center -space-x-1">
                <span className="w-[17px] h-[17px] rounded-full bg-[#1877F2] ring-1 ring-white flex items-center justify-center">
                  <svg
                    viewBox="0 0 16 16"
                    className="w-2.5 h-2.5 fill-white"
                    aria-hidden="true"
                  >
                    <path d="M5.5 7.5V13h-2V7.5h2Zm1 5.5V7.3l2.2-3.6c.3-.5 1-.4 1.1.2l-.3 2.6h2.7c.7 0 1.2.6 1.1 1.3l-.7 3.9c-.1.7-.7 1.3-1.4 1.3H6.5Z" />
                  </svg>
                </span>
                <span className="w-[17px] h-[17px] rounded-full bg-[#F33E58] ring-1 ring-white flex items-center justify-center">
                  <svg
                    viewBox="0 0 16 16"
                    className="w-2.5 h-2.5 fill-white"
                    aria-hidden="true"
                  >
                    <path d="M8 13.4s-4.7-3-4.7-6.3A2.7 2.7 0 0 1 8 5.2a2.7 2.7 0 0 1 4.7 1.9c0 3.3-4.7 6.3-4.7 6.3Z" />
                  </svg>
                </span>
              </span>
              <span>{post.fbStats?.likes || '1.2K'}</span>
            </span>
            <span>
              {post.fbStats?.comments || '84'} comments ·{' '}
              {post.fbStats?.shares || '150'} shares
            </span>
          </div>

          {/* Authentic Like / Comment / Share Action Row */}
          <div className="grid grid-cols-3 px-2 py-1 text-[11.5px] font-semibold text-[#65676B]">
            <span className="flex items-center justify-center gap-1.5 py-1.5 rounded-md">
              {FbActionIcons.like}
              <span>Like</span>
            </span>
            <span className="flex items-center justify-center gap-1.5 py-1.5 rounded-md">
              {FbActionIcons.comment}
              <span>Comment</span>
            </span>
            <span className="flex items-center justify-center gap-1.5 py-1.5 rounded-md">
              {FbActionIcons.share}
              <span>Share</span>
            </span>
          </div>
        </article>
      ))}
    </div>
  );

  // Clean Minimal Pagination Strip (No Auto/Manual toggle button)
  const renderPagination = () => (
    <div className="mt-3.5 flex items-center justify-center gap-3">
      <button
        type="button"
        onClick={() =>
          scrollToPost((activeIdx - 1 + posts.length) % posts.length, false)
        }
        aria-label="Previous post"
        className="w-6 h-6 rounded-full bg-white/[0.07] hover:bg-white/18 border border-white/12 flex items-center justify-center text-white transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
      </button>

      <div className="flex items-center gap-1.5">
        {posts.map((post, idx) => (
          <button
            key={post.src}
            type="button"
            onClick={() => scrollToPost(idx, false)}
            aria-label={`Jump to post ${idx + 1}: ${post.title}`}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              activeIdx === idx
                ? 'w-5 bg-white'
                : 'w-1.5 bg-white/25 hover:bg-white/55'
            }`}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollToPost((activeIdx + 1) % posts.length, false)}
        aria-label="Next post"
        className="w-6 h-6 rounded-full bg-white/[0.07] hover:bg-white/18 border border-white/12 flex items-center justify-center text-white transition-colors cursor-pointer"
      >
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  // --------------------------------------------------------------------------
  // REALISTIC IPHONE 16 PRO (NATURAL TITANIUM) + FACEBOOK IOS APP
  // --------------------------------------------------------------------------
  if (isMobile) {
    return (
      <div
        onMouseEnter={() => {
          isHoveringRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveringRef.current = false;
          lastAutoStepRef.current = Date.now() - Math.floor(autoStepMs * 0.6);
        }}
        className="flex flex-col items-center w-full"
      >
        <div className="w-full max-w-[336px]">
          <p className="font-mono-tech text-[10.5px] text-white/60 mb-2.5 text-center">
            {pageInfo?.mobileLabel || 'Mobile Feed'}
          </p>

          {/* Precision Titanium iPhone 16 Pro Frame with Physical Hardware Buttons */}
          <div className="relative mx-auto px-[3px]">
            {/* Left Side Buttons: Action + Volume Up + Volume Down */}
            <span
              aria-hidden="true"
              className="absolute left-0 top-[92px] w-[3px] h-6 rounded-l-sm bg-gradient-to-b from-[#9A9AA6] via-[#5C5C66] to-[#3A3A44]"
            />
            <span
              aria-hidden="true"
              className="absolute left-0 top-[132px] w-[3px] h-11 rounded-l-sm bg-gradient-to-b from-[#9A9AA6] via-[#5C5C66] to-[#3A3A44]"
            />
            <span
              aria-hidden="true"
              className="absolute left-0 top-[186px] w-[3px] h-11 rounded-l-sm bg-gradient-to-b from-[#9A9AA6] via-[#5C5C66] to-[#3A3A44]"
            />
            {/* Right Side Power Button */}
            <span
              aria-hidden="true"
              className="absolute right-0 top-[148px] w-[3px] h-16 rounded-r-sm bg-gradient-to-b from-[#9A9AA6] via-[#5C5C66] to-[#3A3A44]"
            />

            {/* Outer Brushed Titanium Bezel */}
            <div className="rounded-[48px] p-[3px] bg-gradient-to-br from-[#8E8E98] via-[#3A3A42] to-[#6A6A74] shadow-[0_28px_70px_rgba(0,0,0,0.8)]">
              {/* Inner Deep Black OLED Glass Border */}
              <div className="rounded-[45px] p-[8px] bg-[#070709] ring-1 ring-inset ring-white/10">
                <div className="rounded-[38px] bg-[#E4E6EB] overflow-hidden flex flex-col h-[548px] sm:h-[580px]">
                  {/* iOS Status Bar + Realistic Dynamic Island */}
                  <div className="relative bg-white px-6 pt-2.5 pb-1.5 flex items-center justify-between text-[11px] font-semibold tracking-tight text-[#050505] shrink-0">
                    <span>9:41</span>
                    <div className="w-[92px] h-[24px] rounded-full bg-[#050507] flex items-center justify-end pr-2 shadow-inner">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          background:
                            'radial-gradient(circle at 35% 35%, #2C3E75 0%, #0D1224 55%, #000000 100%)',
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 text-[#050505]">
                      {/* Cellular Signal Bars */}
                      <svg viewBox="0 0 16 11" className="w-3.5 h-2.5 fill-current" aria-hidden="true">
                        <rect x="0.5" y="7" width="2.4" height="4" rx="0.6" />
                        <rect x="4.5" y="5" width="2.4" height="6" rx="0.6" />
                        <rect x="8.5" y="2.8" width="2.4" height="8.2" rx="0.6" />
                        <rect x="12.5" y="0.5" width="2.4" height="10.5" rx="0.6" />
                      </svg>
                      {/* Wi-Fi Arcs */}
                      <svg viewBox="0 0 16 12" className="w-3.5 h-2.5 fill-current" aria-hidden="true">
                        <path d="M8 9.2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm-3.1-1.9a4.7 4.7 0 0 1 6.2 0 .7.7 0 0 1-.95 1.03 3.3 3.3 0 0 0-4.3 0 .7.7 0 0 1-.95-1.03Zm-2.5-2.5a8.2 8.2 0 0 1 11.2 0 .7.7 0 0 1-.96 1.02 6.8 6.8 0 0 0-9.28 0 .7.7 0 0 1-.96-1.02Z" />
                      </svg>
                      {/* Battery */}
                      <span className="inline-flex items-center">
                        <span className="w-[20px] h-[10px] rounded-[3px] border border-[#050505]/70 p-[1.5px] flex items-center">
                          <span className="w-[82%] h-full rounded-[1.5px] bg-[#050505]" />
                        </span>
                        <span className="w-[1.5px] h-1 rounded-r-sm bg-[#050505]/60 ml-[1px]" />
                      </span>
                    </div>
                  </div>

                  {/* Authentic Facebook iOS Header */}
                  <div className="bg-white px-3.5 pt-1 pb-2 flex items-center justify-between shrink-0">
                    <span className="text-[21px] font-extrabold tracking-[-0.04em] leading-none text-[#1877F2]">
                      facebook
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-7 h-7 rounded-full bg-[#E4E6EB] flex items-center justify-center text-[#050505] text-base font-semibold leading-none">
                        +
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#E4E6EB] flex items-center justify-center text-[#050505]">
                        <Search className="w-3.5 h-3.5" />
                      </span>
                      <span className="relative w-7 h-7 rounded-full bg-[#E4E6EB] flex items-center justify-center text-[#050505]">
                        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                          <path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.9 1.44 5.49 3.7 7.18V22l3.4-1.87c.91.25 1.88.39 2.9.39 5.52 0 10-4.14 10-9.25S17.52 2 12 2Zm1.02 12.45-2.55-2.72-4.97 2.72 5.47-5.8 2.61 2.72 4.91-2.72-5.47 5.8Z" />
                        </svg>
                        <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#E41E3F] text-white text-[8px] font-bold flex items-center justify-center">
                          2
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Facebook iOS 5-Tab Navigation Bar */}
                  <div className="bg-white border-b border-[#CED0D4]/80 grid grid-cols-5 px-2 shrink-0">
                    {/* Home (Active) */}
                    <div className="py-2 flex justify-center border-b-[2.5px] border-[#1877F2] text-[#1877F2]">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                        <path d="M12 3 3 10.5V21h6v-6h6v6h6V10.5L12 3Z" />
                      </svg>
                    </div>
                    {/* Video */}
                    <div className="py-2 flex justify-center text-[#65676B]">
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                        <rect x="3" y="5" width="18" height="14" rx="3" />
                        <polygon points="10 9 15 12 10 15 10 9" fill="currentColor" stroke="none" />
                      </svg>
                    </div>
                    {/* Friends */}
                    <div className="py-2 flex justify-center text-[#65676B]">
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                        <circle cx="9" cy="8" r="3" />
                        <path d="M3 19a6 6 0 0 1 12 0" />
                        <circle cx="17" cy="9" r="2.2" />
                        <path d="M15.5 19a4.5 4.5 0 0 1 6 0" />
                      </svg>
                    </div>
                    {/* Notifications */}
                    <div className="py-2 flex justify-center text-[#65676B]">
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                      </svg>
                    </div>
                    {/* Menu */}
                    <div className="py-2 flex justify-center items-center">
                      <span
                        className="w-4 h-4 rounded-full text-[7px] font-bold text-white flex items-center justify-center"
                        style={{ backgroundColor: pageInfo?.accent || '#EE0033' }}
                      >
                        {pageInfo?.badge?.slice(0, 1) || 'N'}
                      </span>
                    </div>
                  </div>

                  {/* Real Scrollable Mobile Feed Viewport */}
                  <div
                    ref={scrollerRef}
                    onScroll={handleManualScroll}
                    onWheel={markManualInteraction}
                    onTouchStart={markManualInteraction}
                    onPointerDown={markManualInteraction}
                    className="modal-scroll-area flex-1 overflow-y-auto bg-[#C9CCD1]"
                  >
                    {renderFeedPosts()}
                  </div>

                  {/* iOS Home Indicator */}
                  <div className="bg-white py-2 flex justify-center border-t border-black/[0.05] shrink-0">
                    <span className="w-28 h-[4px] rounded-full bg-[#050505]/85" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {renderPagination()}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // REALISTIC MACBOOK PRO (SPACE BLACK ALUMINUM) + FACEBOOK DESKTOP WEB
  // --------------------------------------------------------------------------
  return (
    <div
      onMouseEnter={() => {
        isHoveringRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveringRef.current = false;
        lastAutoStepRef.current = Date.now() - Math.floor(autoStepMs * 0.6);
      }}
      className="flex flex-col w-full"
    >
      <p className="font-mono-tech text-[10.5px] text-white/60 mb-2.5 text-center">
        {pageInfo?.desktopLabel || 'MacBook Feed'}
      </p>

      {/* MacBook Pro Display Assembly (Slightly narrower than Aluminum Base) */}
      <div className="w-[94%] mx-auto">
        <div className="rounded-t-[18px] rounded-b-[4px] p-[2px] bg-gradient-to-b from-[#6B6E7A] via-[#2C2D34] to-[#1A1B20] shadow-[0_24px_65px_rgba(0,0,0,0.75)]">
          <div className="rounded-t-[16px] rounded-b-[3px] p-[8px] pb-[10px] bg-[#060608] relative">
            {/* Authentic MacBook Pro Top Notch + Camera Lens */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 z-30 w-24 h-4 rounded-b-[9px] bg-[#060608] flex items-center justify-center">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 35% 35%, #3B82F6 0%, #0F172A 60%, #000000 100%)',
                }}
              />
            </div>

            {/* macOS Display Screen */}
            <div className="rounded-[8px] bg-[#F0F2F5] overflow-hidden flex flex-col h-[495px] sm:h-[530px]">
              {/* macOS Safari Browser Chrome */}
              <div className="bg-[#EFEFF2] px-3 pt-4 pb-2 border-b border-black/[0.09] flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] ring-1 ring-black/10" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] ring-1 ring-black/10" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F] ring-1 ring-black/10" />
                </div>

                <div className="hidden sm:flex items-center gap-1 text-[#6B7280] shrink-0">
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <ChevronRight className="w-3.5 h-3.5 opacity-45" />
                </div>

                {/* Safari Unified URL Pill */}
                <div className="flex-1 max-w-sm mx-auto px-3 py-1 rounded-md bg-white/95 border border-black/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] flex items-center justify-center gap-1.5 text-[10.5px] text-[#374151] truncate">
                  <Lock className="w-2.5 h-2.5 text-[#6B7280] shrink-0" />
                  <span className="truncate font-medium">
                    {pageInfo?.urlPath || 'facebook.com'}
                  </span>
                </div>

                <span className="w-10 hidden sm:inline-block shrink-0" />
              </div>

              {/* Authentic Facebook Desktop Top Navbar */}
              <div className="bg-white px-3.5 h-11 border-b border-[#DDDFE2] shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex items-center justify-between gap-2 shrink-0">
                {/* Left: Iconic Blue f + Search Pill */}
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-[#1877F2] text-white font-extrabold text-[19px] leading-none flex items-end justify-center pb-0.5 shrink-0">
                    f
                  </span>
                  <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F0F2F5] text-[11px] text-[#65676B] w-36">
                    <Search className="w-3 h-3 shrink-0" />
                    <span className="truncate">Search Facebook</span>
                  </div>
                </div>

                {/* Center: 4 Facebook Desktop Nav Tabs */}
                <div className="flex items-stretch h-full gap-1 sm:gap-2">
                  <div className="px-3 sm:px-5 flex items-center border-b-[3px] border-[#1877F2] text-[#1877F2]">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                      <path d="M12 3 3 10.5V21h6v-6h6v6h6V10.5L12 3Z" />
                    </svg>
                  </div>
                  <div className="px-3 sm:px-5 flex items-center text-[#65676B]">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="3" />
                      <polygon points="10 9 15 12 10 15 10 9" fill="currentColor" stroke="none" />
                    </svg>
                  </div>
                  <div className="px-3 sm:px-5 flex items-center text-[#65676B]">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <circle cx="9" cy="8" r="3" />
                      <path d="M3 19a6 6 0 0 1 12 0" />
                      <circle cx="17" cy="9" r="2.2" />
                    </svg>
                  </div>
                </div>

                {/* Right: Utility Action Circles */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-7 h-7 rounded-full bg-[#E4E6EB] flex items-center justify-center text-[#050505]">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                      <path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.9 1.44 5.49 3.7 7.18V22l3.4-1.87c.91.25 1.88.39 2.9.39 5.52 0 10-4.14 10-9.25S17.52 2 12 2Zm1.02 12.45-2.55-2.72-4.97 2.72 5.47-5.8 2.61 2.72 4.91-2.72-5.47 5.8Z" />
                    </svg>
                  </span>
                  <span className="relative w-7 h-7 rounded-full bg-[#E4E6EB] flex items-center justify-center text-[#050505]">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9Zm-4.27 13a2 2 0 0 1-3.46 0" />
                    </svg>
                    <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#E41E3F] text-white text-[8px] font-bold flex items-center justify-center">
                      3
                    </span>
                  </span>
                  <span
                    className="w-7 h-7 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
                    style={{ backgroundColor: pageInfo?.accent || '#EE0033' }}
                  >
                    {pageInfo?.badge || 'FB'}
                  </span>
                </div>
              </div>

              {/* Authentic Facebook Desktop Workspace (Left Rail + Centered Feed) */}
              <div className="flex-1 flex min-h-0 bg-[#F0F2F5]">
                {/* Compact Facebook Left Navigation Rail */}
                <aside className="hidden md:flex w-[156px] shrink-0 flex-col gap-1 p-2.5 border-r border-black/[0.04] text-[#050505] select-none">
                  <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-black/[0.04]">
                    <span
                      className="w-6 h-6 rounded-full text-[8px] font-extrabold text-white flex items-center justify-center shrink-0"
                      style={{ backgroundColor: pageInfo?.accent || '#EE0033' }}
                    >
                      {pageInfo?.badge || 'FB'}
                    </span>
                    <span className="text-[11px] font-semibold truncate">
                      {pageInfo?.name}
                    </span>
                  </div>
                  {['Feeds', 'Events', 'Groups', 'Videos', 'Saved'].map(
                    (label) => (
                      <div
                        key={label}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-[11px] font-medium text-[#4B5563]"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#1877F2]/12 text-[#1877F2] flex items-center justify-center text-[9px] font-bold shrink-0">
                          •
                        </span>
                        <span className="truncate">{label}</span>
                      </div>
                    )
                  )}
                </aside>

                {/* Scrollable Desktop News Feed */}
                <div
                  ref={scrollerRef}
                  onScroll={handleManualScroll}
                  onWheel={markManualInteraction}
                  onTouchStart={markManualInteraction}
                  onPointerDown={markManualInteraction}
                  className="modal-scroll-area flex-1 overflow-y-auto"
                >
                  {renderFeedPosts()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Realistic Tapered Aluminum MacBook Pro Unibody Base + Thumb Scoop */}
      <div className="relative w-full">
        {/* Top Metallic Specular Rim */}
        <div className="h-[3px] w-full rounded-t-[2px] bg-gradient-to-r from-[#3D3F4A] via-[#8E91A0] to-[#3D3F4A]" />
        {/* Main Machined Aluminum Chassis */}
        <div className="relative w-full h-[14px] rounded-b-[14px] bg-gradient-to-b from-[#555866] via-[#2C2E37] to-[#17181E] border-x border-b border-white/15 shadow-[0_18px_36px_rgba(0,0,0,0.75)]">
          {/* Precision Center Thumb Opening Notch */}
          <span className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-[6px] rounded-b-lg bg-gradient-to-b from-[#17181E] to-[#262832] border-x border-b border-white/10" />
        </div>
        {/* Subtle Rubber Feet */}
        <div className="flex justify-between px-10">
          <span className="w-8 h-[2.5px] rounded-b-full bg-[#09090D]" />
          <span className="w-8 h-[2.5px] rounded-b-full bg-[#09090D]" />
        </div>
      </div>

      {renderPagination()}
    </div>
  );
};

export const FacebookMockupShowcase = ({ chapter, project, onInspectAsset, isPaused = false }) => {
  const isCompact = useCompactTouchViewport();
  const containerRef = useRef(null);
  const carouselRef = useRef(null);
  const [isInView, setIsInView] = useState(true);
  const [mobileFilter, setMobileFilter] = useState('all'); // all | mobile | desktop
  const [mobileIdx, setMobileIdx] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const mobilePosts = useMemo(
    () => (chapter.assets || []).filter((a) => a.device === 'mobile'),
    [chapter.assets]
  );
  const desktopPosts = useMemo(
    () => (chapter.assets || []).filter((a) => a.device === 'desktop'),
    [chapter.assets]
  );

  const compactPosts = useMemo(() => {
    const all = chapter.assets || [];
    if (mobileFilter === 'mobile') return mobilePosts;
    if (mobileFilter === 'desktop') return desktopPosts;
    return all;
  }, [chapter.assets, mobileFilter, mobilePosts, desktopPosts]);

  useEffect(() => {
    setMobileIdx(0);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [mobileFilter, chapter.index]);

  const scrollCompactTo = useCallback((idx) => {
    const rail = carouselRef.current;
    if (!rail) return;
    const target = rail.children[idx];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    setMobileIdx(idx);
  }, []);

  const handleCompactScroll = useCallback(() => {
    const rail = carouselRef.current;
    if (!rail || compactPosts.length <= 1) return;
    const center = rail.scrollLeft + rail.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(rail.children).forEach((child, idx) => {
      const mid = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(mid - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = idx;
      }
    });
    if (best !== mobileIdx) setMobileIdx(best);
  }, [mobileIdx, compactPosts.length]);

  if (isCompact) {
    const accentSecondary = project?.accentSecondary || '#FFD147';
    const hasBothFormats = mobilePosts.length > 0 && desktopPosts.length > 0;
    return (
      <div ref={containerRef} className="space-y-3 select-none">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5">
            {hasBothFormats ? (
              [
                { id: 'all', label: `All (${(chapter.assets || []).length})` },
                { id: 'mobile', label: `Square (${mobilePosts.length})` },
                { id: 'desktop', label: `Wide (${desktopPosts.length})` },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMobileFilter(opt.id)}
                  className={`px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-semibold transition-colors cursor-pointer ${
                    mobileFilter === opt.id
                      ? 'text-[#0E1017]'
                      : 'bg-white/[0.08] text-white/75'
                  }`}
                  style={
                    mobileFilter === opt.id
                      ? { backgroundColor: accentSecondary }
                      : undefined
                  }
                >
                  {opt.label}
                </button>
              ))
            ) : (
              <span className="font-mono-tech text-[10.5px] text-white/65">
                {chapter.fbPage?.name || 'Social Posts'}
              </span>
            )}
          </div>

          <span className="font-mono-tech text-[10px] text-white/55">
            {Math.min(mobileIdx + 1, compactPosts.length)} / {compactPosts.length} · Swipe ↔
          </span>
        </div>

        <div
          ref={carouselRef}
          onScroll={handleCompactScroll}
          className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar touch-pan-x pb-1 -mx-1 px-1"
        >
          {compactPosts.map((post) => (
            <article
              key={post.src}
              className="w-[86%] sm:w-[66%] shrink-0 snap-center rounded-2xl overflow-hidden bg-[#141722] border border-white/12 flex flex-col justify-between shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
            >
              <button
                type="button"
                onClick={() => onInspectAsset(post.src)}
                aria-label={`Inspect ${post.title}`}
                className="relative block w-full bg-[#090B11] text-left focus:outline-none cursor-pointer"
              >
                <DesignAssetImage
                  src={post.src}
                  alt={post.title}
                  projectId={project?.id}
                  accent={project?.accent}
                  accentSecondary={project?.accentSecondary}
                  fit="natural"
                  bg="#090B11"
                  eager
                />
                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 font-mono-tech text-[9.5px] text-white/90">
                  <Maximize2 className="w-2.5 h-2.5" />
                  <span>Zoom</span>
                </span>
              </button>

              <div className="p-3.5 border-t border-white/[0.08] space-y-1">
                <p className="font-syne text-xs sm:text-sm font-bold text-[#FAF8F5] leading-snug text-balance">
                  {post.title}
                </p>
                {post.caption && (
                  <p className="text-[11px] text-[#CBD0E0] leading-relaxed line-clamp-2 text-pretty">
                    {post.caption}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>

        {compactPosts.length > 1 && (
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() =>
                scrollCompactTo(
                  (mobileIdx - 1 + compactPosts.length) % compactPosts.length
                )
              }
              aria-label="Previous post"
              className="w-8 h-8 rounded-full bg-white/[0.08] active:bg-white/20 border border-white/12 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {compactPosts.map((post, idx) => (
                <button
                  key={post.src}
                  type="button"
                  onClick={() => scrollCompactTo(idx)}
                  aria-label={`Post ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    mobileIdx === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/25'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollCompactTo((mobileIdx + 1) % compactPosts.length)}
              aria-label="Next post"
              className="w-8 h-8 rounded-full bg-white/[0.08] active:bg-white/20 border border-white/12 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative rounded-[26px] border border-white/12 bg-[#0A0A0F] p-5 sm:p-8 overflow-hidden"
      style={{
        backgroundImage: `radial-gradient(ellipse 65% 45% at 22% 18%, ${
          project?.accent || '#EE0033'
        }18 0%, transparent 65%), radial-gradient(ellipse 55% 45% at 82% 80%, rgba(24,119,242,0.12) 0%, transparent 65%)`,
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-9 items-start">
        {mobilePosts.length > 0 && (
          <div className="lg:col-span-5 flex justify-center">
            <FacebookFeedDevice
              device="mobile"
              posts={mobilePosts}
              pageInfo={chapter.fbPage}
              project={project}
              isInView={isInView && !isPaused}
              onInspectAsset={onInspectAsset}
            />
          </div>
        )}

        {desktopPosts.length > 0 && (
          <div
            className={
              mobilePosts.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
            }
          >
            <FacebookFeedDevice
              device="desktop"
              posts={desktopPosts}
              pageInfo={chapter.fbPage}
              project={project}
              isInView={isInView && !isPaused}
              onInspectAsset={onInspectAsset}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export const ItemShowcaseStage = ({ chapter, project, onInspectAsset, isPaused = false }) => {
  const isCompact = useCompactTouchViewport();
  const [activeSlot, setActiveSlot] = useState(null);
  const [isInView, setIsInView] = useState(true);
  const containerRef = useRef(null);
  const itemNodesRef = useRef({});
  const activeSlotRef = useRef(null);

  const setHoveredItem = useCallback((nextSlot) => {
    if (activeSlotRef.current === nextSlot) return;
    activeSlotRef.current = nextSlot;
    setActiveSlot(nextSlot);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    const scroller = el?.closest('.modal-scroll-area');
    if (!scroller) return;
    const onModalScroll = () => {
      if (activeSlotRef.current !== null) {
        activeSlotRef.current = null;
        setActiveSlot(null);
      }
    };
    scroller.addEventListener('scroll', onModalScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onModalScroll);
    };
  }, []);

  const assets = chapter.assets || [];
  const bySlot = useMemo(() => {
    const map = {};
    assets.forEach((item) => {
      if (item.slot) map[item.slot] = item;
    });
    return map;
  }, [assets]);

  const accent = project?.accent || '#FF5E3A';
  const accentSecondary = project?.accentSecondary || '#FFD147';
  const highlightedSlot = isCompact ? null : activeSlot;

  const getItemHandlers = (slot) => {
    const target = bySlot[slot];
    return {
      onClick: () => {
        setHoveredItem(null);
        if (target) onInspectAsset(target.src);
      },
      onPointerEnter: (e) => {
        if (e?.pointerType === 'touch' || isCompact) return;
        updatePointerFromEvent(e);
        setHoveredItem(slot);
      },
      onPointerMove: (e) => {
        if (e?.pointerType === 'touch' || isCompact) return;
        updatePointerFromEvent(e);
        if (activeSlotRef.current !== slot) {
          setHoveredItem(slot);
        }
      },
      onPointerLeave: () => {
        if (isCompact) return;
        if (activeSlotRef.current === slot) {
          setHoveredItem(null);
        }
      },
      onFocus: (e) => {
        if (isCompact) return;
        updatePointerFromElement(e.currentTarget);
        setHoveredItem(slot);
      },
      onBlur: () => {
        if (isCompact) return;
        if (activeSlotRef.current === slot) {
          setHoveredItem(null);
        }
      },
    };
  };

  const getDimClass = (slot) => {
    if (isCompact || !highlightedSlot) return 'opacity-100';
    if (highlightedSlot === slot) return 'opacity-100 z-30';
    return 'opacity-40';
  };

  const renderMobileItemInfo = () => null;

  // Floating Collectible Object (Auto-Trimmed to Real Object Bounds, Zero Shine, Inline Tooltip)
  const renderCollectibleItem = ({
    slot,
    wrapperClass = '',
    imgSizeClass = '',
    fullWidth = false,
    floatVariant = 'a',
    floatDelay = '0s',
    floorWidth = 'w-[68%]',
    tooltipAlign = 'left-1/2 -translate-x-1/2',
  }) => {
    const item = bySlot[slot];
    if (!item) return null;
    const isSelected = highlightedSlot === slot;

    return (
      <button
        key={slot}
        ref={(el) => {
          if (el) itemNodesRef.current[slot] = el;
          else delete itemNodesRef.current[slot];
        }}
        type="button"
        {...getItemHandlers(slot)}
        aria-label={`${item.title} - ${item.scaleTag || 'Inspect item'}`}
        className={`group relative flex flex-col items-center justify-end bg-transparent border-0 p-1.5 cursor-pointer focus:outline-none transition-opacity duration-150 ${getDimClass(
          slot
        )} ${wrapperClass}`}
      >
        {/* Auto-Trimmed Levitating Object (Pure Scale Lift, Zero Shine) */}
        <div
          className={`relative flex items-end justify-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            fullWidth ? 'w-full' : ''
          } ${
            isSelected
              ? '-translate-y-2 scale-[1.04]'
              : 'lg:group-hover:-translate-y-1.5 lg:group-hover:scale-[1.03]'
          }`}
        >
          <div
            className={`relative flex items-end justify-center ${
              fullWidth ? 'w-full' : ''
            } ${
              floatVariant === 'a' ? 'anim-collectible-a' : 'anim-collectible-b'
            }`}
            style={{ animationDelay: floatDelay }}
          >
            {isSelected && (
              <SelectedBeacon color={accentSecondary} className="-top-1 -right-1" />
            )}
            <TrimmedLayerImg
              src={item.src}
              alt={item.title}
              className={`${
                fullWidth ? 'w-full' : 'w-auto'
              } object-contain select-none ${imgSizeClass}`}
            />
          </div>
        </div>

        {/* Soft Ground Contact Shadow */}
        {/* Minimal Floating Item Name (Fixed 2-Line Slot Keeps All Ground Baselines Aligned) */}
        <span
          className={`mt-2 min-h-[2.35rem] w-full ${
            fullWidth ? 'max-w-[320px]' : 'max-w-[168px]'
          } flex items-start justify-center font-syne text-xs font-bold leading-snug text-center text-balance transition-colors duration-200 pointer-events-none ${
            isSelected ? 'text-[#F4EF81]' : 'text-white/85'
          }`}
        >
          {item.title}
        </span>
      </button>
    );
  };

  // --------------------------------------------------------------------------
  // SHOWCASE A: BULLSEYE IN S19HT - OFFLINE PRINT & MERCH (SINGLE BASELINE)
  // Auto-trimmed real scale: Tri-Fold Flyer (A4) > Sticker Pack > 5cm Keychains
  // --------------------------------------------------------------------------
  if (chapter.sceneType === 'bullseye-armory') {
    return (
      <div
        ref={containerRef}
        className={`relative rounded-[26px] border border-white/12 bg-[#07080C] shadow-[0_24px_64px_rgba(0,0,0,0.65)] ${
          isInView && !isPaused ? '' : 'stage-paused'
        }`}
      >
        <div
          className="relative rounded-[26px] px-5 sm:px-10 pt-10 pb-8 sm:pt-12 sm:pb-10"
          style={{
            backgroundImage: `
              radial-gradient(ellipse 66% 52% at 32% 48%, rgba(56,189,248,0.14) 0%, transparent 68%),
              radial-gradient(ellipse 50% 48% at 76% 48%, rgba(231,16,36,0.2) 0%, transparent 66%),
              radial-gradient(ellipse 88% 28% at 50% 95%, rgba(255,255,255,0.06) 0%, transparent 72%)
            `,
          }}
        >
          {/* Single Grounded Display Floor */}
          <div className="relative z-20 flex flex-col md:flex-row items-center md:items-end justify-center gap-8 sm:gap-12 lg:gap-16 min-h-[340px] sm:min-h-[400px]">
            {/* 1. Tri-Fold Flyer — Largest Real-World Print Piece */}
            {renderCollectibleItem({
              slot: 'flyer',
              wrapperClass: 'min-w-[210px]',
              imgSizeClass: 'h-[260px] sm:h-[350px] max-w-[520px]',
              floatVariant: 'a',
              floatDelay: '0s',
              floorWidth: 'w-[78%]',
              tooltipAlign: 'left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0',
            })}

            {/* 2. Die-Cut Sticker Pack — Medium Pouch Scale */}
            {renderCollectibleItem({
              slot: 'sticker',
              wrapperClass: 'min-w-[185px]',
              imgSizeClass: 'h-[195px] sm:h-[255px] max-w-[300px]',
              floatVariant: 'b',
              floatDelay: '0.7s',
              floorWidth: 'w-[62%]',
            })}

            {/* 3. Acrylic Dart Keychains — Realistic Compact 5cm Scale */}
            {renderCollectibleItem({
              slot: 'keychain',
              wrapperClass: 'min-w-[165px]',
              imgSizeClass: 'h-[130px] sm:h-[168px] max-w-[205px]',
              floatVariant: 'a',
              floatDelay: '1.4s',
              floorWidth: 'w-[56%]',
            })}
          </div>
        </div>

        <CursorFollowTooltip
          visible={!isPaused && !isCompact && Boolean(activeSlot && bySlot[activeSlot])}
          badge={
            activeSlot && bySlot[activeSlot]
              ? bySlot[activeSlot].scaleTag ||
                bySlot[activeSlot].creditBadge ||
                'Item'
              : ''
          }
          actionLabel="Click to view"
          title={activeSlot && bySlot[activeSlot]?.title}
          caption={activeSlot && bySlot[activeSlot]?.caption}
          accentSecondary={accentSecondary}
        />
        {renderMobileItemInfo()}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // SHOWCASE B: FTU OPEN DAY 2025 - OFFLINE VENUE & TABLETOP (REAL SCALE)
  // Auto-trimmed true object bounds:
  //   Tier 1 (Venue Meters): Overhead Banner + Check-In Wall + Tall Pole Flags
  //   Tier 2 (Tabletop cm): Printed Handbook Trio + Handheld Paper Gift Bags
  //   Tier 3 (Grounded Kit): Complete POSM & Stationery Flatlay
  // --------------------------------------------------------------------------
  if (chapter.sceneType === 'nhts-ecosystem') {
    return (
      <div
        ref={containerRef}
        className={`relative rounded-[26px] border border-white/12 bg-[#060912] shadow-[0_24px_64px_rgba(0,0,0,0.65)] ${
          isInView && !isPaused ? '' : 'stage-paused'
        }`}
      >
        <div
          className="relative rounded-[26px] px-5 sm:px-9 pt-9 pb-8 sm:pt-11 sm:pb-10 space-y-12"
          style={{
            backgroundImage: `
              radial-gradient(ellipse 75% 38% at 50% 8%, rgba(56,189,248,0.2) 0%, transparent 66%),
              radial-gradient(ellipse 52% 38% at 24% 52%, rgba(59,130,246,0.14) 0%, transparent 68%),
              radial-gradient(ellipse 48% 36% at 80% 74%, rgba(249,115,22,0.12) 0%, transparent 68%)
            `,
          }}
        >
          {/* TIER 1: LARGE-FORMAT VENUE SIGNAGE (METERS SCALE) */}
          <div className="relative z-20 space-y-10">
            {/* Suspended Overhead Venue Banner — Bold Full-Span Scale */}
            <div className="flex justify-center">
              {renderCollectibleItem({
                slot: 'banner',
                fullWidth: true,
                wrapperClass: 'w-full max-w-[1260px]',
                imgSizeClass: 'max-h-[300px] sm:max-h-[430px]',
                floatVariant: 'a',
                floatDelay: '0s',
                floorWidth: 'w-[80%]',
              })}
            </div>

            {/* Grounded Campus Structures: Check-In Backdrop + Tall Street Pole Flags */}
            <div className="flex flex-col md:flex-row items-center md:items-end justify-center gap-8 lg:gap-14">
              {renderCollectibleItem({
                slot: 'backdrop',
                wrapperClass: 'min-w-[210px]',
                imgSizeClass: 'h-[260px] sm:h-[335px] max-w-[600px]',
                floatVariant: 'b',
                floatDelay: '0.6s',
                floorWidth: 'w-[76%]',
                tooltipAlign:
                  'left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0',
              })}

              {renderCollectibleItem({
                slot: 'flagbanner',
                wrapperClass: 'min-w-[200px]',
                imgSizeClass: 'h-[280px] sm:h-[365px] max-w-[450px]',
                floatVariant: 'a',
                floatDelay: '1.1s',
                floorWidth: 'w-[58%]',
                tooltipAlign:
                  'left-1/2 -translate-x-1/2 md:left-auto md:right-0 md:translate-x-0',
              })}
            </div>
          </div>

          {/* Subtle Horizon Divider Between Campus Architecture & Tabletop Merch */}
          <div
            aria-hidden="true"
            className="h-px w-full bg-gradient-to-r from-transparent via-white/14 to-transparent"
          />

          {/* TIER 2: PRINTED HANDBOOK & HANDHELD GIFT BAGS (PAIRED SIDE-BY-SIDE ON MOBILE/TABLET) */}
          <div className="relative z-20 flex flex-col lg:flex-row lg:flex-wrap items-center lg:items-end justify-center gap-8 sm:gap-10">
            {/* Handbook Trio: Front & Back paired cleanly + Interior Spread */}
            <div className="w-full lg:w-auto flex flex-col lg:flex-row items-center lg:items-end justify-center gap-6 lg:gap-9">
              <div className="grid grid-cols-2 lg:contents gap-4 sm:gap-6 items-end justify-items-center w-full max-w-[420px] lg:max-w-none">
                {renderCollectibleItem({
                  slot: 'brochure_front',
                  wrapperClass: 'w-full lg:w-auto lg:min-w-[160px]',
                  imgSizeClass: 'h-[155px] sm:h-[210px] lg:h-[225px] max-w-full lg:max-w-[215px]',
                  floatVariant: 'a',
                  floatDelay: '0.2s',
                  floorWidth: 'w-[66%]',
                  tooltipAlign:
                    'left-1/2 -translate-x-1/2 lg:left-0 lg:translate-x-0',
                })}

                <div className="hidden lg:block">
                  {renderCollectibleItem({
                    slot: 'brochure_open',
                    wrapperClass: 'min-w-[210px]',
                    imgSizeClass: 'h-[240px] max-w-[420px]',
                    floatVariant: 'b',
                    floatDelay: '0.8s',
                    floorWidth: 'w-[76%]',
                  })}
                </div>

                {renderCollectibleItem({
                  slot: 'brochure_back',
                  wrapperClass: 'w-full lg:w-auto lg:min-w-[160px]',
                  imgSizeClass: 'h-[155px] sm:h-[210px] lg:h-[225px] max-w-full lg:max-w-[215px]',
                  floatVariant: 'a',
                  floatDelay: '1.3s',
                  floorWidth: 'w-[66%]',
                })}
              </div>

              <div className="lg:hidden flex justify-center w-full">
                {renderCollectibleItem({
                  slot: 'brochure_open',
                  wrapperClass: 'w-full max-w-[360px]',
                  imgSizeClass: 'h-[168px] sm:h-[220px] max-w-full',
                  floatVariant: 'b',
                  floatDelay: '0.8s',
                  floorWidth: 'w-[76%]',
                })}
              </div>
            </div>

            {/* Paper Gift Bag Pair: Front & Back ALWAYS side-by-side on the exact same row */}
            <div className="grid grid-cols-2 gap-4 sm:gap-7 lg:gap-9 items-end justify-items-center w-full max-w-[420px] lg:w-auto lg:max-w-none lg:flex">
              {renderCollectibleItem({
                slot: 'bag_front',
                wrapperClass: 'w-full lg:w-auto lg:min-w-[165px]',
                imgSizeClass: 'h-[175px] sm:h-[230px] lg:h-[255px] max-w-full lg:max-w-[225px]',
                floatVariant: 'b',
                floatDelay: '0.5s',
                floorWidth: 'w-[60%]',
              })}

              {renderCollectibleItem({
                slot: 'bag_back',
                wrapperClass: 'w-full lg:w-auto lg:min-w-[165px]',
                imgSizeClass: 'h-[175px] sm:h-[230px] lg:h-[255px] max-w-full lg:max-w-[225px]',
                floatVariant: 'a',
                floatDelay: '1.1s',
                floorWidth: 'w-[60%]',
                tooltipAlign:
                  'left-1/2 -translate-x-1/2 lg:left-auto lg:right-0 lg:translate-x-0',
              })}
            </div>
          </div>

          {/* TIER 3: COMPLETE TABLETOP STATIONERY FLATLAY */}
          {bySlot.stationery && (
            <div className="relative z-20 pt-2">
              <button
                type="button"
                onClick={() => onInspectAsset(bySlot.stationery.src)}
                className="group relative block w-full max-w-[1140px] mx-auto rounded-2xl overflow-hidden border border-white/12 lg:hover:border-white/30 bg-[#0A0C12] cursor-pointer text-left focus:outline-none transition-colors"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <DesignAssetImage
                    src={bySlot.stationery.src}
                    alt={bySlot.stationery.title}
                    projectId={project?.id}
                    accent={accent}
                    accentSecondary={accentSecondary}
                    fit="cover"
                    bg="#E5E7EB"
                    eager
                    className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:group-hover:scale-[1.02]"
                  />
                  <span className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/20 font-mono-tech text-[10px] text-white opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200">
                    <Maximize2 className="w-3 h-3" />
                    <span>Zoom</span>
                  </span>
                  <div className="hidden lg:block pointer-events-none absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/65 to-transparent opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <p className="text-sm font-semibold text-white">
                      {bySlot.stationery.title}
                    </p>
                    <p className="mt-0.5 text-xs text-white/75">
                      {bySlot.stationery.caption}
                    </p>
                  </div>
                </div>
                <div className="lg:hidden px-4 py-3 bg-[#101015] border-t border-white/[0.07]">
                  <p className="text-xs font-semibold text-white">
                    {bySlot.stationery.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/65 leading-relaxed">
                    {bySlot.stationery.caption}
                  </p>
                </div>
              </button>
            </div>
          )}
        </div>

        <CursorFollowTooltip
          visible={!isPaused && !isCompact && Boolean(activeSlot && bySlot[activeSlot])}
          badge={
            activeSlot && bySlot[activeSlot]
              ? bySlot[activeSlot].scaleTag ||
                bySlot[activeSlot].creditBadge ||
                'Item'
              : ''
          }
          actionLabel="Click to view"
          title={activeSlot && bySlot[activeSlot]?.title}
          caption={activeSlot && bySlot[activeSlot]?.caption}
          accentSecondary={accentSecondary}
        />
        {renderMobileItemInfo()}
      </div>
    );
  }

  return null;
};
