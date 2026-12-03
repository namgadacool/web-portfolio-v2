import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Loader2,
  Lock,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  extractYouTubeId,
  getCachedPdfDocument,
  isSafeHttpUrl,
} from '../../lib/mediaPipeline';
import { useModalBodyLock } from '../../lib/useModalBodyLock';
import { DesignAssetImage } from './creativeShared';

const ImageStageView = ({ assets, currentIndex, project, onClose, onNavigate }) => {
  const touchStartRef = useRef(null);
  const asset = assets?.[currentIndex] || null;
  if (!asset) return null;

  return (
    <>
      <div
        onTouchStart={(e) => {
          const t = e.touches?.[0];
          if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const t = e.changedTouches?.[0];
          if (!t) {
            touchStartRef.current = null;
            return;
          }
          const dx = t.clientX - touchStartRef.current.x;
          const dy = t.clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.15 && assets.length > 1) {
            onNavigate(dx < 0 ? 1 : -1);
          } else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.4) {
            onClose();
          }
        }}
        className="relative flex-1 flex items-center justify-center p-2 sm:p-4 min-h-0 touch-none"
      >
        {assets.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous image"
            className="absolute left-3 sm:left-5 z-20 min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-black/70 hover:bg-white hover:text-[#08080A] border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="w-full max-w-[96vw] h-full max-h-full rounded-xl overflow-hidden border border-white/10 bg-black flex items-center justify-center">
          <DesignAssetImage
            src={asset.src}
            alt={asset.title}
            accent={project?.accent}
            accentSecondary={project?.accentSecondary}
            fit="contain"
            bg="#000000"
            eager
            priority
          />
        </div>

        {assets.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next image"
            className="absolute right-3 sm:right-5 z-20 min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-black/70 hover:bg-white hover:text-[#08080A] border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {asset.caption && (
        <div className="safe-bottom px-4 sm:px-6 py-2.5 border-t border-white/10 bg-black/80 text-center shrink-0">
          <p className="text-xs sm:text-sm text-white/75 max-w-2xl mx-auto text-pretty">
            {asset.caption}
          </p>
        </div>
      )}
    </>
  );
};

const PdfCanvasView = ({ docState }) => {
  const asset = docState?.asset || null;
  const [currentPage, setCurrentPage] = useState(docState?.initialPage || 1);
  const [totalPages, setTotalPages] = useState(asset?.pageCount || 1);
  const [zoom, setZoom] = useState(1);
  const [renderStatus, setRenderStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const pdfDocRef = useRef(null);

  useEffect(() => {
    if (!asset?.src) return undefined;
    let cancelled = false;
    pdfDocRef.current = null;

    getCachedPdfDocument(asset.src)
      .then((pdfDoc) => {
        if (cancelled) return;
        pdfDocRef.current = pdfDoc;
        const maxPages = pdfDoc.numPages || asset.pageCount || 1;
        setTotalPages(maxPages);
        setCurrentPage((prev) => Math.min(Math.max(1, prev), maxPages));
        setRenderStatus('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setRenderStatus('error');
        setErrorMessage(
          'Unable to render this PDF in the current preview environment.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [asset?.src, asset?.pageCount]);

  useEffect(() => {
    if (renderStatus !== 'ready' || !pdfDocRef.current) return undefined;
    let cancelled = false;
    let renderTask = null;

    const renderPage = async () => {
      try {
        const page = await pdfDocRef.current.getPage(currentPage);
        if (cancelled || !canvasRef.current || !stageRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        const baseVp = page.getViewport({ scale: 1 });
        const containerW = Math.max(300, stageRef.current.clientWidth - 36);
        const containerH = Math.max(260, stageRef.current.clientHeight - 36);
        const fitScale = Math.min(containerW / baseVp.width, containerH / baseVp.height, 2.2);
        const displayScale = Math.max(0.35, fitScale * zoom);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const cssW = Math.floor(baseVp.width * displayScale);
        const cssH = Math.floor(baseVp.height * displayScale);
        const renderVp = page.getViewport({ scale: displayScale * dpr });

        canvas.width = Math.floor(renderVp.width);
        canvas.height = Math.floor(renderVp.height);
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;

        renderTask = page.render({ canvasContext: ctx, viewport: renderVp });
        await renderTask.promise;
      } catch (err) {
        if (!cancelled && err?.name !== 'RenderingCancelledException') {
          setErrorMessage('Could not render this page.');
        }
      }
    };

    renderPage();
    return () => {
      cancelled = true;
      if (renderTask?.cancel) {
        try {
          renderTask.cancel();
        } catch {
          // Ignore cancel errors
        }
      }
    };
  }, [renderStatus, currentPage, zoom]);

  const goPage = useCallback(
    (delta) => {
      setCurrentPage((prev) =>
        Math.min(Math.max(1, prev + delta), Math.max(1, totalPages))
      );
    },
    [totalPages]
  );

  return (
    <>
      <div className="px-4 sm:px-6 py-2 border-b border-white/10 bg-[#101219] flex items-center justify-between gap-2 shrink-0">
        <span className="inline-flex items-center gap-1.5 font-tabular-mono text-[11px] text-white/70">
          <Lock className="w-3.5 h-3.5 text-[#FFD147]" />
          <span>View-only Canvas · Page {currentPage} / {totalPages}</span>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Zoom out PDF"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))))}
            className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom in PDF"
            onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))))}
            className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        onContextMenu={(e) => e.preventDefault()}
        className="relative flex-1 flex items-center justify-center p-3 overflow-auto min-h-0"
      >
        {renderStatus === 'loading' && (
          <div className="flex flex-col items-center gap-2 text-white/70">
            <Loader2 className="w-6 h-6 animate-spin text-[#FFD147]" />
            <span className="font-tabular-mono text-xs">Rendering document...</span>
          </div>
        )}
        {renderStatus === 'error' && (
          <p className="text-xs sm:text-sm text-white/75 max-w-md text-center">{errorMessage}</p>
        )}
        <canvas
          ref={canvasRef}
          className={`${renderStatus === 'ready' ? 'block' : 'hidden'} rounded-lg shadow-2xl`}
        />
      </div>

      {totalPages > 1 && (
        <div className="safe-bottom px-4 sm:px-6 py-2.5 border-t border-white/10 bg-[#101219] flex items-center justify-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => goPage(-1)}
            disabled={currentPage <= 1}
            aria-label="Previous PDF page"
            className="min-w-[44px] min-h-[44px] px-3 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 inline-flex items-center gap-1 text-xs font-tabular-mono text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={() => goPage(1)}
            disabled={currentPage >= totalPages}
            aria-label="Next PDF page"
            className="min-w-[44px] min-h-[44px] px-3 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-40 inline-flex items-center gap-1 text-xs font-tabular-mono text-white cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
};

const VideoCinemaStageView = ({ videos, currentIndex, onNavigate }) => {
  const swipeStartRef = useRef(null);
  const video = videos?.[currentIndex] || null;
  const ytId = useMemo(() => extractYouTubeId(video?.url), [video?.url]);

  if (!video) return null;

  const isVertical = video.orientation === 'vertical';
  const embedUrl = ytId
    ? `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`
    : '';

  return (
    <>
      <div
        onTouchStart={(e) => {
          const t = e.touches?.[0];
          if (t) swipeStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!swipeStartRef.current) return;
          const t = e.changedTouches?.[0];
          if (!t) {
            swipeStartRef.current = null;
            return;
          }
          const dx = t.clientX - swipeStartRef.current.x;
          const dy = t.clientY - swipeStartRef.current.y;
          swipeStartRef.current = null;
          if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.2 && videos.length > 1) {
            onNavigate(dx < 0 ? 1 : -1);
          }
        }}
        className="relative flex-1 flex items-center justify-center p-2 sm:p-4 min-h-0"
      >
        {videos.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous video"
            className="absolute left-3 sm:left-6 z-20 min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          className={`w-full rounded-2xl overflow-hidden border border-white/15 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.85)] ${
            isVertical
              ? 'max-w-[440px] aspect-[9/16] max-h-[82dvh]'
              : 'max-w-[min(95vw,1480px)] aspect-[16/9] max-h-[82dvh]'
          }`}
        >
          {embedUrl ? (
            <iframe
              key={ytId}
              src={embedUrl}
              title={video.title}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
              <Film className="w-8 h-8 text-white/50" />
              <p className="text-sm text-white/75">Video link could not be embedded.</p>
            </div>
          )}
        </div>

        {videos.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next video"
            className="absolute right-3 sm:right-6 z-20 min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {video.caption && (
        <div className="safe-bottom px-4 sm:px-6 py-2.5 border-t border-white/10 bg-black/80 text-center shrink-0">
          <p className="text-xs sm:text-sm text-white/75 max-w-2xl mx-auto text-pretty">
            {video.caption}
          </p>
        </div>
      )}
    </>
  );
};

/**
 * Unified MediaViewerModal shell handling image lightboxes, PDF canvas decks,
 * and YouTube cinema overlays inside tall mobile sheets / full viewport drawers.
 */
export default function MediaViewerModal({ media, instant = false, onClose }) {
  const isOpen = Boolean(media);

  let dialogTitle = '';
  let contextLine = '';
  let countBadge = '';
  let externalHref = '';

  if (media?.kind === 'image') {
    const asset = media.assets?.[media.currentIndex];
    dialogTitle = asset?.title || '';
    contextLine = [media.project?.title, asset?.chapterTitle].filter(Boolean).join(' · ');
    if (media.assets?.length) {
      countBadge = `${media.currentIndex + 1} / ${media.assets.length}`;
    }
  } else if (media?.kind === 'pdf') {
    const asset = media.docState?.asset;
    dialogTitle = asset?.title || '';
    contextLine = media.project?.title || 'Document Viewer';
  } else if (media?.kind === 'video') {
    const video = media.videos?.[media.currentIndex];
    dialogTitle = video?.title || '';
    contextLine = [media.contextLabel || 'Video Production', video?.ownershipBadge || video?.role]
      .filter(Boolean)
      .join(' · ');
    if (isSafeHttpUrl(video?.url)) {
      externalHref = video.url;
    }
    if (media.videos?.length) {
      countBadge = `${media.currentIndex + 1} / ${media.videos.length}`;
    }
  }

  const handleKeyDown = useCallback(
    (e) => {
      if (!media) return;
      if (media.kind === 'pdf' && (e.metaKey || e.ctrlKey) && ['s', 'p'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        return;
      }
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (media.kind === 'image' && media.assets?.length > 1) {
        if (e.key === 'ArrowRight') media.onNavigate?.(1);
        if (e.key === 'ArrowLeft') media.onNavigate?.(-1);
      } else if (media.kind === 'video' && media.videos?.length > 1) {
        if (e.key === 'ArrowRight') media.onNavigate?.(1);
        if (e.key === 'ArrowLeft') media.onNavigate?.(-1);
      }
    },
    [media, onClose]
  );

  useModalBodyLock(isOpen, handleKeyDown);

  if (!media || !dialogTitle) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex items-end sm:items-stretch justify-center bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label={dialogTitle}
    >
      <div
        className={`w-full h-[94dvh] sm:h-[100dvh] flex flex-col rounded-t-[24px] sm:rounded-none bg-[#090B10]/98 text-white border-t sm:border-t-0 border-white/12 overflow-hidden ${
          instant ? '' : 'animate-modal-in'
        }`}
      >
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-2.5 border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <p className="font-tabular-mono text-[10.5px] tracking-wide text-white/60 truncate">
              {contextLine}
            </p>
            <p className="font-syne-display text-sm sm:text-base font-bold text-white truncate">
              {dialogTitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {countBadge && (
              <span className="px-2.5 py-1 rounded-full bg-white/10 font-tabular-mono text-xs text-white/85">
                {countBadge}
              </span>
            )}
            {externalHref && (
              <a
                href={externalHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 min-h-[36px] py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-tabular-mono text-[11px] text-white transition-colors"
              >
                <span>YouTube</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close media viewer"
              className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {media.kind === 'image' && (
          <ImageStageView
            assets={media.assets}
            currentIndex={media.currentIndex}
            project={media.project}
            onClose={onClose}
            onNavigate={media.onNavigate}
          />
        )}

        {media.kind === 'pdf' && (
          <PdfCanvasView
            key={media.docState?.asset?.src}
            docState={media.docState}
          />
        )}

        {media.kind === 'video' && (
          <VideoCinemaStageView
            videos={media.videos}
            currentIndex={media.currentIndex}
            onNavigate={media.onNavigate}
          />
        )}
      </div>
    </div>
  );
}
