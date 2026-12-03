import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, Film, Play } from 'lucide-react';
import {
  extractYouTubeId,
  getAutoTrimmedImageUrl,
  getImageCandidates,
  isSafeHttpUrl,
  loadedImageUrls,
  trimmedImageUrlCache,
} from '../../lib/mediaPipeline';
import { sharedPointerPos } from '../../lib/pointerTracker';
import { telemetryAdapter } from '../../lib/telemetryAdapter';

export const CursorFollowTooltip = ({
  visible,
  badge,
  actionLabel = 'Click to view',
  title,
  caption,
  accentSecondary = '#FFD147',
}) => {
  const outerRef = useRef(null);
  const sizeRef = useRef({ w: 276, h: 122 });
  const rafRef = useRef(null);

  const positionTooltip = useCallback((cx, cy) => {
    const node = outerRef.current;
    if (!node || typeof window === 'undefined') return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const { w, h } = sizeRef.current;
    const offset = 16;
    const margin = 12;

    let x = cx + offset;
    let y = cy + offset;

    if (x + w > vw - margin) x = cx - w - offset;
    if (y + h > vh - margin) y = cy - h - offset;

    x = Math.max(margin, Math.min(x, vw - w - margin));
    y = Math.max(margin, Math.min(y, vh - h - margin));

    node.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }, []);

  useLayoutEffect(() => {
    if (!visible) return;
    const node = outerRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      sizeRef.current = { w: rect.width, h: rect.height };
    }
    const initX = sharedPointerPos.initialized ? sharedPointerPos.x : window.innerWidth / 2;
    const initY = sharedPointerPos.initialized ? sharedPointerPos.y : window.innerHeight / 2;
    positionTooltip(initX, initY);
  }, [visible, title, caption, badge, positionTooltip]);

  useEffect(() => {
    if (!visible) return undefined;
    const handleMove = (e) => {
      if (e.pointerType === 'touch') return;
      sharedPointerPos.x = e.clientX;
      sharedPointerPos.y = e.clientY;
      sharedPointerPos.initialized = true;
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        positionTooltip(sharedPointerPos.x, sharedPointerPos.y);
      });
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [visible, positionTooltip]);

  if (
    !visible ||
    !title ||
    typeof document === 'undefined' ||
    (typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(max-width: 1023px)').matches)
  ) {
    return null;
  }

  return createPortal(
    <div
      ref={outerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        transform: 'translate3d(-9999px, -9999px, 0)',
      }}
      className="pointer-events-none z-[95] will-change-transform"
    >
      <div
        role="status"
        className="w-[248px] sm:w-[286px] rounded-xl bg-[#181B26] border border-[#FAF8F5]/18 p-3.5 text-left shadow-[0_14px_34px_rgba(0,0,0,0.58)] anim-tooltip-in"
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          {badge && (
            <span
              className="px-2 py-0.5 rounded-full font-tabular-mono text-[9.5px] font-bold text-[#11131C] shrink-0"
              style={{ backgroundColor: accentSecondary }}
            >
              {badge}
            </span>
          )}
          <span className="font-tabular-mono text-[9.5px] text-[#949BB2] ml-auto shrink-0">
            {actionLabel}
          </span>
        </div>
        <p className="font-syne-display text-xs sm:text-[13px] font-bold text-[#FAF8F5] leading-snug text-balance">
          {title}
        </p>
        {caption && (
          <p className="mt-1 text-[11.5px] text-[#CBD0E0] leading-relaxed text-pretty">
            {caption}
          </p>
        )}
      </div>
    </div>,
    document.body
  );
};

export const DesignAssetImage = React.memo(({
  src,
  alt,
  accent = '#E71024',
  accentSecondary = '#F4EF81',
  fit = 'cover',
  bg = '#07070A',
  stageBg = '',
  floatMotion = false,
  eager = false,
  priority = false,
  imgClassName = '',
  className = '',
}) => {
  const candidates = useMemo(() => getImageCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const activeSrc = candidates[candidateIdx];
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(() =>
    Boolean(activeSrc && loadedImageUrls.has(activeSrc))
  );

  useEffect(() => {
    setCandidateIdx(0);
  }, [src]);

  useEffect(() => {
    if (activeSrc && (loadedImageUrls.has(activeSrc) || imgRef.current?.complete)) {
      loadedImageUrls.add(activeSrc);
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [activeSrc]);

  useEffect(() => {
    if (priority && imgRef.current) {
      imgRef.current.setAttribute('fetchpriority', 'high');
    }
  }, [priority, activeSrc]);

  const handleImgLoad = () => {
    if (activeSrc) loadedImageUrls.add(activeSrc);
    setLoaded(true);
  };

  const imgLoading = eager || priority ? 'eager' : 'lazy';
  const fadeClass = loaded
    ? 'opacity-100'
    : 'opacity-0 transition-opacity duration-200';

  if (activeSrc) {
    if (fit === 'natural') {
      return (
        <div
          className={`relative w-full overflow-hidden ${className}`}
          style={{ backgroundColor: bg }}
        >
          <img
            ref={imgRef}
            src={activeSrc}
            alt={alt}
            loading={imgLoading}
            decoding="async"
            onLoad={handleImgLoad}
            onError={() => setCandidateIdx((prev) => prev + 1)}
            className={`w-full h-auto block ${fadeClass} ${imgClassName}`}
          />
        </div>
      );
    }

    if (fit === 'stage' || fit === 'typo') {
      const backdropStyle = stageBg
        ? { background: stageBg }
        : {
            backgroundColor: bg,
            backgroundImage: `radial-gradient(circle at 50% 42%, ${accent}40 0%, ${accentSecondary}16 44%, #09090E 100%)`,
          };

      return (
        <div
          className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}
          style={backdropStyle}
        >
          {fit === 'typo' && (
            <>
              <div
                aria-hidden="true"
                className="animate-kinetic-rays pointer-events-none absolute inset-[-20%]"
                style={{
                  background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, ${accent}30 40deg, transparent 90deg, ${accentSecondary}24 160deg, transparent 220deg, ${accent}22 300deg, transparent 360deg)`,
                }}
              />
              <div
                aria-hidden="true"
                className="animate-stage-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent"
              />
            </>
          )}
          <img
            ref={imgRef}
            src={activeSrc}
            alt={alt}
            loading={imgLoading}
            decoding="async"
            onLoad={handleImgLoad}
            onError={() => setCandidateIdx((prev) => prev + 1)}
            className={`relative z-10 max-w-[96%] max-h-[95%] w-auto h-auto object-contain ${
              fit === 'typo' || floatMotion ? 'animate-typo-float' : ''
            } ${fadeClass} ${imgClassName}`}
          />
        </div>
      );
    }

    return (
      <div
        className={`relative w-full h-full overflow-hidden ${className}`}
        style={{ backgroundColor: bg }}
      >
        <img
          ref={imgRef}
          src={activeSrc}
          alt={alt}
          loading={imgLoading}
          decoding="async"
          onLoad={handleImgLoad}
          onError={() => setCandidateIdx((prev) => prev + 1)}
          className={`w-full h-full ${
            fit === 'contain' ? 'object-contain p-3 sm:p-5' : 'object-cover'
          } ${fadeClass} ${imgClassName}`}
        />
      </div>
    );
  }

  const fileName = src ? src.split('/').pop() : '';

  return (
    <div
      className={`relative w-full h-full min-h-[200px] overflow-hidden select-none flex flex-col justify-between p-5 sm:p-6 ${className}`}
      style={{
        backgroundColor: '#0A0A0E',
        backgroundImage: `radial-gradient(circle at 82% 22%, ${accent}38 0%, ${accentSecondary}16 42%, transparent 72%)`,
      }}
    >
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-tabular-mono font-semibold tracking-wide text-[#08080A]"
          style={{ backgroundColor: accentSecondary }}
        >
          Local asset
        </span>
        <span className="font-tabular-mono text-[10px] text-white/55 truncate max-w-[200px]">
          {src}
        </span>
      </div>

      <div className="relative z-10 mt-auto pt-6">
        <p className="font-syne-display text-base sm:text-lg font-bold text-white leading-snug max-w-md">
          {alt}
        </p>
        <p className="mt-1 font-tabular-mono text-[11px] text-white/50">
          {fileName}
        </p>
      </div>
    </div>
  );
});

export const DesignVideoCard = React.memo(({ video, indexLabel, compact = false, onPlay }) => {
  const ytId = useMemo(() => extractYouTubeId(video?.url), [video?.url]);
  const thumbCandidates = useMemo(
    () =>
      ytId
        ? [
            `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`,
            `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
            `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`,
          ]
        : [],
    [ytId]
  );

  const [thumbIdx, setThumbIdx] = useState(0);
  const activeThumb = thumbCandidates[thumbIdx];
  const isVertical = video?.orientation === 'vertical';
  const safeYoutubeUrl = isSafeHttpUrl(video?.url) ? video.url : '';

  useEffect(() => {
    setThumbIdx(0);
  }, [ytId]);

  if (!video) return null;

  const trackVideoPlay = () => {
    telemetryAdapter.trackAction('video_play', {
      targetId: video.id,
      targetLabel: video.title,
    });
  };

  return (
    <a
      href={`/portfolio?video=${encodeURIComponent(video.id)}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        trackVideoPlay();
        if (onPlay) onPlay();
        else if (safeYoutubeUrl) window.open(safeYoutubeUrl, '_blank', 'noopener,noreferrer');
      }}
      aria-label={`Watch ${video.title}`}
      className="perf-card card-focus-dark group relative rounded-[24px] bg-[#161924] border border-[#FAF8F5]/[0.09] lg:hover:border-[#FF7A45]/50 overflow-hidden flex flex-col justify-between transition-[transform,border-color] duration-200 lg:hover:-translate-y-1 cursor-pointer no-underline text-inherit focus:outline-none"
    >
      <div
        className={`${
          compact ? '' : 'design-shine-surface'
        } relative w-full overflow-hidden bg-black ${
          isVertical ? 'aspect-[9/16]' : 'aspect-[16/9]'
        }`}
      >
        {activeThumb ? (
          <img
            src={activeThumb}
            alt={video.title}
            loading="lazy"
            decoding="async"
            onError={() => setThumbIdx((prev) => prev + 1)}
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:group-hover:scale-105"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${
                video.accent || '#EE0033'
              }38 0%, #09090D 75%)`,
            }}
          >
            <Film className="w-10 h-10 text-white/40" />
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/35"
        />

        <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center gap-1.5">
          {indexLabel && (
            <span
              className="px-2.5 py-1 rounded-full font-tabular-mono text-[10px] font-bold text-[#08080A]"
              style={{ backgroundColor: video.accentSecondary || '#F4EF81' }}
            >
              {indexLabel}
            </span>
          )}
          {video.ownershipBadge && (
            <span className="px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/15 font-tabular-mono text-[10px] font-semibold text-white">
              {video.ownershipBadge}
            </span>
          )}
        </div>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            className="w-14 h-14 rounded-full flex items-center justify-center text-[#08080A] shadow-[0_12px_32px_rgba(0,0,0,0.6)] transition-transform duration-300 lg:group-hover:scale-110"
            style={{ backgroundColor: video.accentSecondary || '#F4EF81' }}
          >
            <Play className="w-5 h-5 fill-current translate-x-0.5" />
          </span>
        </div>

        <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#09090E]/85 border border-white/15 font-tabular-mono text-[10px] font-semibold text-white/90">
            <span>YouTube</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </span>
          {video.year && (
            <span className="px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/15 font-tabular-mono text-[10px] text-white/85">
              {video.year}
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex flex-col justify-between gap-3 flex-1">
        <div>
          <p className="font-tabular-mono text-[11px] text-[#949BB2] truncate">
            {video.program || video.orgBadge} · {video.role}
          </p>
          <h3 className="mt-1 font-syne-display text-lg sm:text-xl font-bold tracking-tight text-[#FAF8F5] lg:group-hover:text-[#FFD147] transition-colors text-balance">
            {video.title}
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-[#CBD0E0] leading-relaxed line-clamp-2 text-pretty">
            {video.caption}
          </p>
        </div>

        {video.deliverables && video.deliverables.length > 0 && (
          <div className="pt-3 border-t border-[#FAF8F5]/[0.08] flex flex-wrap gap-1.5">
            {video.deliverables.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full bg-[#FAF8F5]/[0.07] text-[10.5px] font-tabular-mono text-[#DDE2F0]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </a>
  );
});

export const SelectedBeacon = ({ color = '#F4EF81', className = '' }) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute z-30 flex h-3.5 w-3.5 items-center justify-center ${className}`}
  >
    <span
      className="anim-beacon-ring absolute inline-flex h-full w-full rounded-full opacity-75"
      style={{ backgroundColor: color }}
    />
    <span
      className="relative inline-flex h-2 w-2 rounded-full ring-2 ring-[#08080A]"
      style={{ backgroundColor: color }}
    />
  </span>
);

export const SmartLayerImg = ({ src, alt, priority = false, className = '' }) => {
  const candidates = useMemo(() => getImageCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const activeSrc = candidates[candidateIdx];
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(() =>
    Boolean(activeSrc && loadedImageUrls.has(activeSrc))
  );

  useEffect(() => {
    setCandidateIdx(0);
  }, [src]);

  useEffect(() => {
    if (activeSrc && (loadedImageUrls.has(activeSrc) || imgRef.current?.complete)) {
      loadedImageUrls.add(activeSrc);
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [activeSrc]);

  useEffect(() => {
    if (priority && imgRef.current) {
      imgRef.current.setAttribute('fetchpriority', 'high');
    }
  }, [priority, activeSrc]);

  if (!activeSrc) return null;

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
      onError={() => setCandidateIdx((prev) => prev + 1)}
      className={`${
        loaded ? 'opacity-100' : 'opacity-0 transition-opacity duration-200'
      } ${className}`}
    />
  );
};

export const AdjacentLayerTooltip = ({ asset, accentSecondary = '#F4EF81' }) => (
  <CursorFollowTooltip
    visible={Boolean(asset)}
    badge={asset?.creditBadge}
    actionLabel="Click to view"
    title={asset?.title}
    caption={asset?.caption}
    accentSecondary={accentSecondary}
  />
);

export const TrimmedLayerImg = ({ src, alt, className = '' }) => {
  const candidates = useMemo(() => getImageCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const rawSrc = candidates[candidateIdx];
  const [displaySrc, setDisplaySrc] = useState(
    () => (rawSrc && trimmedImageUrlCache.get(rawSrc)) || rawSrc
  );
  const [loaded, setLoaded] = useState(() =>
    Boolean(displaySrc && loadedImageUrls.has(displaySrc))
  );

  useEffect(() => {
    setCandidateIdx(0);
  }, [src]);

  useEffect(() => {
    if (!rawSrc) return undefined;
    let cancelled = false;

    if (trimmedImageUrlCache.has(rawSrc)) {
      const cached = trimmedImageUrlCache.get(rawSrc);
      setDisplaySrc(cached);
      setLoaded(loadedImageUrls.has(cached));
      return undefined;
    }

    setDisplaySrc(rawSrc);
    getAutoTrimmedImageUrl(rawSrc).then((trimmed) => {
      if (!cancelled && trimmed) {
        setDisplaySrc(trimmed);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [rawSrc]);

  if (!displaySrc) return null;

  return (
    <img
      src={displaySrc}
      alt={alt}
      loading="eager"
      decoding="async"
      onLoad={() => {
        loadedImageUrls.add(displaySrc);
        setLoaded(true);
      }}
      onError={() => {
        if (displaySrc !== rawSrc && rawSrc) {
          setDisplaySrc(rawSrc);
        } else {
          setCandidateIdx((prev) => prev + 1);
        }
      }}
      className={`${
        loaded ? 'opacity-100' : 'opacity-0 transition-opacity duration-200'
      } ${className}`}
    />
  );
};
