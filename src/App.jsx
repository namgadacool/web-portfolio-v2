import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
  useCallback,
  Suspense,
  lazy,
} from 'react';
import { createPortal } from 'react-dom';
import { portfolioTracker } from './lib/analytics';
import {
  PROFILE,
  COMPETENCY_TAGS,
  EXPERIENCES,
  DESIGN_PROFILE,
  DESIGN_FILTER_CATEGORIES,
  CREATIVE_PROJECTS,
  OTHER_CREATIVE_PROJECTS,
  CREATIVE_VIDEOS,
  CREATIVE_DISCIPLINES,
} from './data/portfolioCatalog';
import {
  formatIndex,
  isSafeHttpUrl,
  isSafeAssetPath,
  extractYouTubeId,
  loadedImageUrls,
  trimmedImageUrlCache,
  getImageCandidates,
  preloadImageUrl,
  scheduleIdleWork,
  getAutoTrimmedImageUrl,
  preloadProjectImages,
  getCachedPdfDocument,
  renderPdfPageToImage,
} from './lib/mediaPipeline';
import {
  isAdminPath,
  getModeFromPath,
  parseDeepLinkState,
  shouldInterceptLinkClick,
  syncBrowserUrl,
} from './lib/router';
import {
  generateResumePdfBlob,
  printCleanResumeDocument,
} from './lib/resumePdf';

// Code-split admin console so public visitors never download admin UI code
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));

// ============================================================================
// 0. SELF-CONTAINED LUCIDE-STYLE SVG ICONS (IMMUNE TO REACT 18/19 MISMATCHES)
// ============================================================================

const SvgIcon = ({ className = 'w-4 h-4', children, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
    {...props}
  >
    {children}
  </svg>
);

const Download = (p) => (
  <SvgIcon {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </SvgIcon>
);
const Mail = (p) => (
  <SvgIcon {...p}>
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </SvgIcon>
);
const Phone = (p) => (
  <SvgIcon {...p}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </SvgIcon>
);
const MapPin = (p) => (
  <SvgIcon {...p}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </SvgIcon>
);
const ArrowUpRight = (p) => (
  <SvgIcon {...p}>
    <path d="M7 7h10v10" />
    <path d="M7 17 17 7" />
  </SvgIcon>
);
const ArrowDown = (p) => (
  <SvgIcon {...p}>
    <path d="M12 5v14" />
    <path d="m19 12-7 7-7-7" />
  </SvgIcon>
);
const ArrowRight = (p) => (
  <SvgIcon {...p}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </SvgIcon>
);
const ChevronLeft = (p) => (
  <SvgIcon {...p}>
    <path d="m15 18-6-6 6-6" />
  </SvgIcon>
);
const ChevronRight = (p) => (
  <SvgIcon {...p}>
    <path d="m9 18 6-6-6-6" />
  </SvgIcon>
);
const X = (p) => (
  <SvgIcon {...p}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </SvgIcon>
);
const Check = (p) => (
  <SvgIcon {...p}>
    <path d="M20 6 9 17l-5-5" />
  </SvgIcon>
);
const Copy = (p) => (
  <SvgIcon {...p}>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </SvgIcon>
);
const GraduationCap = (p) => (
  <SvgIcon {...p}>
    <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
    <path d="M22 10v6" />
    <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
  </SvgIcon>
);
const Award = (p) => (
  <SvgIcon {...p}>
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
  </SvgIcon>
);
const Printer = (p) => (
  <SvgIcon {...p}>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" />
    <rect x="6" y="14" width="12" height="8" rx="1" />
  </SvgIcon>
);
const Tag = (p) => (
  <SvgIcon {...p}>
    <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
    <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
  </SvgIcon>
);
const RotateCcw = (p) => (
  <SvgIcon {...p}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </SvgIcon>
);
const Search = (p) => (
  <SvgIcon {...p}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </SvgIcon>
);
const Zap = (p) => (
  <SvgIcon {...p}>
    <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
  </SvgIcon>
);
const Sparkles = (p) => (
  <SvgIcon {...p}>
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    <path d="M20 3v4" />
    <path d="M22 5h-4" />
    <path d="M4 17v2" />
    <path d="M5 18H3" />
  </SvgIcon>
);
const Flame = (p) => (
  <SvgIcon {...p}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </SvgIcon>
);
const Palette = (p) => (
  <SvgIcon {...p}>
    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
    <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
    <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
  </SvgIcon>
);
const Layers = (p) => (
  <SvgIcon {...p}>
    <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
    <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
    <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
  </SvgIcon>
);
const Maximize2 = (p) => (
  <SvgIcon {...p}>
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" x2="14" y1="3" y2="10" />
    <line x1="3" x2="10" y1="21" y2="14" />
  </SvgIcon>
);
const ExternalLink = (p) => (
  <SvgIcon {...p}>
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </SvgIcon>
);
const FileText = (p) => (
  <SvgIcon {...p}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="M10 9H8" />
    <path d="M16 13H8" />
    <path d="M16 17H8" />
  </SvgIcon>
);
const BookOpen = (p) => (
  <SvgIcon {...p}>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </SvgIcon>
);
const Play = (p) => (
  <SvgIcon {...p}>
    <polygon points="6 3 20 12 6 21 6 3" />
  </SvgIcon>
);
const Pause = (p) => (
  <SvgIcon {...p}>
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </SvgIcon>
);
const Film = (p) => (
  <SvgIcon {...p}>
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="M7 3v18" />
    <path d="M3 7.5h4" />
    <path d="M3 12h18" />
    <path d="M3 16.5h4" />
    <path d="M17 3v18" />
    <path d="M17 7.5h4" />
    <path d="M17 16.5h4" />
  </SvgIcon>
);
const Lock = (p) => (
  <SvgIcon {...p}>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </SvgIcon>
);
const ZoomIn = (p) => (
  <SvgIcon {...p}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" x2="16.65" y1="21" y2="16.65" />
    <line x1="11" x2="11" y1="8" y2="14" />
    <line x1="8" x2="14" y1="11" y2="11" />
  </SvgIcon>
);
const ZoomOut = (p) => (
  <SvgIcon {...p}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" x2="16.65" y1="21" y2="16.65" />
    <line x1="8" x2="14" y1="11" y2="11" />
  </SvgIcon>
);
const Loader2 = (p) => (
  <SvgIcon {...p}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </SvgIcon>
);
const Star = (p) => (
  <SvgIcon {...p}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </SvgIcon>
);
const Link2 = (p) => (
  <SvgIcon {...p}>
    <path d="M9 17H7A5 5 0 0 1 7 7h2" />
    <path d="M15 7h2a5 5 0 1 1 0 10h-2" />
    <line x1="8" x2="16" y1="12" y2="12" />
  </SvgIcon>
);

// ============================================================================
// 1. DATA LAYER (SINGLE SOURCE OF TRUTH — EDIT HERE WITHOUT TOUCHING UI CODE)
// ============================================================================

// Portfolio catalog, media pipeline, and router helpers are imported from extracted seams.

// Precision Half-Star Rating Display (renders exact 4.5, 4.0, 3.0, 2.5 stars)
const StarRating = ({ rating = 5, accent = '#FFD147' }) => {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div
      className="inline-flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {stars.map((idx) => {
        const fillPercent =
          rating >= idx ? 100 : rating >= idx - 0.5 ? 50 : 0;
        return (
          <span
            key={idx}
            className="relative inline-block w-3.5 h-3.5 shrink-0"
          >
            <Star className="w-3.5 h-3.5 text-white/15 fill-white/10" />
            {fillPercent > 0 && (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${fillPercent}%` }}
              >
                <Star
                  className="w-3.5 h-3.5"
                  style={{ color: accent, fill: accent }}
                />
              </span>
            )}
          </span>
        );
      })}
      <span className="ml-1.5 font-mono-tech text-[11px] font-semibold text-white/75">
        {Number(rating).toFixed(1)}
      </span>
    </div>
  );
};

// Personal Brand Logo (loads /public/logo.svg with crisp monogram fallback)
const BrandLogo = ({ mode = 'business' }) => {
  const [failed, setFailed] = useState(false);

  if (!failed && PROFILE.logoUrl) {
    return (
      <span
        className={`w-7 h-7 rounded-full overflow-hidden flex items-center justify-center shrink-0 ${
          mode === 'creative'
            ? 'bg-white/10 ring-1 ring-white/15'
            : 'bg-black/[0.04] ring-1 ring-black/[0.08]'
        }`}
      >
        <img
          src={PROFILE.logoUrl}
          alt={PROFILE.name}
          onError={() => setFailed(true)}
          className="w-5 h-5 object-contain"
        />
      </span>
    );
  }

  return (
    <span
      className={`w-7 h-7 rounded-full text-[11px] flex items-center justify-center shrink-0 ${
        mode === 'creative'
          ? 'bg-[#FF5E3A] text-[#11131C] font-syne font-extrabold'
          : 'bg-[#1D1D1F] text-white font-semibold tracking-tight'
      }`}
    >
      {PROFILE.initials}
    </span>
  );
};


// Global pointer coordinate store (always warm, zero React re-renders on pointermove)
const sharedPointerPos = { x: 0, y: 0, initialized: false };
let globalPointerTrackerBound = false;

const bindGlobalPointerTracker = () => {
  if (typeof window === 'undefined' || globalPointerTrackerBound) return;
  globalPointerTrackerBound = true;
  window.addEventListener(
    'pointermove',
    (e) => {
      sharedPointerPos.x = e.clientX;
      sharedPointerPos.y = e.clientY;
      sharedPointerPos.initialized = true;
    },
    { passive: true }
  );
};

const updatePointerFromEvent = (e) => {
  if (!e) return;
  if (typeof e.clientX === 'number' && typeof e.clientY === 'number') {
    sharedPointerPos.x = e.clientX;
    sharedPointerPos.y = e.clientY;
    sharedPointerPos.initialized = true;
  }
};

const updatePointerFromElement = (el) => {
  if (!el || typeof el.getBoundingClientRect !== 'function') return;
  const rect = el.getBoundingClientRect();
  sharedPointerPos.x = rect.left + rect.width * 0.55;
  sharedPointerPos.y = rect.top + rect.height * 0.35;
  sharedPointerPos.initialized = true;
};

// Reactive media-query hook for Mobile & Tablet (< 1024px) UX adaptations
const useCompactTouchViewport = () => {
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 1023px)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = (e) => setIsCompact(e.matches);
    setIsCompact(mq.matches);
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  return isCompact;
};

// Viewport-safe, GPU-only cursor-following floating info box (Desktop fine-pointer >= 1024px only)
const CursorFollowTooltip = ({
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

    if (x + w > vw - margin) {
      x = cx - w - offset;
    }
    if (y + h > vh - margin) {
      y = cy - h - offset;
    }

    x = Math.max(margin, Math.min(x, vw - w - margin));
    y = Math.max(margin, Math.min(y, vh - h - margin));

    node.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(
      y
    )}px, 0)`;
  }, []);

  // Measure actual rendered box & snap to cursor before paint (zero jump from offscreen)
  useLayoutEffect(() => {
    if (!visible) return;
    const node = outerRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      sizeRef.current = { w: rect.width, h: rect.height };
    }
    const initX = sharedPointerPos.initialized
      ? sharedPointerPos.x
      : window.innerWidth / 2;
    const initY = sharedPointerPos.initialized
      ? sharedPointerPos.y
      : window.innerHeight / 2;
    positionTooltip(initX, initY);
  }, [visible, title, caption, badge, positionTooltip]);

  // Smooth rAF cursor tracking with zero React state re-renders
  useEffect(() => {
    if (!visible) return;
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
              className="px-2 py-0.5 rounded-full font-mono-tech text-[9.5px] font-bold text-[#11131C] shrink-0"
              style={{ backgroundColor: accentSecondary }}
            >
              {badge}
            </span>
          )}
          <span className="font-mono-tech text-[9.5px] text-[#949BB2] ml-auto shrink-0">
            {actionLabel}
          </span>
        </div>
        <p className="font-syne text-xs sm:text-[13px] font-bold text-[#FAF8F5] leading-snug text-balance">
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


// Periodic gently-pulsing hint pill below SWITCH button (fades in, stays, fades out, repeats)
const SwitchHintBubble = ({ text, mode = 'business', hidden = false }) => {
  if (hidden || !text) return null;
  const isCreative = mode === 'creative';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-full right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 mt-2.5 z-50 transition-opacity duration-200 group-hover/switch:opacity-0"
    >
      <div
        className={`switch-hint-cycle relative whitespace-nowrap max-w-[calc(100vw-2rem)] truncate px-3 py-1.5 rounded-full text-[11px] font-medium shadow-md ${
          isCreative
            ? 'bg-[#1B1F2E] text-[#FFD147] border border-[#FFD147]/40 font-mono-tech'
            : 'bg-[#1D1D1F] text-white border border-white/15'
        }`}
      >
        <span
          className={`absolute -top-1 right-6 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 w-2 h-2 rotate-45 ${
            isCreative
              ? 'bg-[#1B1F2E] border-l border-t border-[#FFD147]/40'
              : 'bg-[#1D1D1F] border-l border-t border-white/15'
          }`}
        />
        <span className="relative z-10">{text}</span>
      </div>
    </div>
  );
};

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap';

const AppleStyleSystem = React.memo(() => {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!document.querySelector('link[data-lhn-fonts="true"]')) {
      const pre1 = document.createElement('link');
      pre1.rel = 'preconnect';
      pre1.href = 'https://fonts.googleapis.com';
      const pre2 = document.createElement('link');
      pre2.rel = 'preconnect';
      pre2.href = 'https://fonts.gstatic.com';
      pre2.crossOrigin = 'anonymous';
      const sheet = document.createElement('link');
      sheet.rel = 'stylesheet';
      sheet.href = GOOGLE_FONTS_HREF;
      sheet.dataset.lhnFonts = 'true';
      document.head.appendChild(pre1);
      document.head.appendChild(pre2);
      document.head.appendChild(sheet);
    }
  }, []);

  return (
  <style>{`

    :root {
      --canvas: #F5F5F7;
      --ink: #1D1D1F;
      --ink-muted: #6E6E73;
      --accent: #4F46E5;
    }

    html {
      scroll-behavior: smooth;
      font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', system-ui, sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    body {
      margin: 0;
      padding: 0;
      overflow-x: clip;
    }

    .apple-glass {
      background: rgba(255, 255, 255, 0.84);
      backdrop-filter: saturate(160%) blur(12px);
      -webkit-backdrop-filter: saturate(160%) blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow:
        0 8px 28px rgba(15, 23, 42, 0.06),
        inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    .apple-glass-card {
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(255, 255, 255, 0.96);
      box-shadow:
        0 10px 28px rgba(15, 23, 42, 0.05),
        inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    /* Dynamic Expanding Experience Card: lightweight on mobile/touch, 3D tilt & flex-grow on desktop */
    .exp-card-shell {
      position: relative;
    }

    @media (min-width: 1024px) {
      .exp-card-shell {
        flex-grow: var(--exp-grow, 1);
        flex-basis: 0%;
      }
    }

    @media (min-width: 1024px) and (hover: hover) {
      .exp-card-shell {
        transform: perspective(1200px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(var(--ty, 0px));
        transition:
          flex-grow 520ms cubic-bezier(0.22, 1, 0.36, 1),
          transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1),
          border-color 360ms ease;
        will-change: flex-grow, transform;
      }
    }

    .exp-spotlight {
      background: radial-gradient(
        340px circle at var(--mx, 50%) var(--my, 30%),
        var(--spot-color, rgba(99, 102, 241, 0.24)),
        transparent 70%
      );
    }

    @keyframes modalIn {
      from {
        opacity: 0;
        transform: translate3d(0, 10px, 0);
      }
      to {
        opacity: 1;
        transform: translate3d(0, 0, 0);
      }
    }

    .animate-modal-in {
      animation: modalIn 0.21s cubic-bezier(0.22, 1, 0.36, 1) backwards;
    }

    @keyframes toastSlideUp {
      from {
        opacity: 0;
        transform: translate(-50%, 12px);
      }
      to {
        opacity: 1;
        transform: translate(-50%, 0);
      }
    }

    .animate-toast {
      animation: toastSlideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* ======================================================================
       CREATIVE / ENERGETIC STUDIO MODE & CINEMATIC SWITCH PORTAL TRANSITION
    ====================================================================== */
    .font-syne {
      font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    .font-mono-tech {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }

    /* Warm Midnight Studio Canvas with crisp dot-matrix craft paper texture */
    .creative-grid-bg {
      background-color: #0E1017;
      background-image: radial-gradient(rgba(250, 248, 245, 0.07) 1px, transparent 1px);
      background-size: 28px 28px;
    }

    .studio-pop-gradient {
      background: linear-gradient(95deg, #FFD147 0%, #FF8E42 48%, #FF5E3A 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }

    @keyframes marqueeTrack {
      0% { transform: translate3d(0, 0, 0); }
      100% { transform: translate3d(-50%, 0, 0); }
    }

    .animate-marquee {
      display: flex;
      width: max-content;
      will-change: transform;
      animation: marqueeTrack 22s linear infinite;
    }

    .animate-marquee:hover,
    .marquee-paused {
      animation-play-state: paused;
    }

    .stage-paused *,
    .stage-paused {
      animation-play-state: paused !important;
    }

    @media (min-width: 1024px) and (hover: hover) {
      .perf-card {
        transform: translateZ(0);
      }
    }

    .modal-scroll-area {
      overscroll-behavior: contain;
      -webkit-overflow-scrolling: touch;
    }

    /* Typography Wrap Hygiene (prevents orphan words & awkward slogan splits) */
    .text-balance {
      text-wrap: balance;
    }

    .text-pretty {
      text-wrap: pretty;
    }

    /* Vibrant Lively Animations for Typography & Hero Cutout Stages (GPU-only) */
    @keyframes typoFloat {
      0%, 100% {
        transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
      }
      50% {
        transform: translate3d(0, -7px, 0) rotate(-0.6deg) scale(1.02);
      }
    }

    @keyframes stageSheenSweep {
      0% {
        transform: translate3d(-135%, 0, 0) skewX(-20deg);
      }
      45%, 100% {
        transform: translate3d(235%, 0, 0) skewX(-20deg);
      }
    }

    @keyframes kineticRayPulse {
      0%, 100% {
        opacity: 0.35;
        transform: scale(1) rotate(0deg);
      }
      50% {
        opacity: 0.65;
        transform: scale(1.06) rotate(4deg);
      }
    }

    @keyframes heroGradientFlow {
      0%, 100% {
        background-position: 0% 50%;
      }
      50% {
        background-position: 100% 50%;
      }
    }

    /* ======================================================================
       NARRATIVE KEY VISUAL CHOREOGRAPHY (BULLSEYE / NHTS VOYAGE / FTU / F1)
    ====================================================================== */
    @keyframes steelGleamSweep {
      0% {
        transform: translate3d(-120%, 0, 0) skewX(-24deg);
        opacity: 0;
      }
      18% {
        opacity: 0.42;
      }
      45%, 100% {
        transform: translate3d(220%, 0, 0) skewX(-24deg);
        opacity: 0;
      }
    }

    @keyframes mechaThrowStance {
      0%, 100% {
        transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
      }
      15% {
        transform: translate3d(12px, -7px, 0) rotate(3.6deg) scale(1.018);
      }
      29% {
        transform: translate3d(-12px, 4px, 0) rotate(-3.4deg) scale(1.035);
      }
      44% {
        transform: translate3d(-3px, -2px, 0) rotate(-0.8deg) scale(1.01);
      }
      76% {
        transform: translate3d(0, -5px, 0) rotate(0.4deg) scale(1.005);
      }
    }

    @keyframes dartLaunchArc {
      0% {
        opacity: 0;
        transform: translate3d(96%, -40%, 0) rotate(11deg) scale(0.42);
      }
      13% {
        opacity: 0;
        transform: translate3d(84%, -34%, 0) rotate(9deg) scale(0.5);
      }
      19% {
        opacity: 1;
        transform: translate3d(48%, -20%, 0) rotate(5deg) scale(0.76);
      }
      33% {
        opacity: 1;
        transform: translate3d(-3%, 2%, 0) rotate(-3deg) scale(1.04);
      }
      39% {
        opacity: 1;
        transform: translate3d(-4%, 3%, 0) rotate(-4deg) scale(0.98);
      }
      47% {
        opacity: 1;
        transform: translate3d(0, 0, 0) rotate(-2deg) scale(1);
      }
      84% {
        opacity: 1;
        transform: translate3d(0, 0, 0) rotate(-2deg) scale(1);
      }
      95%, 100% {
        opacity: 0;
        transform: translate3d(0, 0, 0) rotate(-2deg) scale(0.95);
      }
    }

    @keyframes dartboardImpactRecoil {
      0%, 32% {
        transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
      }
      36% {
        transform: translate3d(-6px, 5px, 0) scale(1.035) rotate(-1.2deg);
      }
      43% {
        transform: translate3d(-1px, 1px, 0) scale(1.006) rotate(-0.25deg);
      }
      52%, 100% {
        transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
      }
    }

    @keyframes impactShockRing {
      0%, 32% {
        opacity: 0;
        transform: translate(-50%, -50%) rotate(-6deg) scaleX(0.2) scaleY(0.11);
      }
      36% {
        opacity: 0.92;
        transform: translate(-50%, -50%) rotate(-6deg) scaleX(0.75) scaleY(0.42);
      }
      58%, 100% {
        opacity: 0;
        transform: translate(-50%, -50%) rotate(-6deg) scaleX(2.35) scaleY(1.3);
      }
    }

    @keyframes impactSmokePuff {
      0%, 32% {
        opacity: 0;
        transform: translate(-50%, -50%) scale(0.4);
      }
      40% {
        opacity: 0.68;
        transform: translate(-50%, -56%) scale(1.15);
      }
      70%, 100% {
        opacity: 0;
        transform: translate(-50%, -74%) scale(1.9);
      }
    }

    @keyframes nhtsHorizonMajesty {
      0%, 100% {
        transform: scale(1.02) translate3d(0, 0, 0);
      }
      50% {
        transform: scale(1.08) translate3d(-0.8%, -1.2%, 0);
      }
    }

    @keyframes nhtsGodRays {
      0%, 100% {
        opacity: 0.34;
        transform: translate3d(-5%, 0, 0) skewX(-16deg) scaleY(1);
      }
      50% {
        opacity: 0.68;
        transform: translate3d(7%, -2%, 0) skewX(-12deg) scaleY(1.05);
      }
    }

    @keyframes nhtsWindRibbon {
      0% {
        transform: translate3d(-40%, 0, 0);
        opacity: 0;
      }
      22% {
        opacity: 0.65;
      }
      78% {
        opacity: 0.55;
      }
      100% {
        transform: translate3d(135%, -8px, 0);
        opacity: 0;
      }
    }

    @keyframes shipMightySurge {
      0% {
        transform: translate3d(-12px, 8px, 0) rotate(-1.4deg) scale(0.96);
      }
      32% {
        transform: translate3d(5px, -6px, 0) rotate(1.1deg) scale(1.03);
      }
      58% {
        transform: translate3d(14px, 1px, 0) rotate(0.4deg) scale(1.055);
      }
      82% {
        transform: translate3d(2px, -3px, 0) rotate(-0.7deg) scale(1.015);
      }
      100% {
        transform: translate3d(-12px, 8px, 0) rotate(-1.4deg) scale(0.96);
      }
    }

    @keyframes bowSprayBurst {
      0%, 100% {
        opacity: 0.45;
        transform: translate3d(0, 4px, 0) scale(0.92);
      }
      45% {
        opacity: 0.95;
        transform: translate3d(4px, -6px, 0) scale(1.14);
      }
    }

    @keyframes waterWakeGlow {
      0%, 100% {
        opacity: 0.48;
        transform: scaleX(0.92) scaleY(0.95);
      }
      50% {
        opacity: 0.95;
        transform: scaleX(1.14) scaleY(1.08);
      }
    }

    @keyframes popBurstBounce {
      0%, 100% {
        transform: translate3d(0, 0, 0) rotate(-3deg) scale(1);
      }
      50% {
        transform: translate3d(0, -9px, 0) rotate(1deg) scale(1.05);
      }
    }

    @keyframes tooltipPopIn {
      0% {
        opacity: 0;
        transform: translate3d(0, 6px, 0) scale(0.96);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
    }

    @keyframes beaconPulseRing {
      0% {
        transform: scale(0.9);
        opacity: 0.9;
      }
      70% {
        transform: scale(1.75);
        opacity: 0;
      }
      100% {
        transform: scale(1.75);
        opacity: 0;
      }
    }

    .anim-steel-gleam {
      animation: steelGleamSweep 6.4s ease-in-out infinite;
    }

    .anim-mecha-throw {
      animation: mechaThrowStance 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    .anim-dart-launch {
      animation: dartLaunchArc 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    .anim-board-recoil {
      animation: dartboardImpactRecoil 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    .anim-impact-ring {
      animation: impactShockRing 5.2s ease-out infinite;
    }

    .anim-impact-smoke {
      animation: impactSmokePuff 5.2s ease-out infinite;
    }

    .anim-nhts-sky {
      animation: nhtsHorizonMajesty 14s ease-in-out infinite;
    }

    .anim-nhts-prism {
      animation: nhtsGodRays 7.5s ease-in-out infinite;
    }

    .anim-nhts-wind {
      animation: nhtsWindRibbon 5.8s linear infinite;
    }

    .anim-ship-sail {
      animation: shipMightySurge 7.2s cubic-bezier(0.37, 0, 0.25, 1) infinite;
    }

    .anim-bow-spray {
      animation: bowSprayBurst 3.6s ease-in-out infinite;
    }

    .anim-water-wake {
      animation: waterWakeGlow 3.6s ease-in-out infinite;
    }

    .anim-pop-burst {
      animation: popBurstBounce 4.4s ease-in-out infinite;
    }

    .anim-tooltip-in {
      animation: tooltipPopIn 120ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .anim-beacon-ring {
      animation: beaconPulseRing 1.6s cubic-bezier(0.16, 1, 0.3, 1) infinite;
    }

    .animate-typo-float {
      animation: typoFloat 4.8s ease-in-out infinite;
    }

    .animate-stage-sheen {
      animation: stageSheenSweep 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    .animate-kinetic-rays {
      animation: kineticRayPulse 7s ease-in-out infinite;
    }

    /* Specular Hover Shining Sweep for All Design Items & Cards (GPU-only) */
    @keyframes designCardShine {
      0% {
        opacity: 0;
        transform: translate3d(-45%, 0, 0) skewX(-22deg);
      }
      18% {
        opacity: 1;
      }
      82% {
        opacity: 0.92;
      }
      100% {
        opacity: 0;
        transform: translate3d(380%, 0, 0) skewX(-22deg);
      }
    }

    .design-shine-surface {
      position: relative;
      overflow: hidden;
    }

    .design-shine-surface::after {
      content: '';
      position: absolute;
      top: -22%;
      left: -62%;
      width: 50%;
      height: 144%;
      background: linear-gradient(
        105deg,
        transparent 16%,
        rgba(255, 255, 255, 0.08) 38%,
        rgba(255, 255, 255, 0.36) 50%,
        rgba(255, 255, 255, 0.08) 62%,
        transparent 84%
      );
      transform: translate3d(-45%, 0, 0) skewX(-22deg);
      opacity: 0;
      pointer-events: none;
      z-index: 25;
      will-change: transform, opacity;
    }

    @media (hover: hover) and (pointer: fine) {
      .group:hover .design-shine-surface::after,
      .design-shine-surface:hover::after {
        animation: designCardShine 760ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
    }

    @media (hover: none), (pointer: coarse) {
      .design-shine-surface::after {
        display: none !important;
      }
    }

    /* In-Game Collectible Item Levitation (Smooth GPU-only Float) */
    @keyframes collectibleFloatA {
      0%, 100% {
        transform: translate3d(0, 0, 0);
      }
      50% {
        transform: translate3d(0, -7px, 0);
      }
    }

    @keyframes collectibleFloatB {
      0%, 100% {
        transform: translate3d(0, -3px, 0);
      }
      50% {
        transform: translate3d(0, 5px, 0);
      }
    }

    .anim-collectible-a {
      animation: collectibleFloatA 5.4s ease-in-out infinite;
    }

    .anim-collectible-b {
      animation: collectibleFloatB 6.1s ease-in-out infinite;
    }

    /* Realistic 3D Book Page-Turn Keyframes */
    @keyframes bookFlipForward {
      0% {
        transform: rotateY(0deg);
      }
      100% {
        transform: rotateY(-180deg);
      }
    }

    @keyframes bookFlipBackward {
      0% {
        transform: rotateY(0deg);
      }
      100% {
        transform: rotateY(180deg);
      }
    }

    @keyframes bookFrontShadow {
      0% {
        opacity: 0;
      }
      48% {
        opacity: 0.42;
      }
      100% {
        opacity: 0.55;
      }
    }

    @keyframes bookBackShadow {
      0% {
        opacity: 0.5;
      }
      52% {
        opacity: 0.34;
      }
      100% {
        opacity: 0;
      }
    }

    @keyframes bookUnderReveal {
      0% {
        opacity: 0.48;
      }
      65% {
        opacity: 0.14;
      }
      100% {
        opacity: 0;
      }
    }

    @keyframes bookOpenReveal {
      0% {
        opacity: 0;
        transform: perspective(2000px) scale(0.94) translateY(8px);
      }
      100% {
        opacity: 1;
        transform: perspective(2000px) scale(1) translateY(0);
      }
    }

    @keyframes ledSlideEnterNext {
      0% {
        opacity: 0.25;
        transform: translate3d(2.5%, 0, 0) scale(1.01);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
    }

    @keyframes ledSlideEnterPrev {
      0% {
        opacity: 0.25;
        transform: translate3d(-2.5%, 0, 0) scale(1.01);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
    }

    .book-stage-perspective {
      perspective: 2600px;
    }

    .book-leaf-3d {
      transform-style: preserve-3d;
      will-change: transform;
    }

    .book-face-front {
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }

    .book-face-back {
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      transform: rotateY(180deg);
    }

    .anim-book-flip-next {
      transform-origin: left center;
      animation: bookFlipForward 560ms cubic-bezier(0.34, 0.08, 0.2, 1) forwards;
    }

    .anim-book-flip-prev {
      transform-origin: right center;
      animation: bookFlipBackward 560ms cubic-bezier(0.34, 0.08, 0.2, 1) forwards;
    }

    .anim-book-front-shade {
      animation: bookFrontShadow 560ms cubic-bezier(0.34, 0.08, 0.2, 1) forwards;
    }

    .anim-book-back-shade {
      animation: bookBackShadow 560ms cubic-bezier(0.34, 0.08, 0.2, 1) forwards;
    }

    .anim-book-under-reveal {
      animation: bookUnderReveal 560ms cubic-bezier(0.34, 0.08, 0.2, 1) forwards;
    }

    .anim-book-open {
      animation: bookOpenReveal 420ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .anim-led-next {
      animation: ledSlideEnterNext 360ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .anim-led-prev {
      animation: ledSlideEnterPrev 360ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* Freeze all background animations & transitions while a modal is active */
    .app-bg-frozen,
    .app-bg-frozen *,
    .app-bg-frozen *::before,
    .app-bg-frozen *::after {
      animation-play-state: paused !important;
      transition: none !important;
    }

    .app-bg-frozen {
      pointer-events: none;
    }

    /* Hide background paint layer under fullscreen modals while preserving scrollY */
    .app-bg-hidden {
      visibility: hidden !important;
    }

    /* Isolate layout/paint and defer offscreen rendering per modal chapter for weak/mid devices */
    .modal-chapter-contain {
      contain: layout style;
      content-visibility: auto;
      contain-intrinsic-size: auto 560px;
    }

    @media (prefers-reduced-motion: reduce) {
      .animate-typo-float,
      .animate-stage-sheen,
      .animate-kinetic-rays,
      .animate-marquee,
      .anim-steel-gleam,
      .anim-mecha-throw,
      .anim-dart-launch,
      .anim-board-recoil,
      .anim-impact-ring,
      .anim-impact-smoke,
      .anim-nhts-sky,
      .anim-nhts-prism,
      .anim-nhts-wind,
      .anim-ship-sail,
      .anim-bow-spray,
      .anim-water-wake,
      .anim-pop-burst,
      .anim-beacon-ring,
      .anim-collectible-a,
      .anim-collectible-b {
        animation: none !important;
      }
      .group:hover .design-shine-surface::after,
      .design-shine-surface:hover::after {
        animation: none !important;
      }
    }

    @keyframes portalClipExpand {
      0% {
        clip-path: circle(0px at var(--ox, 50%) var(--oy, 40px));
      }
      100% {
        clip-path: circle(155vmax at var(--ox, 50%) var(--oy, 40px));
      }
    }

    @keyframes portalShockwave {
      0% {
        transform: translate(-50%, -50%) scale(0.15);
        opacity: 0.95;
      }
      100% {
        transform: translate(-50%, -50%) scale(16);
        opacity: 0;
      }
    }

    @keyframes portalLabelPop {
      0% {
        opacity: 0;
        transform: translateY(16px) scale(0.92);
        letter-spacing: 0.22em;
      }
      100% {
        opacity: 1;
        transform: translateY(0) scale(1);
        letter-spacing: 0.14em;
      }
    }

    @keyframes portalProgressBar {
      0% { transform: scaleX(0); }
      100% { transform: scaleX(1); }
    }

    @keyframes modeEntrance {
      0% {
        opacity: 0;
        transform: translateY(14px) scale(0.99);
      }
      100% {
        opacity: 1;
        transform: none;
      }
    }

    @keyframes switchBtnSheen {
      0% { transform: translateX(-140%) skewX(-18deg); }
      100% { transform: translateX(240%) skewX(-18deg); }
    }

    .portal-curtain-in {
      animation: portalClipExpand 520ms cubic-bezier(0.76, 0, 0.24, 1) forwards;
    }

    .portal-curtain-out {
      clip-path: circle(155vmax at var(--ox, 50%) var(--oy, 40px));
      opacity: 0;
      transform: scale(1.04);
      transition:
        opacity 460ms cubic-bezier(0.16, 1, 0.3, 1),
        transform 460ms cubic-bezier(0.16, 1, 0.3, 1);
    }

    .portal-shockwave {
      animation: portalShockwave 640ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .portal-label-in {
      animation: portalLabelPop 360ms cubic-bezier(0.16, 1, 0.3, 1) 110ms both;
    }

    .portal-bar-fill {
      transform-origin: left center;
      animation: portalProgressBar 460ms cubic-bezier(0.22, 1, 0.36, 1) 60ms both;
    }

    /* Using backwards fill so no lingering transform creates a containing block for fixed elements */
    .animate-mode-in {
      animation: modeEntrance 540ms cubic-bezier(0.16, 1, 0.3, 1) backwards;
    }

    .switch-sheen::after {
      content: '';
      position: absolute;
      inset: 0;
      width: 45%;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 255, 255, 0.5),
        transparent
      );
      transform: translateX(-140%) skewX(-18deg);
      pointer-events: none;
    }

    .switch-sheen:hover::after {
      animation: switchBtnSheen 680ms ease forwards;
    }

    @keyframes switchHintCycle {
      0%, 10% {
        opacity: 0;
        transform: translate3d(0, -4px, 0) scale(0.96);
      }
      16%, 54% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
      62%, 100% {
        opacity: 0;
        transform: translate3d(0, -3px, 0) scale(0.97);
      }
    }

    .switch-hint-cycle {
      will-change: transform, opacity;
      animation: switchHintCycle 8.5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    /* Mobile & Tablet Touch Ergonomics + Scrollbars + Single-Page Book Animations */
    button, [role="button"] {
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
    }

    /* Keep Native Apple Haptic Touch Link Preview intact, prevent ::selection tint,
       and allow immediate vertical pan-y scrolling right after Haptic Touch dismissal */
    a {
      -webkit-tap-highlight-color: transparent;
      -webkit-touch-callout: default;
      -webkit-user-select: none;
      user-select: none;
      touch-action: pan-y;
    }

    img, picture, svg {
      -webkit-user-select: none;
      user-select: none;
    }

    img::selection,
    a::selection,
    a *::selection {
      background: transparent !important;
    }

    /* Prevent stray focus rings after touch tap or returning from external apps/tabs (e.g. YouTube) */
    a:focus:not(:focus-visible),
    button:focus:not(:focus-visible) {
      outline: none !important;
      box-shadow: none !important;
    }

    /* Crisp, unclipped inset keyboard focus ring strictly on :focus-visible
       (never appears on touch taps or when returning from external tabs like YouTube) */
    .card-focus-dark:focus-visible {
      outline: 2px solid #FFD147;
      outline-offset: -2px;
    }

    .card-focus-light:focus-visible {
      outline: 2px solid #4F46E5;
      outline-offset: -2px;
    }

    .no-scrollbar {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }

    .no-scrollbar::-webkit-scrollbar {
      display: none;
    }

    .safe-bottom {
      padding-bottom: max(0.625rem, env(safe-area-inset-bottom));
    }

    /* Mobile Handbook: grows smoothly larger & glides cleanly right */
    @keyframes bookMobileExpandRight {
      0% {
        opacity: 0.85;
        transform: translate3d(-6%, 4px, 0) scale(0.88);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
    }

    .anim-book-mobile-open {
      transform-origin: center center;
      animation: bookMobileExpandRight 360ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes singlePageTurnNext {
      0% {
        transform: rotateY(0deg);
        opacity: 1;
      }
      72% {
        opacity: 0.94;
      }
      100% {
        transform: rotateY(-122deg);
        opacity: 0;
      }
    }

    @keyframes singlePageTurnPrev {
      0% {
        transform: rotateY(-112deg);
        opacity: 0.25;
      }
      100% {
        transform: rotateY(0deg);
        opacity: 1;
      }
    }

    .anim-single-turn-next {
      transform-origin: left center;
      animation: singlePageTurnNext 360ms cubic-bezier(0.32, 0.08, 0.24, 1) forwards;
    }

    .anim-single-turn-prev {
      transform-origin: left center;
      animation: singlePageTurnPrev 360ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .handbook-scrubber {
      -webkit-appearance: none;
      appearance: none;
      background: rgba(255, 255, 255, 0.14);
      height: 4px;
      border-radius: 9999px;
      outline: none;
    }
    .handbook-scrubber::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 18px;
      height: 18px;
      border-radius: 9999px;
      background: #FFFFFF;
      border: 2px solid #E11D48;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
      cursor: pointer;
    }
    .handbook-scrubber::-moz-range-thumb {
      width: 18px;
      height: 18px;
      border-radius: 9999px;
      background: #FFFFFF;
      border: 2px solid #E11D48;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
      cursor: pointer;
    }

    @media (prefers-reduced-motion: reduce) {
      .switch-hint-cycle {
        animation: none !important;
        opacity: 0.92;
      }
      .anim-book-mobile-open,
      .anim-single-turn-next,
      .anim-single-turn-prev {
        animation: none !important;
      }
    }
  `}</style>
  );
});

// ============================================================================
// 3. REAL A4 PDF GENERATOR & CLEAN IFRAME PRINT ENGINE (RESUME FALLBACK)
// ============================================================================

// Resume PDF and print builders are imported from ./lib/resumePdf.

// ============================================================================
// 4. DYNAMIC HOVER-EXPANDING EXPERIENCE CARD (TOP-ALIGNED + WORKPLACE PHOTO)
// ============================================================================

const WorkplacePhoto = ({ src, alt, className = '', fallbackGradient = '' }) => {
  const candidates = useMemo(() => getImageCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const activeSrc = candidates[candidateIdx];
  const [loaded, setLoaded] = useState(() =>
    Boolean(activeSrc && loadedImageUrls.has(activeSrc))
  );

  useEffect(() => {
    setCandidateIdx(0);
  }, [src]);

  useEffect(() => {
    setLoaded(Boolean(activeSrc && loadedImageUrls.has(activeSrc)));
  }, [activeSrc]);

  if (!activeSrc) {
    return (
      <div
        className={`w-full h-full flex items-end p-3 ${className}`}
        style={{
          background:
            fallbackGradient ||
            'linear-gradient(135deg, rgba(79,70,229,0.16) 0%, rgba(14,165,233,0.12) 100%)',
        }}
      >
        <span className="font-mono-tech text-[10px] text-black/45 truncate">
          {src}
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading="eager"
      decoding="async"
      onLoad={() => {
        loadedImageUrls.add(activeSrc);
        setLoaded(true);
      }}
      onError={() => setCandidateIdx((prev) => prev + 1)}
      className={`w-full h-full object-cover transition-opacity duration-300 ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
};

const ExperienceCard = React.memo(({
  exp,
  displayNumber,
  isExpanded,
  isCompressed,
  isSingleResult,
  matchedTags,
  onMouseEnter,
  onMouseLeave,
  onOpen,
}) => {
  const cardRef = useRef(null);
  const hoverIntentRef = useRef(null);
  const moveRafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (hoverIntentRef.current) clearTimeout(hoverIntentRef.current);
      if (moveRafRef.current !== null) window.cancelAnimationFrame(moveRafRef.current);
    };
  }, []);

  const handleIntentEnter = (e) => {
    if (e?.pointerType === 'touch') return;
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches) return;
    if (hoverIntentRef.current) clearTimeout(hoverIntentRef.current);
    hoverIntentRef.current = setTimeout(() => {
      onMouseEnter();
    }, 45);
  };

  const handlePointerMove = (e) => {
    if (e?.pointerType === 'touch') return;
    if (!isExpanded || moveRafRef.current !== null) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    moveRafRef.current = window.requestAnimationFrame(() => {
      moveRafRef.current = null;
      const node = cardRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const px = x / rect.width - 0.5;
      const py = y / rect.height - 0.5;

      node.style.setProperty('--mx', `${x.toFixed(1)}px`);
      node.style.setProperty('--my', `${y.toFixed(1)}px`);
      node.style.setProperty('--rx', `${(-py * 3).toFixed(2)}deg`);
      node.style.setProperty('--ry', `${(px * 3).toFixed(2)}deg`);
      node.style.setProperty('--ty', '-5px');
    });
  };

  const handlePointerLeave = () => {
    if (hoverIntentRef.current) {
      clearTimeout(hoverIntentRef.current);
      hoverIntentRef.current = null;
    }
    if (moveRafRef.current !== null) {
      window.cancelAnimationFrame(moveRafRef.current);
      moveRafRef.current = null;
    }
    const node = cardRef.current;
    if (node) {
      node.style.setProperty('--rx', '0deg');
      node.style.setProperty('--ry', '0deg');
      node.style.setProperty('--ty', '0px');
    }
    onMouseLeave();
  };

  const expGrow = isSingleResult
    ? 1
    : isExpanded
    ? 2.25
    : isCompressed
    ? 0.85
    : 1;

  const expHref = `/business?exp=${encodeURIComponent(exp.id)}`;

  return (
    <a
      ref={cardRef}
      href={expHref}
      aria-label={`Open case study for ${exp.role} at ${exp.company}`}
      onPointerEnter={handleIntentEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onBlur={handlePointerLeave}
      onClick={(e) => {
        if (!shouldInterceptLinkClick(e)) return;
        e.preventDefault();
        e.currentTarget.blur();
        onOpen();
      }}
      style={{
        '--exp-grow': expGrow,
        '--spot-color': exp.spotlightColor,
      }}
      className={`exp-card-shell card-focus-light isolate group min-w-0 rounded-[26px] sm:rounded-[28px] overflow-hidden cursor-pointer no-underline text-inherit focus:outline-none lg:h-[495px] flex flex-col p-5 sm:p-7 ${
        isExpanded
          ? 'border border-white/15 shadow-[0_28px_64px_rgba(15,23,42,0.28)]'
          : 'apple-glass-card lg:hover:border-white'
      }`}
    >
      {/* Cross-Fading Dark Liquid Glass Layer (behind static content via isolate + -z-10) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[28px] bg-[#161619] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ opacity: isExpanded ? 1 : 0 }}
      />

      {/* Ambient Color Glow inside Dark Glass State */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[28px] transition-opacity duration-500"
        style={{
          background: exp.accentGlow,
          opacity: isExpanded ? 1 : 0,
        }}
      />

      {/* Cursor-Tracking Frosted Spotlight */}
      <div
        aria-hidden="true"
        className="exp-spotlight pointer-events-none absolute inset-0 -z-10 rounded-[28px] transition-opacity duration-300"
        style={{ opacity: isExpanded ? 1 : 0 }}
      />

      {/* Top Row: Auto-Numbering & Period */}
      <div className="flex items-center justify-between gap-3 shrink-0">
        <span
          className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[11px] font-mono-tech font-semibold tracking-wider transition-colors duration-300 ${
            isExpanded
              ? 'bg-white/12 text-white border border-white/15'
              : 'bg-black/[0.05] text-[#1D1D1F]'
          }`}
        >
          {displayNumber}
        </span>

        <span
          className={`text-[11px] sm:text-xs font-medium tracking-tight truncate transition-colors duration-300 ${
            isExpanded ? 'text-white/65' : 'text-[#6E6E73]'
          }`}
        >
          {exp.period}
        </span>
      </div>

      {/* Top-Aligned Title Block (Strictly Aligned Top-to-Top Across All Panels) */}
      <div className="mt-4 sm:mt-5 flex flex-col justify-start shrink-0 lg:min-h-[108px]">
        <p
          className={`text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] mb-1.5 transition-colors duration-300 ${
            isExpanded ? 'text-indigo-300' : 'text-[#4F46E5]'
          }`}
        >
          {exp.company}
        </p>

        <h3
          className={`text-xl sm:text-[22px] font-semibold tracking-tight leading-snug transition-colors duration-300 ${
            isExpanded ? 'text-white' : 'text-[#1D1D1F]'
          }`}
        >
          {exp.role}
        </h3>

        <p
          className={`mt-1.5 text-xs leading-relaxed transition-colors duration-300 ${
            isExpanded ? 'text-white/55' : 'text-[#6E6E73]'
          }`}
        >
          {exp.subUnit}
        </p>
      </div>

      {/* Workplace Photo Frame (Aligned Below Header Across All Cards) */}
      {exp.workplaceImage && (
        <div
          className={`relative mt-4 w-full rounded-[18px] overflow-hidden border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 ${
            isExpanded
              ? 'h-32 sm:h-36 border-white/15 shadow-[0_12px_30px_rgba(0,0,0,0.45)]'
              : 'h-44 sm:h-48 lg:h-40 border-black/[0.06] shadow-[0_4px_14px_rgba(15,23,42,0.06)]'
          }`}
        >
          <WorkplacePhoto
            src={exp.workplaceImage}
            alt={exp.workplaceCaption || `${exp.company} workplace`}
            fallbackGradient={exp.accentGlow}
            className={`transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isExpanded ? 'scale-[1.04]' : 'lg:group-hover:scale-[1.03]'
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
          />
        </div>
      )}

      {/* Middle Expandable Preview Drawer + Bottom Action Bar */}
      <div className="flex flex-col justify-end flex-1 mt-4 lg:mt-3">
        <div
          className={`transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isExpanded || isSingleResult
              ? 'overflow-hidden max-h-[175px] opacity-100 mt-1 pb-1'
              : 'lg:overflow-hidden lg:max-h-0 lg:opacity-0 lg:mt-0 max-lg:max-h-none max-lg:opacity-100 max-lg:mt-0'
          }`}
        >
          <p
            className={`text-[13px] leading-relaxed line-clamp-3 lg:line-clamp-2 transition-colors duration-300 ${
              isExpanded ? 'text-white/80' : 'text-[#424245]'
            }`}
          >
            {exp.previewSummary}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {exp.highlights.map((item) => (
              <span
                key={item}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium leading-none transition-colors ${
                  isExpanded
                    ? 'bg-white/10 text-white/90 border border-white/15'
                    : 'bg-black/[0.045] text-[#424245]'
                }`}
              >
                {item}
              </span>
            ))}
            {exp.channels.map((ch) => (
              <span
                key={ch}
                className={`px-2.5 py-1 rounded-full text-[11px] leading-none transition-colors ${
                  isExpanded
                    ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/20'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>

        {/* Matched Custom Tags Pill Indicator */}
        {matchedTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {matchedTags.map((tag) => (
              <span
                key={tag.id}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium leading-none ${
                  isExpanded
                    ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                <Tag className="w-2.5 h-2.5" />
                <span>{tag.label}</span>
              </span>
            ))}
          </div>
        )}

        {/* Footer Action Prompt (Generous mt-5 on mobile/tablet so divider line never touches pills) */}
        <div
          className={`mt-5 lg:mt-auto pt-4 border-t flex items-center justify-between transition-colors duration-300 ${
            isExpanded ? 'border-white/12' : 'border-black/[0.08]'
          }`}
        >
          <span
            className={`text-xs font-medium transition-colors duration-300 ${
              isExpanded ? 'text-white' : 'text-[#424245]'
            }`}
          >
            {isExpanded ? 'Open full case study' : 'View details'}
          </span>
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
              isExpanded
                ? 'bg-white text-[#1D1D1F] translate-x-0.5 -translate-y-0.5'
                : 'bg-black/[0.05] text-[#1D1D1F] lg:group-hover:bg-[#1D1D1F] lg:group-hover:text-white'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </a>
  );
});

// ============================================================================
// 5. CASE STUDY MODAL (BUSINESS MINIMAL — 3 MANDATORY BLOCKS + WORKPLACE PHOTO)
// ============================================================================

const CaseStudyModal = ({
  experience,
  currentIndex,
  total,
  instant = false,
  onClose,
  onNavigate,
}) => {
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
  }, [experience?.id, syncScrollMetrics]);

  useEffect(() => {
    if (!experience) return;
    const scroller = scrollRef.current;
    const inner = contentRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncScrollMetrics);
    ro.observe(scroller);
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [experience?.id, syncScrollMetrics]);

  useEffect(() => {
    if (!experience) return;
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
  }, [Boolean(experience), total, onClose, onNavigate]);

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
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-3"
      role="dialog"
      aria-modal="true"
      aria-label={`${experience.role} at ${experience.company}`}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 transition-opacity"
      />

      <div className={`relative z-10 w-full max-w-[1280px] h-[100dvh] sm:h-[96dvh] flex flex-col rounded-none sm:rounded-[24px] bg-white border border-white shadow-[0_32px_90px_rgba(15,23,42,0.28)] overflow-hidden ${instant ? '' : 'animate-modal-in'}`}>
        {/* 120fps GPU Reading Progress Bar */}
        <div className="h-[3px] w-full bg-black/[0.06] shrink-0 overflow-hidden">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left will-change-transform bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9]"
            style={{ transform: 'translate3d(0,0,0) scaleX(0)' }}
          />
        </div>

        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-3 border-b border-black/[0.06] bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#1D1D1F] text-white font-mono-tech text-[11px] font-semibold">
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
            className="w-8 h-8 rounded-full bg-black/[0.06] hover:bg-black/[0.12] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Case Study Content */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="modal-scroll-area flex-1 overflow-y-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-8"
        >
          <div ref={contentRef} className="max-w-[1160px] mx-auto space-y-8">
            {/* Role Banner (Side-by-Side on Desktop for Maximum Screen Efficiency) */}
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

              {/* Real Workplace Photo Banner */}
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

            {/* 01 / WHO I WORK FOR */}
            <section className="rounded-2xl bg-[#F5F5F7] border border-black/[0.05] p-5 sm:p-6">
              <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-2">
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

            {/* 02 / WHAT I DID */}
            <section className="space-y-4">
              <div>
                <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-1.5">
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
                      <span className="mt-0.5 w-6 h-6 rounded-full bg-indigo-50 text-[#4F46E5] font-mono-tech text-[11px] font-semibold flex items-center justify-center shrink-0">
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

            {/* 03 / WHAT IS MY IMPACT */}
            <section className="rounded-2xl bg-[#161619] text-white p-5 sm:p-6 space-y-5">
              <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-300">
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
                    <p className="font-mono-tech text-xl sm:text-2xl font-bold text-white tracking-tight">
                      {metric.value}
                    </p>
                    <div className="mt-1.5">
                      <p className="text-xs font-medium text-white/85 leading-snug">
                        {metric.label}
                      </p>
                      {metric.subtext && (
                        <p className="mt-0.5 font-mono-tech text-[10px] text-indigo-200/75 leading-snug">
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

        {/* Footer Navigation Between Filtered Roles */}
        {total > 1 && (
          <div className="safe-bottom flex items-center justify-between px-4 sm:px-8 py-3 border-t border-black/[0.06] bg-[#FAFAFC] shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-black/[0.04] border border-black/[0.08] text-xs font-medium text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Role</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1D1D1F] hover:bg-[#333336] text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <span>Next Role</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 5A. PRINTABLE RESUME PREVIEW MODAL
// ============================================================================

const ResumePreviewModal = ({ isOpen, instant = false, onClose, tags, onNotify }) => {
  const [downloadState, setDownloadState] = useState('idle');

  useEffect(() => {
    if (!isOpen) return;
    setDownloadState('idle');
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownloadPdf = async () => {
    if (downloadState === 'generating') return;
    setDownloadState('generating');

    try {
      const fileName = PROFILE.resumeFileName || 'Resume_HoangNamLe.pdf';
      let usedStaticPdf = false;

      if (isSafeAssetPath(PROFILE.resumePdfUrl)) {
        try {
          const res = await fetch(PROFILE.resumePdfUrl, { method: 'HEAD' });
          const contentType = res.headers.get('content-type') || '';
          if (res.ok && contentType.toLowerCase().includes('pdf')) {
            const link = document.createElement('a');
            link.href = PROFILE.resumePdfUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            usedStaticPdf = true;
          }
        } catch {
          // Fall back cleanly to generated A4 PDF in sandbox preview
        }
      }

      if (!usedStaticPdf) {
        const pdfBlob = generateResumePdfBlob(tags);
        const blobUrl = URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      }

      setDownloadState('done');
      portfolioTracker.trackEvent('resume_download', {
        targetId: 'resume-pdf',
        targetLabel: fileName,
      });
      if (onNotify) onNotify(`Downloaded ${fileName}`);
      setTimeout(() => setDownloadState('idle'), 2000);
    } catch {
      setDownloadState('idle');
      printCleanResumeDocument(tags);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Resume Preview"
    >
      <div onClick={onClose} className="fixed inset-0 bg-black/60" />

      <div className={`relative z-10 w-full max-w-[1060px] h-[100dvh] sm:h-[96dvh] flex flex-col rounded-none sm:rounded-[24px] bg-white border border-black/10 shadow-2xl overflow-hidden ${instant ? '' : 'animate-modal-in'}`}>
        <div className="flex items-center justify-between gap-2.5 px-4 sm:px-6 py-3 border-b border-black/[0.06] bg-[#FAFAFC] shrink-0">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-[#1D1D1F] truncate">
              Resume — {PROFILE.name}
            </p>
            <p className="text-[10.5px] sm:text-[11px] text-[#6E6E73] truncate">
              A4 Single-Page PDF Ready
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadState === 'generating'}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.97] disabled:opacity-60 text-white text-xs font-medium transition-all duration-150 cursor-pointer whitespace-nowrap"
            >
              {downloadState === 'done' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                {downloadState === 'generating'
                  ? 'Creating...'
                  : downloadState === 'done'
                  ? 'Saved'
                  : 'Download PDF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                portfolioTracker.trackEvent('resume_print', {
                  targetId: 'resume-print',
                  targetLabel: 'Resume Print',
                });
                printCleanResumeDocument(tags);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-black/[0.04] active:scale-[0.97] border border-black/[0.1] text-[#1D1D1F] text-xs font-medium transition-all duration-150 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="w-8 h-8 rounded-full bg-black/[0.06] hover:bg-black/[0.12] active:scale-[0.95] flex items-center justify-center text-[#1D1D1F] transition-all duration-150 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          id="printable-resume"
          className="modal-scroll-area safe-bottom flex-1 overflow-y-auto p-5 sm:p-10 text-[#1D1D1F] space-y-6 bg-white"
        >
          <div className="border-b border-black/15 pb-4">
            <h1 className="text-2xl font-bold tracking-tight">
              {PROFILE.upperName}
            </h1>
            <p className="text-sm font-medium text-[#4F46E5] mt-0.5">
              {PROFILE.title}
            </p>
            <p className="text-xs text-[#6E6E73] mt-2">
              {PROFILE.contact.email} | {PROFILE.contact.phone} |{' '}
              {PROFILE.contact.address}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-1.5">
              Professional Summary
            </h2>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#333336]">
              {PROFILE.summary}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-3">
              Work Experience
            </h2>
            <div className="space-y-4">
              {EXPERIENCES.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {exp.role}{' '}
                      <span className="font-normal text-[#6E6E73]">
                        — {exp.company}
                      </span>
                    </h3>
                    <span className="text-xs text-[#6E6E73]">{exp.period}</span>
                  </div>
                  <ul className="mt-1.5 space-y-1 list-disc pl-4 text-xs text-[#333336] leading-relaxed">
                    {exp.whatIDid.responsibilities.map((r) => (
                      <li key={r.title}>
                        <span className="font-semibold">{r.title}:</span>{' '}
                        {r.detail}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-black/10">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-2">
                Education
              </h2>
              <div className="space-y-2.5">
                {PROFILE.education.map((edu) => (
                  <div key={edu.school} className="text-xs">
                    <p className="font-semibold">{edu.school}</p>
                    <p className="text-[#424245]">{edu.degree}</p>
                    <p className="text-[#6E6E73]">
                      {edu.period} · {edu.scoreLabel}: {edu.scoreValue}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-2">
                Core Competencies &amp; Credentials
              </h2>
              <ul className="space-y-1 text-xs text-[#333336] list-disc pl-4">
                {tags.map((t) => (
                  <li key={t.id}>{t.label}</li>
                ))}
                <li>IELTS: 8.0</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5B. CINEMATIC RADIAL PORTAL OVERLAY (THE "SWITCH" TRANSITION EFFECT)
// ============================================================================

const SwitchPortalOverlay = React.memo(({ transition }) => {
  if (!transition) return null;

  const isToCreative = transition.targetMode === 'creative';
  const isOut = transition.phase === 'out';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
      style={{
        '--ox': `${transition.originX}px`,
        '--oy': `${transition.originY}px`,
      }}
    >
      <div
        className="portal-shockwave fixed w-28 h-28 rounded-full border-2"
        style={{
          left: `${transition.originX}px`,
          top: `${transition.originY}px`,
          borderColor: isToCreative ? '#FF5E3A' : '#4F46E5',
          boxShadow: isToCreative
            ? '0 0 42px rgba(255, 94, 58, 0.78), inset 0 0 22px rgba(255, 209, 71, 0.5)'
            : '0 0 42px rgba(79, 70, 229, 0.7), inset 0 0 24px rgba(99, 102, 241, 0.45)',
        }}
      />

      <div
        className={`fixed inset-0 flex items-center justify-center ${
          isOut ? 'portal-curtain-out' : 'portal-curtain-in'
        } ${
          isToCreative
            ? 'bg-[#0E1017] text-[#FAF8F5]'
            : 'bg-[#F5F5F7] text-[#1D1D1F]'
        }`}
      >
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: isToCreative
              ? 'radial-gradient(rgba(255,209,71,0.14) 1px, transparent 1px)'
              : 'radial-gradient(rgba(79,70,229,0.11) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background: isToCreative
              ? 'radial-gradient(circle at 50% 50%, rgba(255, 94, 58, 0.22) 0%, rgba(255, 209, 71, 0.1) 36%, transparent 70%)'
              : 'radial-gradient(circle at 50% 50%, rgba(79, 70, 229, 0.14) 0%, rgba(56, 189, 248, 0.09) 38%, transparent 70%)',
          }}
        />

        <div className="relative z-10 flex flex-col items-center text-center px-6 portal-label-in">
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-mono-tech font-semibold tracking-wider mb-4 ${
              isToCreative
                ? 'bg-[#FFD147] text-[#11131C] shadow-[0_0_28px_rgba(255,209,71,0.38)]'
                : 'bg-[#1D1D1F] text-white shadow-[0_10px_30px_rgba(0,0,0,0.16)]'
            }`}
          >
            {isToCreative ? (
              <Zap className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{isToCreative ? 'Mode 02 · /portfolio' : 'Mode 01 · /business'}</span>
          </div>

          <p
            className={`text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight ${
              isToCreative ? 'font-syne text-[#FAF8F5]' : 'text-[#1D1D1F]'
            }`}
          >
            {isToCreative ? 'Design Portfolio' : 'Business Minimal'}
          </p>

          <p
            className={`mt-2 text-xs font-mono-tech tracking-wider ${
              isToCreative ? 'text-[#CBD0E0]' : 'text-[#6E6E73]'
            }`}
          >
            {isToCreative
              ? 'Creative but intentional · Visual Archive'
              : 'Restoring executive view...'}
          </p>

          <div
            className={`mt-6 w-48 sm:w-64 h-1 rounded-full overflow-hidden ${
              isToCreative ? 'bg-white/10' : 'bg-black/10'
            }`}
          >
            <div
              className={`h-full w-full portal-bar-fill ${
                isToCreative
                  ? 'bg-gradient-to-r from-[#FF5E3A] via-[#FF9E44] to-[#FFD147]'
                  : 'bg-[#4F46E5]'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

// ============================================================================
// 5C. SMART DESIGN ASSET DISPLAY (REAL IMAGE + STUDIO STAGE + BESPOKE FALLBACK)
// ============================================================================

const DesignAssetImage = React.memo(({
  src,
  alt,
  projectId,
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

  // Bespoke fallback card shown only in preview sandboxes without /public assets
  const fileName = src ? src.split('/').pop() : '';

  return (
    <div
      className={`relative w-full h-full min-h-[200px] overflow-hidden select-none flex flex-col justify-between p-5 sm:p-6 ${className}`}
      style={{
        backgroundColor: '#0A0A0E',
        backgroundImage: `radial-gradient(circle at 82% 22%, ${accent}38 0%, ${accentSecondary}16 42%, transparent 72%)`,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono-tech font-semibold tracking-wide text-[#08080A]"
          style={{ backgroundColor: accentSecondary }}
        >
          Local asset
        </span>
        <span className="font-mono-tech text-[10px] text-white/55 truncate max-w-[200px]">
          {src}
        </span>
      </div>

      <div className="relative z-10 mt-auto pt-6">
        <p className="font-syne text-base sm:text-lg font-bold text-white leading-snug max-w-md">
          {alt}
        </p>
        <p className="mt-1 font-mono-tech text-[11px] text-white/50">
          {fileName} · renders automatically from your public/ folder
        </p>
      </div>
    </div>
  );
});

// ============================================================================
// 5D. FULLSCREEN IMAGE LIGHTBOX INSPECTOR
// ============================================================================

const DesignLightbox = ({
  assets,
  currentIndex,
  project,
  onClose,
  onNavigate,
}) => {
  const touchStartRef = useRef(null);
  const isOpen =
    currentIndex !== null && Boolean(assets && assets[currentIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && assets.length > 1) onNavigate(1);
      if (e.key === 'ArrowLeft' && assets.length > 1) onNavigate(-1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, assets?.length, onClose, onNavigate]);

  if (!isOpen) return null;

  const asset = assets[currentIndex];

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-black/96 text-white animate-modal-in"
      role="dialog"
      aria-modal="true"
      aria-label={asset.title}
    >
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-2.5 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <p className="font-mono-tech text-[10.5px] tracking-wide text-white/55 truncate">
            {project?.title} · {asset.chapterTitle}
          </p>
          <p className="text-sm font-semibold text-white truncate">
            {asset.title}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="px-2.5 py-1 rounded-full bg-white/10 font-mono-tech text-xs text-white/85">
            {currentIndex + 1} / {assets.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen image"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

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
            className="absolute left-3 sm:left-5 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/70 hover:bg-white hover:text-[#08080A] border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="w-full max-w-[96vw] h-full max-h-full rounded-xl overflow-hidden border border-white/10 bg-black flex items-center justify-center">
          <DesignAssetImage
            src={asset.src}
            alt={asset.title}
            projectId={project?.id}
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
            className="absolute right-3 sm:right-5 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/70 hover:bg-white hover:text-[#08080A] border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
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
    </div>
  );
};

// ============================================================================
// 5D-2. VIEW-ONLY PDF.JS CANVAS ENGINE, LIVE COVER PREVIEW & READER MODAL
// (Renders decks & handbooks strictly to canvas — zero browser download/print UI)
// ============================================================================

// PDF.js offscreen canvas renderer imported from ./lib/mediaPipeline.

// ============================================================================
// 5D-2A. INTERACTIVE 3D FLIPBOOK HANDBOOK SHOWCASE
// Strictly renders 1 full PDF page per book face (never splits 1 PDF page in 2),
// auto-matches real PDF page aspect ratio, and pauses smoothly when frozen
// ============================================================================

const InteractiveHandbookShowcase = ({ asset, project, isPaused = false }) => {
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

const LedStageDeckShowcase = ({ asset, project, isPaused = false }) => {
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
  );
};

// Dispatcher choosing between 3D Flipbook Handbook vs Stage LED Deck
const DesignPdfDeckCard = ({ asset, project, isPaused = false }) => {
  if (asset.renderMode === 'handbook') {
    return (
      <div className={asset.span || 'sm:col-span-2'}>
        <InteractiveHandbookShowcase
          asset={asset}
          project={project}
          isPaused={isPaused}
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
      />
    </div>
  );
};

const PdfDocumentModal = ({ docState, project, onClose }) => {
  const asset = docState?.asset || null;
  const isOpen = Boolean(asset);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [renderStatus, setRenderStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const pdfDocRef = useRef(null);
  const touchStartXRef = useRef(null);

  const bookmarks = useMemo(() => asset?.bookmarks || [], [asset]);

  const activeBookmark = useMemo(() => {
    if (!bookmarks.length) return null;
    let found = bookmarks[0];
    for (let i = 0; i < bookmarks.length; i += 1) {
      if (bookmarks[i].page <= currentPage) {
        found = bookmarks[i];
      }
    }
    return found;
  }, [bookmarks, currentPage]);

  // Load PDF document when modal opens
  useEffect(() => {
    if (!isOpen || !asset?.src) return;
    let cancelled = false;
    setCurrentPage(docState?.initialPage || 1);
    setTotalPages(asset.pageCount || 1);
    setZoom(1);
    setRenderStatus('loading');
    setErrorMessage('');
    pdfDocRef.current = null;

    getCachedPdfDocument(asset.src)
      .then((pdfDoc) => {
        if (cancelled) return;
        pdfDocRef.current = pdfDoc;
        setTotalPages(pdfDoc.numPages || asset.pageCount || 1);
        setCurrentPage((prev) =>
          Math.min(Math.max(1, prev), pdfDoc.numPages || 1)
        );
        setRenderStatus('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setRenderStatus('error');
        setErrorMessage(
          'Unable to render this PDF in the current preview environment. Deploy with public/viettel/ files to inspect every page.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, asset?.src, docState?.initialPage]);

  // Render active page onto protected view-only <canvas>
  useEffect(() => {
    if (!isOpen || renderStatus !== 'ready' || !pdfDocRef.current) return;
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
        const fitScale = Math.min(
          containerW / baseVp.width,
          containerH / baseVp.height,
          2.2
        );
        const displayScale = Math.max(0.35, fitScale * zoom);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const cssW = Math.floor(baseVp.width * displayScale);
        const cssH = Math.floor(baseVp.height * displayScale);
        const renderVp = page.getViewport({ scale: displayScale * dpr });

        canvas.width = Math.floor(renderVp.width);
        canvas.height = Math.floor(renderVp.height);
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;

        renderTask = page.render({
          canvasContext: ctx,
          viewport: renderVp,
        });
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
      if (renderTask && typeof renderTask.cancel === 'function') {
        try {
          renderTask.cancel();
        } catch {
          // Ignore cancellation error
        }
      }
    };
  }, [isOpen, renderStatus, currentPage, zoom]);

  const goPage = useCallback(
    (delta) => {
      setCurrentPage((prev) =>
        Math.min(Math.max(1, prev + delta), Math.max(1, totalPages))
      );
    },
    [totalPages]
  );

  // Keyboard navigation + block save/print shortcuts while viewing protected decks
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 's' || e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        return;
      }
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goPage(1);
      if (e.key === 'ArrowLeft') goPage(-1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, goPage]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex flex-col bg-[#07070B]/98 text-white animate-modal-in select-none"
      role="dialog"
      aria-modal="true"
      aria-label={asset.title}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top Toolbar (View-Only: No Download / No Print / No Raw File Link) */}
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#0D0D12] shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A] shrink-0"
            style={{ backgroundColor: project?.accentSecondary || '#F4EF81' }}
          >
            <Lock className="w-3 h-3" />
            <span>View only</span>
          </span>
          <div className="min-w-0">
            <p className="font-syne text-sm sm:text-base font-bold text-white truncate">
              {asset.title}
            </p>
            <p className="font-mono-tech text-[10px] text-white/50 truncate">
              {project?.title} · Page {currentPage} of {totalPages}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
            aria-label="Zoom out"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="font-mono-tech text-[11px] text-white/75 w-11 text-center hidden sm:inline">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2)))}
            aria-label="Zoom in"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close document reader"
            className="ml-1 w-9 h-9 rounded-full bg-white/12 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Reader Body: Optional Bookmarks Sidebar + Canvas Stage */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {bookmarks.length > 0 && (
          <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-white/10 bg-[#0B0B10] overflow-y-auto p-4 space-y-2">
            <p className="font-mono-tech text-[10px] tracking-wide text-white/45 px-2 pb-1">
              Sections
            </p>
            {bookmarks.map((bm) => {
              const isActive = activeBookmark?.page === bm.page;
              return (
                <button
                  key={`${bm.page}-${bm.label}`}
                  type="button"
                  onClick={() => setCurrentPage(bm.page)}
                  className={`w-full text-left rounded-xl p-2.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white/12 border border-white/20 text-white'
                      : 'hover:bg-white/[0.06] border border-transparent text-white/65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px]">
                    <span
                      style={
                        isActive
                          ? { color: project?.accentSecondary || '#F4EF81' }
                          : undefined
                      }
                    >
                      P.{String(bm.page).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="text-xs font-semibold mt-0.5">{bm.label}</p>
                  {bm.note && (
                    <p className="text-[11px] text-white/50 mt-0.5 line-clamp-2 leading-snug">
                      {bm.note}
                    </p>
                  )}
                </button>
              );
            })}
          </aside>
        )}

        {/* Canvas Viewport with Touch Swipe Support */}
        <div
          ref={stageRef}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
            const dx = endX - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(dx) > 48) {
              goPage(dx < 0 ? 1 : -1);
            }
          }}
          className="relative flex-1 overflow-auto flex items-center justify-center p-4 sm:p-6 bg-[#060609]"
        >
          {renderStatus === 'loading' && (
            <div className="flex flex-col items-center gap-3 text-white/70">
              <Loader2 className="w-7 h-7 animate-spin text-[#F4EF81]" />
              <p className="font-mono-tech text-xs">Loading pages...</p>
            </div>
          )}

          {renderStatus === 'error' && (
            <div className="max-w-md rounded-2xl bg-[#111118] border border-white/15 p-6 text-center space-y-3">
              <FileText className="w-8 h-8 mx-auto text-[#F4EF81]" />
              <p className="font-syne text-base font-bold text-white">
                {asset.title}
              </p>
              <p className="text-xs text-white/65 leading-relaxed">
                {errorMessage}
              </p>
            </div>
          )}

          <canvas
            ref={canvasRef}
            className={`rounded-lg shadow-[0_24px_70px_rgba(0,0,0,0.85)] bg-white ${
              renderStatus === 'ready' ? 'block' : 'hidden'
            }`}
          />
        </div>
      </div>

      {/* Bottom Page Navigation Bar */}
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-t border-white/10 bg-[#0D0D12] shrink-0">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => goPage(-1)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-xs font-mono-tech text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Prev</span>
        </button>

        <div className="text-center min-w-0">
          <p className="font-mono-tech text-xs font-semibold text-white">
            {currentPage} / {totalPages}
          </p>
          {activeBookmark?.note && (
            <p className="text-[11px] text-white/55 truncate max-w-md hidden sm:block">
              {activeBookmark.label}: {activeBookmark.note}
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => goPage(1)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full disabled:opacity-35 text-xs font-mono-tech font-bold text-[#08080A] transition-all hover:brightness-110 cursor-pointer"
          style={{ backgroundColor: project?.accentSecondary || '#F4EF81' }}
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// 5D-3. VIDEO PRODUCTION CARD & CINEMA MODAL (ZERO-LAG YOUTUBE EMBED)
// ============================================================================

const DesignVideoCard = React.memo(({ video, indexLabel, compact = false, onPlay }) => {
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
    portfolioTracker.trackEvent('video_play', {
      targetId: video.id,
      targetLabel: video.title,
    });
  };

  const CardTag = safeYoutubeUrl ? 'a' : 'article';
  const linkAttrs = safeYoutubeUrl
    ? {
        href: safeYoutubeUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        onClick: (e) => {
          trackVideoPlay();
          e.currentTarget.blur();
        },
      }
    : {
        role: 'button',
        tabIndex: 0,
        onClick: (e) => {
          trackVideoPlay();
          e.currentTarget.blur();
          if (onPlay) onPlay();
        },
        onKeyDown: (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            trackVideoPlay();
            if (onPlay) onPlay();
          }
        },
      };

  return (
    <CardTag
      {...linkAttrs}
      aria-label={`Watch ${video.title} on YouTube`}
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

        {/* Top Badges */}
        <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center gap-1.5">
          {indexLabel && (
            <span
              className="px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A]"
              style={{ backgroundColor: video.accentSecondary || '#F4EF81' }}
            >
              {indexLabel}
            </span>
          )}
          {video.ownershipBadge && (
            <span className="px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/15 font-mono-tech text-[10px] font-semibold text-white">
              {video.ownershipBadge}
            </span>
          )}
        </div>

        {/* Center Play Trigger */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            className="w-14 h-14 rounded-full flex items-center justify-center text-[#08080A] shadow-[0_12px_32px_rgba(0,0,0,0.6)] transition-transform duration-300 lg:group-hover:scale-110"
            style={{ backgroundColor: video.accentSecondary || '#F4EF81' }}
          >
            <Play className="w-5 h-5 fill-current translate-x-0.5" />
          </span>
        </div>

        <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#09090E]/85 border border-white/15 font-mono-tech text-[10px] font-semibold text-white/90">
            <span>YouTube</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </span>
          {video.year && (
            <span className="px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/15 font-mono-tech text-[10px] text-white/85">
              {video.year}
            </span>
          )}
        </div>
      </div>

      {/* Video Metadata */}
      <div className="p-5 flex flex-col justify-between gap-3 flex-1">
        <div>
          <p className="font-mono-tech text-[11px] text-[#949BB2] truncate">
            {video.program || video.orgBadge} · {video.role}
          </p>
          <h3 className="mt-1 font-syne text-lg sm:text-xl font-bold tracking-tight text-[#FAF8F5] lg:group-hover:text-[#FFD147] transition-colors text-balance">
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
                className="px-2.5 py-1 rounded-full bg-[#FAF8F5]/[0.07] text-[10.5px] font-mono-tech text-[#DDE2F0]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </CardTag>
  );
});

const VideoCinemaModal = ({
  videos,
  currentIndex,
  contextLabel = 'Video Production',
  onClose,
  onNavigate,
}) => {
  const swipeStartRef = useRef(null);
  const isOpen =
    currentIndex !== null && Boolean(videos && videos[currentIndex]);
  const video = isOpen ? videos[currentIndex] : null;
  const ytId = useMemo(() => extractYouTubeId(video?.url), [video?.url]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && videos.length > 1) onNavigate(1);
      if (e.key === 'ArrowLeft' && videos.length > 1) onNavigate(-1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, videos?.length, onClose, onNavigate]);

  if (!isOpen || !video) return null;

  const isVertical = video.orientation === 'vertical';
  const embedUrl = ytId
    ? `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`
    : '';

  return (
    <div
      className="fixed inset-0 z-[85] flex flex-col bg-black/96 text-white animate-modal-in"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-2.5 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <p className="font-mono-tech text-[11px] text-white/55 truncate">
            {contextLabel} · {video.ownershipBadge || video.role}
          </p>
          <p className="font-syne text-sm sm:text-base font-bold text-white truncate">
            {video.title}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isSafeHttpUrl(video.url) && (
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-mono-tech text-[11px] text-white transition-colors"
            >
              <span>YouTube</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cinema Video Stage */}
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
            className="absolute left-3 sm:left-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          className={`w-full rounded-2xl overflow-hidden border border-white/15 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.85)] ${
            isVertical
              ? 'max-w-[440px] aspect-[9/16] max-h-[84dvh]'
              : 'max-w-[min(95vw,1480px)] aspect-[16/9] max-h-[84dvh]'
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
              <p className="text-sm text-white/75">
                Video link could not be embedded.
              </p>
            </div>
          )}
        </div>

        {videos.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next video"
            className="absolute right-3 sm:right-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom Caption */}
      <div className="px-4 sm:px-6 py-2.5 border-t border-white/10 bg-black/80 text-center shrink-0">
        <p className="text-xs sm:text-sm text-white/75 max-w-2xl mx-auto text-pretty">
          {video.caption}
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// 5D-4. INTERACTIVE NARRATIVE KV STAGE (NO FREEZE ON HOVER + INLINE TOOLTIPS)
// ============================================================================

const SelectedBeacon = ({ color = '#F4EF81', className = '' }) => (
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

const SmartLayerImg = ({ src, alt, priority = false, className = '' }) => {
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
    if (
      activeSrc &&
      (loadedImageUrls.has(activeSrc) || imgRef.current?.complete)
    ) {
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

const AdjacentLayerTooltip = ({
  asset,
  accentSecondary = '#F4EF81',
}) => (
  <CursorFollowTooltip
    visible={Boolean(asset)}
    badge={asset?.creditBadge}
    actionLabel="Click to view"
    title={asset?.title}
    caption={asset?.caption}
    accentSecondary={accentSecondary}
  />
);

const NarrativeKVStage = ({ chapter, project, onInspectAsset, isPaused = false }) => {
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

// ============================================================================
// 5D-5. REALISTIC IPHONE 16 PRO & MACBOOK PRO FACEBOOK FEED MOCKUPS
// Seamless manual scrolling with automatic idle-resume (no Auto/Manual button)
// ============================================================================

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

const FacebookMockupShowcase = ({ chapter, project, onInspectAsset, isPaused = false }) => {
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

// ============================================================================
// 5D-6. UNIFIED OPEN-SPACE COLLECTIBLE ITEM SHOWCASE (AUTO-TRIMMED REAL SCALE)
// Zero shining inside modal, zero bottom explanation dock, inline hover tooltip
// ============================================================================

const TrimmedLayerImg = ({ src, alt, className = '' }) => {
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
    if (!rawSrc) return;
    let cancelled = false;

    if (trimmedImageUrlCache.has(rawSrc)) {
      const cached = trimmedImageUrlCache.get(rawSrc);
      setDisplaySrc(cached);
      setLoaded(loadedImageUrls.has(cached));
      return;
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

const ItemShowcaseStage = ({ chapter, project, onInspectAsset, isPaused = false }) => {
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

// ============================================================================
// 5E. AGENCY-GRADE DESIGN CASE STUDY MODAL (WIDESCREEN EXPANDED VIEWPORT)
// ============================================================================

const CreativeProjectModal = ({
  project,
  projectIndex,
  totalProjects,
  instant = false,
  onClose,
  onNavigateProject,
  onCopyColor,
}) => {
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const progressBarRef = useRef(null);
  const maxScrollRef = useRef(0);
  const rafIdRef = useRef(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [activePdfState, setActivePdfState] = useState(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState(null);
  // Ultra-lightweight Preview mode on deep-link (?project=):
  // Defer heavy chapters, PDF.js, canvas auto-trim & preloads until real user interaction
  // so iOS Safari Haptic Touch Preview uses minimal RAM and tears down instantaneously.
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

  // 1a. Detect real user interaction when opened via deep-link (Safari Link Preview never fires these)
  useEffect(() => {
    if (!project) return;
    if (!instant) {
      setPreviewInteractive(true);
      return;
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

  // 1b. Reset scroll position; only mount heavy chapters & preload assets once interactive
  useEffect(() => {
    if (!project) return;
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
    const mountTimer = setTimeout(() => {
      setChaptersReady(true);
      preloadProjectImages(project);
    }, instant ? 20 : 140);
    return () => {
      window.cancelAnimationFrame(rafId);
      clearTimeout(mountTimer);
    };
  }, [project?.id, instant, previewInteractive, syncScrollMetrics]);

  // 1c. Cache scrollHeight via ResizeObserver so scrolling NEVER forces synchronous reflow
  useEffect(() => {
    if (!project || !previewInteractive) return;
    const scroller = scrollRef.current;
    const inner = contentRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncScrollMetrics);
    ro.observe(scroller);
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [project?.id, previewInteractive, syncScrollMetrics]);

  // 2. Lock background page scroll while modal is open
  useEffect(() => {
    if (!project) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [Boolean(project)]);

  // 3. Escape key closes modal ONLY when no child overlay (Lightbox / PDF / Video) is active
  useEffect(() => {
    if (!project) return;
    const handleKey = (e) => {
      if (
        lightboxIndex !== null ||
        activePdfState !== null ||
        activeVideoIndex !== null
      ) {
        return;
      }
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    Boolean(project),
    lightboxIndex,
    activePdfState,
    activeVideoIndex,
    onClose,
  ]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  // 4. Zero-lag, zero-reflow GPU scroll progress tracking
  const handleScroll = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      const el = scrollRef.current;
      const bar = progressBarRef.current;
      if (!el || !bar) return;
      const max = maxScrollRef.current || Math.max(0, el.scrollHeight - el.clientHeight);
      const ratio = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 1;
      bar.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
    });
  }, []);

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

  const isChildOverlayOpen =
    lightboxIndex !== null ||
    activePdfState !== null ||
    activeVideoIndex !== null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-0"
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
      >
        <div className={`relative z-10 w-screen h-[100dvh] flex flex-col bg-[#0E1017] text-[#FAF8F5] overflow-hidden ${instant ? '' : 'animate-modal-in'}`}>
          {/* 120fps GPU-Accelerated Accent Reading Progress Bar */}
          <div className="h-[3px] w-full bg-[#FAF8F5]/10 shrink-0 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left will-change-transform"
              style={{
                transform: 'translate3d(0,0,0) scaleX(0)',
                background: `linear-gradient(90deg, ${project.accent}, ${project.accentSecondary})`,
              }}
            />
          </div>

          {/* Slim Compact Sticky Top Bar */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 border-b border-[#FAF8F5]/10 bg-[#151822] shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="px-2.5 py-0.5 rounded-full font-mono-tech text-[11px] font-bold text-[#11131C] shrink-0"
                style={{ backgroundColor: project.accentSecondary }}
              >
                Case {project.number}
              </span>
              <div className="flex items-baseline gap-2.5 min-w-0 flex-1">
                <p className="font-syne text-sm sm:text-base font-bold text-[#FAF8F5] truncate">
                  {project.title}
                </p>
                <p className="font-mono-tech text-[10px] sm:text-[11px] text-[#949BB2] truncate hidden sm:inline">
                  {project.client} · {totalAssetsCount} items
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close design case study"
              className="w-8 h-8 rounded-full bg-[#FAF8F5]/10 hover:bg-[#FAF8F5]/20 text-[#FAF8F5] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Fullscreen Scrollable Case Study Body (auto-freezes under child overlays) */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className={`modal-scroll-area flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-8 ${
              isChildOverlayOpen ? 'app-bg-frozen app-bg-hidden' : ''
            }`}
          >
            <div ref={contentRef} className="max-w-[1560px] mx-auto space-y-10">
            {/* Hero Intro + Specs */}
            <div className="space-y-6">
              <div>
                <p
                  className="font-mono-tech text-xs tracking-wide mb-2 text-balance"
                  style={{ color: project.accentSecondary }}
                >
                  {project.subtitle}
                </p>
                <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] text-balance">
                  {project.title}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-white/80 leading-relaxed max-w-3xl text-pretty">
                  {project.summary}
                </p>
              </div>

              {/* Project Metadata Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] tracking-wide text-white/45">
                    Client / Context
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                    {project.client}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] tracking-wide text-white/45">
                    Creative Role
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                    {project.role}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] tracking-wide text-white/45 mb-2">
                    Color Palette (click to copy)
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {project.palette.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onCopyColor(hex)}
                        title={`Copy ${hex}`}
                        className="group inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-[10px] font-mono-tech text-white/85 transition-colors cursor-pointer"
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-white/30"
                          style={{ backgroundColor: hex }}
                        />
                        <span>{hex}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Art Direction Concept Note */}
              <div
                className="rounded-2xl p-5 sm:p-6 border"
                style={{
                  background: `linear-gradient(135deg, ${project.accent}18 0%, rgba(255,255,255,0.03) 100%)`,
                  borderColor: `${project.accent}45`,
                }}
              >
                <p
                  className="font-mono-tech text-[11px] font-semibold tracking-wide mb-2"
                  style={{ color: project.accentSecondary }}
                >
                  Scope &amp; creative note
                </p>
                <p className="text-sm text-white/85 leading-relaxed text-pretty">
                  {project.conceptNote}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.deliverables.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-full bg-black/50 border border-white/12 text-[11px] font-mono-tech text-white/80"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Lightweight Cover Snapshot during Safari Haptic Touch Preview (uses already-cached cover only) */}
            {!previewInteractive && project.coverSrc && (
              <div className="rounded-2xl overflow-hidden border border-white/12 bg-[#10131C] aspect-[16/9] w-full">
                <img
                  src={project.coverSrc}
                  alt={project.coverLabel || project.title}
                  loading="eager"
                  decoding="async"
                  className={`w-full h-full object-cover ${project.coverImgClass || ''}`}
                />
              </div>
            )}

            {/* Curated Visual Chapters (deferred completely during passive Safari Haptic Touch Preview) */}
            {previewInteractive && (
            <div className="space-y-12">
              {project.chapters.map((chapter, chapterIdx) => {
                if (chapterIdx > 0 && !chaptersReady) {
                  return (
                    <section
                      key={chapter.index}
                      className="space-y-4 min-h-[260px]"
                    >
                      <div className="pb-3 border-b border-[#FAF8F5]/10">
                        <p
                          className="font-mono-tech text-[11px] font-semibold tracking-wide"
                          style={{ color: project.accentSecondary }}
                        >
                          Part {chapter.index}
                        </p>
                        <h3 className="font-syne text-xl sm:text-2xl font-bold text-[#FAF8F5] mt-0.5 text-balance">
                          {chapter.title}
                        </h3>
                      </div>
                      <div className="h-44 rounded-2xl bg-[#161924] border border-[#FAF8F5]/[0.07]" />
                    </section>
                  );
                }
                const isNarrative = chapter.layout === 'narrative';
                const isItemShowcase = chapter.layout === 'item-showcase';
                const isFacebookMockups =
                  chapter.layout === 'facebook-mockups';
                const isHoverBleed = chapter.layout === 'hover-bleed';
                const isSocialBleed = chapter.layout === 'social-bleed';
                const gridColsClass = isSocialBleed
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5'
                  : isHoverBleed
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4'
                  : 'grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5';

                return (
                  <section key={chapter.index} className="modal-chapter-contain space-y-4">
                    <div className="pb-3 border-b border-white/10">
                      <p
                        className="font-mono-tech text-[11px] font-semibold tracking-wide"
                        style={{ color: project.accentSecondary }}
                      >
                        Part {chapter.index}
                      </p>
                      <h3 className="font-syne text-xl sm:text-2xl font-bold text-white mt-0.5 text-balance">
                        {chapter.title}
                      </h3>
                    </div>

                    {isNarrative ? (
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
                                className={`relative w-full ${
                                  asset.aspect || 'aspect-[16/10]'
                                } overflow-hidden cursor-pointer text-left focus:outline-none flex-1`}
                              >
                                <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:group-hover:scale-[1.03]">
                                  <DesignAssetImage
                                    src={asset.src}
                                    alt={asset.title}
                                    projectId={project.id}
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

                                {/* Optional Role / Contribution Pill */}
                                {asset.creditBadge && (
                                  <span
                                    className={`absolute top-3 left-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold tracking-wide shadow-lg ${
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

                                <span className="pointer-events-none absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/20 font-mono-tech text-[10px] text-white opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200">
                                  <Maximize2 className="w-3 h-3" />
                                  <span>Zoom</span>
                                </span>

                                {/* Hover-Reveal Info Overlay (Desktop >= 1024px) */}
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

                              {/* Clean below-image caption on mobile/tablet so artwork is never covered */}
                              {(isHoverBleed || isSocialBleed) ? (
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

          {/* Slim Sticky Footer Project Switcher (hidden when filtered to a single project) */}
          {totalProjects > 1 && (
            <div className="safe-bottom flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 border-t border-[#FAF8F5]/10 bg-[#151822] shrink-0">
              <button
                type="button"
                onClick={() => onNavigateProject(-1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.07] hover:bg-white/15 border border-white/12 text-xs font-mono-tech text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev project</span>
              </button>

              <span className="font-mono-tech text-[11px] text-white/45 hidden sm:inline">
                {formatIndex(projectIndex)} / {formatIndex(totalProjects - 1)}
              </span>

              <button
                type="button"
                onClick={() => onNavigateProject(1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono-tech font-bold text-[#08080A] transition-all hover:brightness-110 cursor-pointer"
                style={{ backgroundColor: project.accentSecondary }}
              >
                <span>Next project</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <DesignLightbox
        assets={allImageAssets}
        currentIndex={lightboxIndex}
        project={project}
        onClose={() => setLightboxIndex(null)}
        onNavigate={navigateLightbox}
      />

      <PdfDocumentModal
        docState={activePdfState}
        project={project}
        onClose={() => setActivePdfState(null)}
      />

      <VideoCinemaModal
        videos={allVideoAssets}
        currentIndex={activeVideoIndex}
        contextLabel={project.title}
        onClose={() => setActiveVideoIndex(null)}
        onNavigate={navigateProjectVideo}
      />
    </>
  );
};

// ============================================================================
// 5F. ENERGETIC DESIGN PORTFOLIO VIEW (MODE 2 — CONSISTENT 16:9 FULL-BLEED)
// ============================================================================

const CreativePortfolioView = ({
  onSwitchMode,
  isSwitching,
  onCopy,
  copiedKey,
  isExternalOverlayOpen = false,
}) => {
  const initialDeepLink = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parseDeepLinkState(
            window.location.pathname,
            window.location.search,
            window.location.hash
          )
        : { projectId: null, otherId: null },
    []
  );

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeProjectId, setActiveProjectId] = useState(
    () => initialDeepLink.projectId
  );
  const [isInstantProject, setIsInstantProject] = useState(() =>
    Boolean(initialDeepLink.projectId)
  );
  const [activeVideoIndex, setActiveVideoIndex] = useState(null);
  const [otherLightboxIndex, setOtherLightboxIndex] = useState(() => {
    if (!initialDeepLink.otherId) return null;
    const imgList = OTHER_CREATIVE_PROJECTS.filter((item) => item.type !== 'pdf');
    const idx = imgList.findIndex((item) => item.id === initialDeepLink.otherId);
    return idx >= 0 ? idx : null;
  });
  const [otherPdfState, setOtherPdfState] = useState(() => {
    if (!initialDeepLink.otherId) return null;
    const found = OTHER_CREATIVE_PROJECTS.find(
      (item) => item.id === initialDeepLink.otherId && item.type === 'pdf'
    );
    return found ? { asset: found, initialPage: 1 } : null;
  });
  const [isInstantOther, setIsInstantOther] = useState(() =>
    Boolean(initialDeepLink.otherId)
  );
  const [marqueeInView, setMarqueeInView] = useState(true);
  const marqueeRef = useRef(null);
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

  const hasFullscreenModalOpen =
    activeProjectId !== null ||
    activeVideoIndex !== null ||
    otherLightboxIndex !== null ||
    otherPdfState !== null;
  const hasAnyModalOpen = hasFullscreenModalOpen || isExternalOverlayOpen;

  // Delay hiding background paint layer until after the 210ms modal open transition to avoid frame-0 hitch
  const [hideBgLayer, setHideBgLayer] = useState(false);
  useEffect(() => {
    if (!hasFullscreenModalOpen) {
      setHideBgLayer(false);
      return;
    }
    const timer = setTimeout(() => setHideBgLayer(true), 230);
    return () => clearTimeout(timer);
  }, [hasFullscreenModalOpen]);

  // Pause marquee automatically when scrolled out of view to keep scrolling 120fps
  useEffect(() => {
    const el = marqueeRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setMarqueeInView(entry.isIntersecting),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const landscapeVideos = useMemo(
    () => CREATIVE_VIDEOS.filter((v) => v.orientation !== 'vertical'),
    []
  );
  const verticalVideos = useMemo(
    () => CREATIVE_VIDEOS.filter((v) => v.orientation === 'vertical'),
    []
  );

  const visibleProjects = useMemo(() => {
    if (selectedCategory === 'all') return CREATIVE_PROJECTS;
    return CREATIVE_PROJECTS.filter((p) =>
      p.categories.includes(selectedCategory)
    );
  }, [selectedCategory]);

  const otherImageAssets = useMemo(
    () =>
      OTHER_CREATIVE_PROJECTS.filter((item) => item.type !== 'pdf').map(
        (item) => ({
          ...item,
          chapterTitle: `${item.orgBadge} // ${item.category}`,
        })
      ),
    []
  );

  const activeProjectIndex = visibleProjects.findIndex(
    (p) => p.id === activeProjectId
  );
  const activeProject =
    activeProjectIndex >= 0 ? visibleProjects[activeProjectIndex] : null;

  // Keep modal state synced with browser Back/Forward & iPhone edge-swipe back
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
      setActiveProjectId(dl.projectId);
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
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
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
            : visibleProjects[
                (idx + delta + visibleProjects.length) % visibleProjects.length
              ].id;
        if (nextId) syncBrowserUrl('creative', 'replace', { project: nextId });
        return nextId;
      });
    },
    [visibleProjects]
  );

  const closeOtherLightbox = useCallback(() => {
    setIsInstantOther(false);
    setOtherLightboxIndex(null);
    syncBrowserUrl('creative', 'replace');
  }, []);

  const closeOtherPdf = useCallback(() => {
    setIsInstantOther(false);
    setOtherPdfState(null);
    syncBrowserUrl('creative', 'replace');
  }, []);

  const navigateOtherLightbox = useCallback(
    (delta) => {
      setOtherLightboxIndex((prev) => {
        if (prev === null || otherImageAssets.length <= 1) return prev;
        const nextIdx =
          (prev + delta + otherImageAssets.length) % otherImageAssets.length;
        const nextItem = otherImageAssets[nextIdx];
        if (nextItem?.id) {
          syncBrowserUrl('creative', 'replace', { other: nextItem.id });
        }
        return nextIdx;
      });
    },
    [otherImageAssets]
  );

  useEffect(() => {
    if (!activeProject) return;
    portfolioTracker.startItemTimer('project', {
      targetId: activeProject.id,
      targetLabel: activeProject.title,
      openEvent: 'project_open',
      closeEvent: 'project_close',
    });
    return () => {
      portfolioTracker.endItemTimer('project');
    };
  }, [activeProject?.id]);

  const activeVideoItem =
    activeVideoIndex !== null ? CREATIVE_VIDEOS[activeVideoIndex] || null : null;

  useEffect(() => {
    if (!activeVideoItem) return;
    portfolioTracker.startItemTimer('video', {
      targetId: activeVideoItem.id,
      targetLabel: activeVideoItem.title,
      openEvent: 'video_play',
      closeEvent: 'video_close',
    });
    return () => {
      portfolioTracker.endItemTimer('video');
    };
  }, [activeVideoItem?.id]);

  const activeOtherAsset =
    otherLightboxIndex !== null
      ? otherImageAssets[otherLightboxIndex] || null
      : null;

  useEffect(() => {
    if (!activeOtherAsset) return;
    portfolioTracker.startItemTimer('other_project', {
      targetId: activeOtherAsset.id,
      targetLabel: activeOtherAsset.title,
      openEvent: 'other_project_open',
      closeEvent: 'other_project_close',
    });
    return () => {
      portfolioTracker.endItemTimer('other_project');
    };
  }, [activeOtherAsset?.id]);

  const openVideoById = useCallback((id) => {
    const idx = CREATIVE_VIDEOS.findIndex((v) => v.id === id);
    if (idx >= 0) {
      setActiveVideoIndex(idx);
    }
  }, []);

  const navigateCreativeVideo = useCallback((delta) => {
    setActiveVideoIndex((prev) => {
      if (prev === null || CREATIVE_VIDEOS.length <= 1) return prev;
      return (prev + delta + CREATIVE_VIDEOS.length) % CREATIVE_VIDEOS.length;
    });
  }, []);

  const totalCuratedAssets = useMemo(
    () =>
      CREATIVE_PROJECTS.reduce(
        (sum, p) =>
          sum + p.chapters.reduce((cSum, ch) => cSum + ch.assets.length, 0),
        0
      ) + OTHER_CREATIVE_PROJECTS.length,
    []
  );

  const scrollCreative = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isInstantDeepLinkOverlay =
    (isInstantProject && activeProject !== null) ||
    (isInstantOther && (otherLightboxIndex !== null || otherPdfState !== null));

  // Stagger cover preloading during browser idle (skipped completely during Safari Link Preview)
  useEffect(() => {
    if (isInstantDeepLinkOverlay) return;
    const urls = [
      ...CREATIVE_PROJECTS.map((p) => p.coverSrc),
      ...OTHER_CREATIVE_PROJECTS.filter((i) => i.type !== 'pdf').map((i) => i.src),
    ].filter(Boolean);
    let idx = 0;
    let cancelled = false;
    const step = () => {
      if (cancelled || idx >= urls.length) return;
      preloadImageUrl(urls[idx]);
      idx += 1;
      if (idx < urls.length) {
        scheduleIdleWork(step, 700);
      }
    };
    scheduleIdleWork(step, 400);
    return () => {
      cancelled = true;
    };
  }, [isInstantDeepLinkOverlay]);

  return (
    <div
      id="creative-top"
      className="relative min-h-screen bg-[#0E1017] creative-grid-bg text-[#FAF8F5] selection:bg-[#FFD147] selection:text-[#11131C] overflow-x-clip flex flex-col justify-between"
    >
      {!isInstantDeepLinkOverlay && (
      <div
        className={`animate-mode-in flex-1 flex flex-col justify-between ${
          hideBgLayer
            ? 'app-bg-frozen app-bg-hidden'
            : hasAnyModalOpen
            ? 'app-bg-frozen'
            : ''
        }`}
      >
      {/* Lightweight Cohesive Ambient Studio Glows clipped cleanly so bottom glow NEVER adds extra page space */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-40 right-[-10%] w-[720px] h-[720px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,94,58,0.16) 0%, rgba(255,209,71,0.07) 40%, transparent 70%)',
          }}
        />
        <div
          className="absolute top-[46%] left-[-14%] w-[640px] h-[640px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.1) 0%, rgba(167,139,250,0.05) 42%, transparent 70%)',
          }}
        />
        <div
          className="absolute bottom-[-180px] right-[-10%] w-[660px] h-[660px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,209,71,0.11) 0%, rgba(255,94,58,0.05) 40%, transparent 70%)',
          }}
        />
      </div>

      {/* FLOATING CREATIVE STUDIO NAVBAR (solid translucent surface — zero GPU blur scroll lag) */}
      <header className="sticky top-4 z-40 px-4 flex justify-center pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center justify-between gap-2.5 sm:gap-6 px-3 sm:px-4 py-2 rounded-full bg-[#151824]/96 border border-[#FAF8F5]/14 shadow-[0_12px_32px_rgba(0,0,0,0.45)] max-w-full">
          <button
            type="button"
            onClick={() => scrollCreative('creative-top')}
            className="flex items-center gap-2 pl-1 shrink-0 cursor-pointer"
          >
            <BrandLogo mode="creative" />
            <span className="font-mono-tech text-[11px] font-semibold tracking-wide text-[#FAF8F5] hidden sm:inline">
              {DESIGN_PROFILE.studioTag}
            </span>
          </button>

          <nav className="flex items-center gap-3 sm:gap-5 font-mono-tech text-[11px] sm:text-xs text-[#CBD0E0]">
            <button
              type="button"
              onClick={() => scrollCreative('creative-works')}
              className="hover:text-[#FFD147] transition-colors cursor-pointer"
            >
              Works
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-videos')}
              className="hover:text-[#FFD147] transition-colors cursor-pointer"
            >
              Videos
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-other')}
              className="hover:text-[#FFD147] transition-colors cursor-pointer hidden sm:inline"
            >
              Other
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-craft')}
              className="hover:text-[#FFD147] transition-colors cursor-pointer hidden md:inline"
            >
              Craft
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-contact')}
              className="hover:text-[#FFD147] transition-colors cursor-pointer"
            >
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="relative group/switch">
              <a
                href="/business"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  if (!isSwitching) onSwitchMode(e);
                }}
                title="Switch back to Business Minimal Resume (/business)"
                className={`switch-sheen group relative overflow-hidden inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FFD147] hover:bg-[#FFE074] active:scale-[0.96] text-[#11131C] font-mono-tech text-[11px] sm:text-xs font-bold tracking-wider shadow-[0_6px_20px_rgba(255,209,71,0.3)] transition-colors cursor-pointer ${
                  isSwitching ? 'pointer-events-none opacity-75' : ''
                }`}
              >
                <Zap className="w-3.5 h-3.5 fill-current transition-transform duration-200 group-hover:rotate-12" />
                <span>SWITCH</span>
              </a>

              <SwitchHintBubble
                text="Click here to switch to my resume!"
                mode="creative"
                hidden={isSwitching || hasAnyModalOpen}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full">
        {/* ====================================================================
            1. EDITORIAL CREATIVE HERO (ENERGETIC, FUN, HIGH-CONTRAST)
        ==================================================================== */}
        <section id="creative-hero" className="pt-10 sm:pt-20 pb-10 sm:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#161924] border border-[#FF5E3A]/35 font-mono-tech text-[11px] tracking-wide text-[#FAF8F5]">
              <span className="w-2 h-2 rounded-full bg-[#FF5E3A]" />
              <span>Design &amp; Visual Archive · 2024–2026</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#161924] border border-[#FAF8F5]/10 font-mono-tech text-[11px] text-[#CBD0E0]">
              <Layers className="w-3.5 h-3.5 text-[#FFD147]" />
              <span>
                {CREATIVE_PROJECTS.length} projects · {CREATIVE_VIDEOS.length}{' '}
                videos · {totalCuratedAssets} items
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-8 min-w-0">
              <h1 className="font-syne text-3xl sm:text-5xl lg:text-[54px] xl:text-[62px] font-extrabold tracking-tight leading-[1.1] text-balance">
                <span className="block text-[#FAF8F5]">
                  {DESIGN_PROFILE.philosophyLine1}
                </span>
                <span className="block studio-pop-gradient pb-2 pr-1">
                  {DESIGN_PROFILE.philosophyLine2}
                </span>
              </h1>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollCreative('creative-works')}
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#FF5E3A] to-[#FF8E42] hover:brightness-105 text-[#11131C] font-mono-tech text-xs font-bold tracking-wide shadow-[0_10px_26px_rgba(255,94,58,0.28)] transition-[transform,filter] active:scale-[0.97] cursor-pointer"
                >
                  <span>Explore selected works</span>
                  <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollCreative('creative-videos')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#161924] hover:bg-[#1E2232] border border-[#FAF8F5]/18 text-[#FAF8F5] font-mono-tech text-xs font-semibold tracking-wide transition-colors cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5 text-[#FFD147]" />
                  <span>Watch videos</span>
                </button>
              </div>
            </div>

            <aside className="lg:col-span-4 relative overflow-hidden rounded-[26px] bg-[#161924] border border-[#FAF8F5]/12 p-5 sm:p-6 space-y-4">
              {/* Playful 3-color studio top ribbon */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FFD147] via-[#FF5E3A] to-[#38BDF8]"
              />

              <div className="flex items-center justify-between pt-1">
                <span className="font-mono-tech text-[11px] font-bold tracking-wide text-[#FFD147]">
                  They call me Nam Hoang
                </span>
                <span className="w-7 h-7 rounded-full bg-[#FF5E3A]/15 text-[#FF7A45] flex items-center justify-center">
                  <Flame className="w-3.5 h-3.5" />
                </span>
              </div>

              <p className="text-xs sm:text-[13.5px] text-[#CBD0E0] leading-relaxed">
                {DESIGN_PROFILE.about}
              </p>

              <div className="pt-3 border-t border-[#FAF8F5]/10 flex flex-wrap gap-1.5">
                {DESIGN_PROFILE.attitudes.map((trait, tIdx) => {
                  const pillTones = [
                    'bg-[#FF5E3A]/15 text-[#FFA089] border-[#FF5E3A]/30',
                    'bg-[#FFD147]/15 text-[#FFE27A] border-[#FFD147]/30',
                    'bg-[#38BDF8]/15 text-[#7DD3FC] border-[#38BDF8]/30',
                  ];
                  return (
                    <span
                      key={trait}
                      className={`px-2.5 py-1 rounded-full border font-mono-tech text-[10.5px] font-semibold ${
                        pillTones[tIdx % pillTones.length]
                      }`}
                    >
                      {trait}
                    </span>
                  );
                })}
              </div>
            </aside>
          </div>
        </section>
      </main>

      {/* ENERGETIC SUNNY POP MARQUEE RIBBON (auto-pauses offscreen or when any modal is open) */}
      <div
        ref={marqueeRef}
        className="relative z-10 my-3 bg-[#FFD147] text-[#11131C] py-3 overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.28)]"
      >
        <div
          className={`animate-marquee ${
            hasAnyModalOpen || !marqueeInView ? 'marquee-paused' : ''
          }`}
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8">
              {CREATIVE_DISCIPLINES.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-8 font-syne text-sm sm:text-base font-extrabold tracking-wide whitespace-nowrap text-[#11131C]"
                >
                  <span>{item}</span>
                  <span className="text-[#FF5E3A]">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full">
        {/* ====================================================================
            2. CURATED DESIGN CASE STUDIES (CONSISTENT 2-COL 16:9 FULL-BLEED)
        ==================================================================== */}
        <section
          id="creative-works"
          className="pt-14 sm:pt-20 pb-16 scroll-mt-24 space-y-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 mb-2.5">
                <span className="px-2 py-0.5 rounded-full bg-[#FF5E3A]/18 border border-[#FF5E3A]/35 font-mono-tech text-[10.5px] font-bold text-[#FFA089]">
                  01
                </span>
                <span className="font-mono-tech text-xs tracking-wide text-[#CBD0E0]">
                  Selected case studies
                </span>
              </div>
              <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FAF8F5]">
                Featured Works
              </h2>
            </div>

            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 -mx-1 px-1 pb-1 sm:pb-0">
              {DESIGN_FILTER_CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      if (cat.id !== 'all') {
                        portfolioTracker.trackEvent('category_filter', {
                          targetId: cat.id,
                          targetLabel: cat.label,
                        });
                      }
                    }}
                    className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-full font-mono-tech text-[11px] font-semibold tracking-wide transition-colors active:scale-[0.97] cursor-pointer ${
                      isActive
                        ? 'bg-[#FFD147] text-[#11131C] shadow-[0_6px_18px_rgba(255,209,71,0.28)]'
                        : 'bg-[#161924] hover:bg-[#1E2232] text-[#CBD0E0] border border-[#FAF8F5]/12'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Uniform 2-Column Grid with Identical 16:9 Full-Bleed Preview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {visibleProjects.map((project, idx) => {
              const allProjectAssets = project.chapters.flatMap(
                (ch) => ch.assets
              );
              const pdfCount = allProjectAssets.filter(
                (a) => a.type === 'pdf'
              ).length;
              const videoCount = allProjectAssets.filter(
                (a) => a.type === 'video'
              ).length;
              const imgCount = allProjectAssets.length - pdfCount - videoCount;
              const badgeParts = [];
              if (imgCount > 0) {
                badgeParts.push(
                  `${imgCount} ${imgCount > 1 ? 'visuals' : 'visual'}`
                );
              }
              if (pdfCount > 0) {
                badgeParts.push(`${pdfCount} ${pdfCount > 1 ? 'decks' : 'deck'}`);
              }
              if (videoCount > 0) {
                badgeParts.push(
                  `${videoCount} ${videoCount > 1 ? 'videos' : 'video'}`
                );
              }
              const assetBadgeText =
                badgeParts.length > 1
                  ? badgeParts.join(' · ')
                  : `${allProjectAssets.length} items`;
              const gridSpan =
                visibleProjects.length === 1
                  ? 'md:col-span-12'
                  : 'md:col-span-6';

              const projectHref = `/portfolio?project=${encodeURIComponent(project.id)}`;

              return (
                <a
                  key={project.id}
                  href={projectHref}
                  aria-label={`Open case study: ${project.title}`}
                  onPointerEnter={(e) => {
                    if (e?.pointerType === 'touch') return;
                    scheduleProjectPreload(project);
                  }}
                  onPointerLeave={() => {
                    if (preloadTimerRef.current) {
                      clearTimeout(preloadTimerRef.current);
                      preloadTimerRef.current = null;
                    }
                  }}
                  onClick={(e) => {
                    if (!shouldInterceptLinkClick(e)) return;
                    e.preventDefault();
                    e.currentTarget.blur();
                    openProjectModal(project.id);
                  }}
                  className={`${gridSpan} perf-card card-focus-dark group relative rounded-[26px] bg-[#161924] border border-[#FAF8F5]/[0.09] lg:hover:border-[#FF7A45]/50 overflow-hidden flex flex-col justify-between transition-[transform,border-color] duration-200 lg:hover:-translate-y-1 cursor-pointer no-underline text-inherit focus:outline-none`}
                >
                  {/* Uniform 16:9 Full-Bleed Cover Pedestal */}
                  <div className="design-shine-surface relative aspect-[16/9] w-full overflow-hidden bg-[#10131C]">
                    <div className="w-full h-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:group-hover:scale-[1.03]">
                      <DesignAssetImage
                        src={project.coverSrc}
                        alt={project.coverLabel}
                        projectId={project.id}
                        accent={project.accent}
                        accentSecondary={project.accentSecondary}
                        fit="cover"
                        bg={project.coverBg}
                        imgClassName={project.coverImgClass || ''}
                        eager={idx < 2}
                        priority={idx < 2}
                      />
                    </div>

                    {/* Non-overlapping top badge row (safe on narrow 360px-390px screens) */}
                    <div className="pointer-events-none absolute top-3 left-3 right-3 sm:top-3.5 sm:left-3.5 sm:right-3.5 flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span
                          className="px-2.5 py-1 rounded-full font-mono-tech text-[10.5px] sm:text-[11px] font-bold text-[#11131C]"
                          style={{ backgroundColor: project.accentSecondary }}
                        >
                          {formatIndex(idx)}
                        </span>
                        {project.orgBadge && (
                          <span className="px-2.5 py-1 rounded-full bg-[#11131C]/86 border border-white/15 font-mono-tech text-[10px] font-semibold text-[#FAF8F5]">
                            {project.orgBadge}
                          </span>
                        )}
                        <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-[#11131C]/86 border border-white/15 font-mono-tech text-[10px] text-[#E2E6F3]">
                          {assetBadgeText}
                        </span>
                      </div>

                      <div className="shrink-0 inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-[#11131C]/86 border border-white/20 font-mono-tech text-[10.5px] sm:text-[11px] font-semibold text-[#FAF8F5] transition-colors duration-200 lg:group-hover:bg-[#FFD147] lg:group-hover:text-[#11131C] lg:group-hover:border-[#FFD147]">
                        <span>Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>

                  {/* Card Details (High-Contrast Readable Hierarchy) */}
                  <div className="p-5 sm:p-6 flex flex-col justify-between gap-4 flex-1">
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] text-[#949BB2] mb-2">
                        <span className="truncate min-w-0">{project.role}</span>
                        <span className="shrink-0 text-[#FFD147]/90 font-semibold">
                          {project.year}
                        </span>
                      </div>

                      <h3 className="font-syne text-xl sm:text-2xl font-extrabold tracking-tight text-[#FAF8F5] lg:group-hover:text-[#FFD147] transition-colors text-balance">
                        {project.title}
                      </h3>

                      <p className="text-xs font-medium text-[#A9B0C6] mt-0.5 text-balance">
                        {project.subtitle}
                      </p>

                      <p className="mt-3 text-xs sm:text-sm text-[#CBD0E0] leading-relaxed line-clamp-2 text-pretty">
                        {project.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#FAF8F5]/[0.08] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {project.deliverables.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-full bg-[#FAF8F5]/[0.07] text-[10.5px] font-mono-tech text-[#DDE2F0]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center -space-x-1">
                        {project.palette.slice(0, 4).map((hex) => (
                          <span
                            key={hex}
                            title={hex}
                            className="w-4 h-4 rounded-full border border-[#161924]"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* ====================================================================
            2A. MOTION & VIDEO PRODUCTION (YOUTUBE ZERO-LAG CINEMA SHOWCASE)
        ==================================================================== */}
        <section
          id="creative-videos"
          className="py-10 sm:py-14 scroll-mt-24 space-y-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 mb-2.5">
                <span className="px-2 py-0.5 rounded-full bg-[#38BDF8]/18 border border-[#38BDF8]/35 font-mono-tech text-[10.5px] font-bold text-[#7DD3FC]">
                  02
                </span>
                <span className="font-mono-tech text-xs tracking-wide text-[#CBD0E0]">
                  Event recaps &amp; stage screenings
                </span>
              </div>
              <h2 className="font-syne text-2xl sm:text-4xl font-extrabold tracking-tight text-[#FAF8F5]">
                Video Production
              </h2>
            </div>

            <span className="font-mono-tech text-[11px] text-[#949BB2]">
              {CREATIVE_VIDEOS.length}{' '}
              {CREATIVE_VIDEOS.length > 1 ? 'videos' : 'video'} · Click to watch
            </span>
          </div>

          {/* 16:9 Widescreen Videos & Event Recaps */}
          {landscapeVideos.length > 0 && (
            <div
              className={`grid grid-cols-1 ${
                landscapeVideos.length > 1 ? 'md:grid-cols-2' : ''
              } gap-6`}
            >
              {landscapeVideos.map((video, idx) => (
                <DesignVideoCard
                  key={video.id}
                  video={video}
                  indexLabel={formatIndex(idx)}
                  onPlay={() => openVideoById(video.id)}
                />
              ))}
            </div>
          )}

          {/* 9:16 Vertical Shorts & Reels (Renders automatically when vertical clips are added) */}
          {verticalVideos.length > 0 && (
            <div className="space-y-4 pt-2">
              <p className="font-mono-tech text-[11px] tracking-wide text-[#949BB2]">
                Short-form &amp; vertical reels (9:16)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {verticalVideos.map((video, idx) => (
                  <DesignVideoCard
                    key={video.id}
                    video={video}
                    indexLabel={formatIndex(landscapeVideos.length + idx)}
                    onPlay={() => openVideoById(video.id)}
                    compact
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ====================================================================
            2B. OTHER PROJECTS (UNCROPPED FULL IMAGE + 1 SHORT LINE)
        ==================================================================== */}
        <section
          id="creative-other"
          className="py-10 sm:py-14 scroll-mt-24 space-y-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 mb-2.5">
                <span className="px-2 py-0.5 rounded-full bg-[#34D399]/18 border border-[#34D399]/35 font-mono-tech text-[10.5px] font-bold text-[#6EE7B7]">
                  03
                </span>
                <span className="font-mono-tech text-xs tracking-wide text-[#CBD0E0]">
                  Standalone pieces
                </span>
              </div>
              <h2 className="font-syne text-2xl sm:text-4xl font-extrabold tracking-tight text-[#FAF8F5]">
                Other Projects
              </h2>
            </div>

            <span className="font-mono-tech text-[11px] text-[#949BB2]">
              Click any piece to view
            </span>
          </div>

          <div
            className={`grid grid-cols-1 ${
              OTHER_CREATIVE_PROJECTS.length > 1 ? 'md:grid-cols-2' : ''
            } gap-6`}
          >
            {OTHER_CREATIVE_PROJECTS.map((item) => {
              const otherHref = `/portfolio?other=${encodeURIComponent(item.id)}`;
              const handleOpenOther = () => {
                if (item.type === 'pdf') {
                  portfolioTracker.trackEvent('other_project_open', {
                    targetId: item.id,
                    targetLabel: item.title,
                  });
                  setOtherPdfState({ asset: item, initialPage: 1 });
                } else {
                  const imgIdx = otherImageAssets.findIndex(
                    (a) => a.id === item.id
                  );
                  if (imgIdx >= 0) setOtherLightboxIndex(imgIdx);
                }
                syncBrowserUrl('creative', 'push', { other: item.id });
              };

              return (
                <a
                  key={item.id}
                  href={otherHref}
                  aria-label={`View ${item.title}`}
                  onClick={(e) => {
                    if (!shouldInterceptLinkClick(e)) return;
                    e.preventDefault();
                    e.currentTarget.blur();
                    handleOpenOther();
                  }}
                  className="perf-card card-focus-dark group relative block rounded-[24px] bg-[#161924] border border-[#FAF8F5]/[0.09] lg:hover:border-[#34D399]/45 overflow-hidden transition-[transform,border-color] duration-200 lg:hover:-translate-y-1 cursor-pointer no-underline text-inherit focus:outline-none"
                >
                  {/* Full Uncropped Natural Aspect Image */}
                  <div className="design-shine-surface relative w-full overflow-hidden bg-[#10131C]">
                    <div className="w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:group-hover:scale-[1.02]">
                      <DesignAssetImage
                        src={item.src}
                        alt={item.title}
                        projectId={item.id}
                        accent={item.accent}
                        accentSecondary={item.accentSecondary}
                        fit="natural"
                        bg={item.bg || '#10131C'}
                      />
                    </div>

                    <span className="pointer-events-none absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#11131C]/86 border border-white/20 font-mono-tech text-[10px] font-semibold text-[#FAF8F5] opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200">
                      <Maximize2 className="w-3 h-3" />
                      <span>{item.type === 'pdf' ? 'Open PDF' : 'View'}</span>
                    </span>
                  </div>

                  {/* Single Clean Line Caption */}
                  <div className="px-5 py-3.5 border-t border-[#FAF8F5]/[0.08] bg-[#161924] flex items-center justify-between gap-4">
                    <p className="text-xs sm:text-sm text-[#E2E6F3] lg:group-hover:text-[#FFD147] transition-colors truncate">
                      {item.oneLiner || item.title}
                    </p>
                    <ArrowUpRight className="w-4 h-4 text-[#949BB2] lg:group-hover:text-[#FFD147] shrink-0 transition-colors" />
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* ====================================================================
            3. CREATIVE TOOLKIT & CRAFT STACK
        ==================================================================== */}
        <section id="creative-craft" className="py-12 sm:py-16 scroll-mt-24">
          <div className="rounded-[28px] bg-[#161924] border border-[#FAF8F5]/[0.09] p-6 sm:p-9 space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="w-11 h-11 rounded-2xl bg-[#A78BFA]/15 text-[#C4B5FD] flex items-center justify-center border border-[#A78BFA]/30">
                  <Palette className="w-5 h-5" />
                </span>
                <div>
                  <div className="inline-flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full bg-[#A78BFA]/18 border border-[#A78BFA]/35 font-mono-tech text-[10px] font-bold text-[#C4B5FD]">
                      04
                    </span>
                    <span className="font-mono-tech text-[11px] tracking-wide text-[#CBD0E0]">
                      Daily toolkit
                    </span>
                  </div>
                  <h3 className="font-syne text-xl sm:text-2xl font-bold tracking-tight text-[#FAF8F5]">
                    Tools of the trade
                  </h3>
                </div>
              </div>

              <p className="font-mono-tech text-[11px] text-[#949BB2]">
                Vector, photo polish, video editing, and 3D experiments
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {DESIGN_PROFILE.tools.map((tool) => (
                <div
                  key={tool.code}
                  className="rounded-2xl bg-[#1C202E] hover:bg-[#222738] border border-[#FAF8F5]/[0.08] p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-syne text-lg font-extrabold text-[#11131C] shrink-0"
                      style={{ backgroundColor: tool.accent }}
                    >
                      {tool.code}
                    </span>
                    <StarRating rating={tool.rating} accent={tool.accent} />
                  </div>

                  <div>
                    <h4 className="font-syne text-base font-bold text-[#FAF8F5]">
                      {tool.name}
                    </h4>
                    <p className="mt-1 text-xs text-[#CBD0E0] leading-relaxed">
                      {tool.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ====================================================================
            4. STUDIO CONTACT FOOTER
        ==================================================================== */}
        <footer id="creative-contact" className="pt-4 pb-8 sm:pt-6 sm:pb-12 safe-bottom scroll-mt-24">
          <div
            className="rounded-[30px] border border-[#FAF8F5]/14 p-7 sm:p-12 overflow-hidden relative bg-[#161924]"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 60% 70% at 90% 10%, rgba(255,94,58,0.16) 0%, transparent 62%), radial-gradient(ellipse 50% 60% at 10% 95%, rgba(255,209,71,0.12) 0%, transparent 60%)',
            }}
          >
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div>
                <div className="inline-flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 rounded-full bg-[#FFD147]/20 border border-[#FFD147]/40 font-mono-tech text-[10.5px] font-bold text-[#FFD147]">
                    05
                  </span>
                  <span className="font-mono-tech text-xs tracking-wide text-[#CBD0E0]">
                    Say hello
                  </span>
                </div>
                <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#FAF8F5]">
                  Always up for ideas that are
                  <span className="block studio-pop-gradient pb-1">
                    anything but boring.
                  </span>
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <a
                  href={`mailto:${PROFILE.contact.email}`}
                  onClick={(e) => {
                    if (!shouldInterceptLinkClick(e)) return;
                    e.preventDefault();
                    onCopy(PROFILE.contact.email, 'Email', 'creative-email');
                  }}
                  className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full bg-[#FFD147] hover:bg-[#FFE074] active:scale-[0.98] text-[#11131C] font-mono-tech text-xs font-bold transition-colors cursor-pointer no-underline"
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
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    if (!isSwitching) onSwitchMode(e);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#FAF8F5]/10 hover:bg-[#FAF8F5]/18 border border-[#FAF8F5]/20 text-[#FAF8F5] font-mono-tech text-xs font-bold tracking-wide transition-colors cursor-pointer"
                >
                  <span>Switch to Resume</span>
                  <ArrowRight className="w-4 h-4 text-[#FFD147]" />
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#FAF8F5]/10 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono-tech text-[11px] text-[#949BB2]">
              <span>
                &copy; {new Date().getFullYear()} {PROFILE.name} · Design Archive · Cookieless, anonymous analytics
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="/business"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    if (!isSwitching) onSwitchMode(e);
                  }}
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  /business
                </a>
                <span className="text-[#FAF8F5]/25">·</span>
                <button
                  type="button"
                  onClick={() =>
                    onCopy(
                      `${window.location.origin}/portfolio`,
                      'Portfolio link',
                      'copy-portfolio-url'
                    )
                  }
                  className="inline-flex items-center gap-1 text-[#FFD147] hover:underline cursor-pointer"
                >
                  <Link2 className="w-3 h-3" />
                  <span>/portfolio</span>
                </button>
              </div>
            </div>
          </div>
        </footer>
      </main>
      </div>
      )}

      <CreativeProjectModal
        project={activeProject}
        projectIndex={activeProjectIndex >= 0 ? activeProjectIndex : 0}
        totalProjects={visibleProjects.length}
        instant={isInstantProject}
        onClose={closeProjectModal}
        onNavigateProject={handleNavigateProject}
        onCopyColor={(hex) => onCopy(hex, `Color ${hex}`, hex)}
      />

      <DesignLightbox
        assets={otherImageAssets}
        currentIndex={otherLightboxIndex}
        project={{
          id: 'other-projects',
          title: 'Other Projects',
          accent: '#EE0033',
          accentSecondary: '#FDA4AF',
        }}
        onClose={closeOtherLightbox}
        onNavigate={navigateOtherLightbox}
      />

      <PdfDocumentModal
        docState={otherPdfState}
        project={{
          id: 'other-projects',
          title: 'Other Projects',
          accent: '#EE0033',
          accentSecondary: '#FDA4AF',
        }}
        onClose={closeOtherPdf}
      />

      <VideoCinemaModal
        videos={CREATIVE_VIDEOS}
        currentIndex={activeVideoIndex}
        contextLabel="Video Production"
        onClose={() => setActiveVideoIndex(null)}
        onNavigate={navigateCreativeVideo}
      />
    </div>
  );
};

// ============================================================================
// 6. MAIN APPLICATION (ORIGINAL BUSINESS MINIMAL + MODE 2 DESIGN)
// ============================================================================

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(() =>
    typeof window !== 'undefined'
      ? isAdminPath(window.location.pathname, window.location.hash)
      : false
  );
  const [portfolioMode, setPortfolioMode] = useState(() =>
    typeof window !== 'undefined'
      ? getModeFromPath(
          window.location.pathname,
          window.location.hash,
          window.location.search
        )
      : 'business'
  ); // 'business' (/business) | 'creative' (/portfolio)
  const [switchTransition, setSwitchTransition] = useState(null);
  const transitionTimersRef = useRef([]);

  const initialBizDeepLink = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parseDeepLinkState(
            window.location.pathname,
            window.location.search,
            window.location.hash
          )
        : { expId: null, resumeOpen: false },
    []
  );

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [modalExpId, setModalExpId] = useState(() => initialBizDeepLink.expId);
  const [isInstantBizModal, setIsInstantBizModal] = useState(() =>
    Boolean(initialBizDeepLink.expId || initialBizDeepLink.resumeOpen)
  );
  const [cvOpen, setCvOpen] = useState(() => initialBizDeepLink.resumeOpen);
  const [copiedKey, setCopiedKey] = useState('');
  const [toast, setToast] = useState('');

  // Highlighted Competency Keyword Filter State
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [matchMode, setMatchMode] = useState('any'); // 'any' | 'all'

  // Bind single lightweight passive pointer tracker so cursor tooltips are instant on first hover
  useEffect(() => {
    bindGlobalPointerTracker();
  }, []);

  // Keep <html> and <body> background matched to active mode to eliminate bottom white strip
  useEffect(() => {
    if (isAdminRoute) return;
    const bg = portfolioMode === 'creative' ? '#0E1017' : '#F5F5F7';
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
  }, [portfolioMode, isAdminRoute]);

  // Preload workplace photos on initial mount (skipped during Safari Haptic Touch Preview)
  useEffect(() => {
    if (isAdminRoute || isInstantBizModal) return;
    EXPERIENCES.forEach((exp) => {
      if (exp.workplaceImage) preloadImageUrl(exp.workplaceImage);
    });
  }, [isAdminRoute, isInstantBizModal]);

  // Sync browser tab title & favicon (/public/logo.svg) with active mode
  useEffect(() => {
    if (isAdminRoute) return;
    document.title =
      portfolioMode === 'creative'
        ? 'Nam Hoang - Design'
        : `${PROFILE.name} - Business`;

    if (PROFILE.logoUrl) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.type = 'image/svg+xml';
      link.href = PROFILE.logoUrl;
    }
  }, [portfolioMode, isAdminRoute]);

  // Start privacy-friendly visitor analytics on public routes (never tracks /admin)
  useEffect(() => {
    if (isAdminRoute) {
      portfolioTracker.stop();
      return;
    }
    const pageName = portfolioMode === 'creative' ? 'portfolio' : 'business';
    portfolioTracker.setPage(pageName);
  }, [portfolioMode, isAdminRoute]);

  useEffect(() => {
    return () => {
      portfolioTracker.stop();
    };
  }, []);

  // Normalize root URL (/) while preserving deep-link queries & handle Back/Forward smoothly
  useEffect(() => {
    const cleanPath = window.location.pathname.replace(/\/+$/, '');
    if (
      !isAdminPath(window.location.pathname, window.location.hash) &&
      (cleanPath === '' ||
        (cleanPath !== '/business' && cleanPath !== '/portfolio'))
    ) {
      const dl = parseDeepLinkState(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      const q = {};
      if (dl.expId) q.exp = dl.expId;
      if (dl.resumeOpen) q.resume = '1';
      if (dl.projectId) q.project = dl.projectId;
      if (dl.otherId) q.other = dl.otherId;
      syncBrowserUrl(dl.mode, 'replace', Object.keys(q).length ? q : null);
    }

    const handleRouteChange = () => {
      const nextIsAdmin = isAdminPath(
        window.location.pathname,
        window.location.hash
      );
      setIsAdminRoute(nextIsAdmin);
      if (nextIsAdmin) {
        setModalExpId(null);
        setCvOpen(false);
        setHoveredIndex(null);
        return;
      }
      const dl = parseDeepLinkState(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      setIsInstantBizModal(false);
      setHoveredIndex(null);
      setPortfolioMode((prevMode) => {
        if (prevMode !== dl.mode) {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        return dl.mode;
      });
      if (dl.mode === 'business') {
        setModalExpId(dl.expId);
        setCvOpen(dl.resumeOpen);
      } else {
        setModalExpId(null);
        setCvOpen(false);
      }
    };

    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const toastTimerRef = useRef(null);
  const copiedTimerRef = useRef(null);

  const showToast = useCallback((msg, duration = 2200) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), duration);
  }, []);

  const handleCopy = useCallback(
    (value, label, key) => {
      const markCopied = () => {
        setCopiedKey(key);
        portfolioTracker.trackEvent('contact_copy', {
          targetId: key,
          targetLabel: label,
        });
        showToast(`${label} copied to clipboard`, 2200);
        if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = setTimeout(() => setCopiedKey(''), 1800);
      };

      const fallbackCopy = () => {
        try {
          const ta = document.createElement('textarea');
          ta.value = String(value || '');
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          if (ok) {
            markCopied();
          } else {
            showToast(`Could not copy ${label}`, 2200);
          }
        } catch {
          showToast(`Could not copy ${label}`, 2200);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(value)
          .then(markCopied)
          .catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    },
    [showToast]
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    };
  }, []);

  const toggleSelectTag = (tagId) => {
    setSelectedTagIds((prev) => {
      const isAdding = !prev.includes(tagId);
      if (isAdding) {
        const tag = COMPETENCY_TAGS.find((t) => t.id === tagId);
        portfolioTracker.trackEvent('keyword_filter', {
          targetId: tagId,
          targetLabel: tag?.label || tagId,
        });
      }
      return isAdding ? [...prev, tagId] : prev.filter((id) => id !== tagId);
    });
  };

  // Filter experiences by selected highlighted competency keywords
  const filteredExperiences = useMemo(() => {
    const activeTags = COMPETENCY_TAGS.filter((t) =>
      selectedTagIds.includes(t.id)
    );

    if (activeTags.length === 0) return EXPERIENCES;

    return EXPERIENCES.filter((exp) =>
      matchMode === 'all'
        ? activeTags.every((t) => t.roleIds.includes(exp.id))
        : activeTags.some((t) => t.roleIds.includes(exp.id))
    );
  }, [selectedTagIds, matchMode]);

  const activeModalList =
    filteredExperiences.length > 0 ? filteredExperiences : EXPERIENCES;

  const modalIndex = activeModalList.findIndex((e) => e.id === modalExpId);
  const modalExperience = modalIndex >= 0 ? activeModalList[modalIndex] : null;

  useEffect(() => {
    if (!modalExperience) return;
    portfolioTracker.startItemTimer('experience', {
      targetId: modalExperience.id,
      targetLabel: `${modalExperience.company} — ${modalExperience.role}`,
      openEvent: 'experience_open',
      closeEvent: 'experience_close',
    });
    return () => {
      portfolioTracker.endItemTimer('experience');
    };
  }, [modalExperience?.id]);

  useEffect(() => {
    if (cvOpen) {
      portfolioTracker.trackEvent('resume_preview', {
        targetId: 'resume-modal',
        targetLabel: 'Resume Preview Modal',
      });
    }
  }, [cvOpen]);

  const openExperienceModal = useCallback((expId) => {
    setIsInstantBizModal(false);
    setModalExpId(expId);
    syncBrowserUrl('business', 'push', { exp: expId });
  }, []);

  const closeExperienceModal = useCallback(() => {
    setIsInstantBizModal(false);
    setModalExpId(null);
    syncBrowserUrl('business', 'replace');
  }, []);

  const openResumeModal = useCallback(() => {
    setIsInstantBizModal(false);
    setCvOpen(true);
    syncBrowserUrl('business', 'push', { resume: '1' });
  }, []);

  const closeResumeModal = useCallback(() => {
    setIsInstantBizModal(false);
    setCvOpen(false);
    syncBrowserUrl(portfolioMode, 'replace');
  }, [portfolioMode]);

  const handleModalNavigate = useCallback(
    (delta) => {
      if (activeModalList.length <= 1) return;
      setIsInstantBizModal(false);
      setModalExpId((prevId) => {
        const currentIdx = activeModalList.findIndex((e) => e.id === prevId);
        const nextId =
          currentIdx === -1
            ? activeModalList[0]?.id ?? null
            : activeModalList[
                (currentIdx + delta + activeModalList.length) %
                  activeModalList.length
              ].id;
        if (nextId) syncBrowserUrl('business', 'replace', { exp: nextId });
        return nextId;
      });
    },
    [activeModalList]
  );

  const handleSwitchMode = useCallback(
    (e) => {
      if (switchTransition) return;

      let originX = window.innerWidth / 2;
      let originY = 44;
      if (e && e.currentTarget) {
        const rect = e.currentTarget.getBoundingClientRect();
        originX = rect.left + rect.width / 2;
        originY = rect.top + rect.height / 2;
      }

      const targetMode = portfolioMode === 'business' ? 'creative' : 'business';
      portfolioTracker.trackEvent('mode_switch', {
        targetId:
          targetMode === 'creative'
            ? 'business_to_portfolio'
            : 'portfolio_to_business',
        targetLabel:
          targetMode === 'creative'
            ? '/business → /portfolio'
            : '/portfolio → /business',
      });
      setModalExpId(null);
      setCvOpen(false);
      setHoveredIndex(null);

      transitionTimersRef.current.forEach((id) => clearTimeout(id));
      transitionTimersRef.current = [];

      setSwitchTransition({
        targetMode,
        originX,
        originY,
        phase: 'in',
      });

      const swapTimer = setTimeout(() => {
        setPortfolioMode(targetMode);
        syncBrowserUrl(targetMode, 'push');
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, 500);

      const revealTimer = setTimeout(() => {
        setSwitchTransition((prev) =>
          prev ? { ...prev, phase: 'out' } : null
        );
      }, 590);

      const cleanupTimer = setTimeout(() => {
        setSwitchTransition(null);
      }, 1080);

      transitionTimersRef.current = [swapTimer, revealTimer, cleanupTimer];
    },
    [portfolioMode, switchTransition]
  );

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const hasActiveFilters = selectedTagIds.length > 0;

  if (isAdminRoute) {
    return (
      <>
        <AppleStyleSystem />
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#F5F5F7] text-[#515154] flex items-center justify-center text-xs font-medium">
              Loading admin console...
            </div>
          }
        >
          <AdminDashboard />
        </Suspense>
      </>
    );
  }

  return (
    <>
      <AppleStyleSystem />

      {portfolioMode === 'creative' ? (
        <CreativePortfolioView
          onSwitchMode={handleSwitchMode}
          isSwitching={Boolean(switchTransition)}
          onCopy={handleCopy}
          copiedKey={copiedKey}
          isExternalOverlayOpen={cvOpen}
        />
      ) : (
        <div
          id="top"
          className="relative min-h-screen bg-[#F5F5F7] text-[#1D1D1F] selection:bg-[#4F46E5] selection:text-white overflow-x-clip flex flex-col justify-between"
        >
          {!(isInstantBizModal && (modalExperience || cvOpen)) && (
          <div
            className={`animate-mode-in flex-1 flex flex-col justify-between ${
              modalExperience || cvOpen ? 'app-bg-frozen' : ''
            }`}
          >
          {/* Subtle Pastel Blue / Indigo Ambient Radial Glow Behind Frosted Surfaces */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 top-0 h-[560px] opacity-70"
            style={{
              background:
                'radial-gradient(ellipse 65% 50% at 75% 12%, rgba(99, 102, 241, 0.14) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 75%)',
            }}
          />

          {/* ====================================================================
              1. FLOATING LIQUID GLASS NAVBAR
          ==================================================================== */}
          <header className="sticky top-4 z-40 px-3 sm:px-4 flex justify-center pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center justify-between gap-2 sm:gap-6 px-2.5 sm:px-4 py-2 rounded-full apple-glass max-w-full">
              <button
                type="button"
                onClick={() => scrollToSection('top')}
                className="flex items-center gap-2.5 pl-0.5 sm:pl-1 shrink-0 cursor-pointer"
              >
                <BrandLogo mode="business" />
                <span className="text-xs sm:text-[13px] font-semibold tracking-tight text-[#1D1D1F] hidden sm:inline">
                  {PROFILE.name}
                </span>
              </button>

              <nav className="flex items-center gap-2.5 sm:gap-5 text-[11px] sm:text-[13px] font-medium text-[#6E6E73]">
                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  Experience
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('education')}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  Education
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </nav>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div className="relative group/switch">
                  <a
                    href="/portfolio"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      if (!switchTransition) handleSwitchMode(e);
                    }}
                    title="Switch to Design Portfolio (/portfolio)"
                    className={`switch-sheen group relative overflow-hidden inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#0EA5E9] hover:brightness-110 active:scale-[0.96] text-white text-[11px] sm:text-xs font-semibold tracking-wide shadow-[0_6px_18px_rgba(79,70,229,0.32)] transition-all cursor-pointer ${
                      switchTransition ? 'pointer-events-none opacity-75' : ''
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 fill-current transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
                    <span>SWITCH</span>
                  </a>

                  <SwitchHintBubble
                    text="Click here to switch to my portfolio!"
                    mode="business"
                    hidden={Boolean(switchTransition || modalExperience || cvOpen)}
                  />
                </div>

                <a
                  href="/business?resume=1"
                  onClick={(e) => {
                    if (!shouldInterceptLinkClick(e)) return;
                    e.preventDefault();
                    openResumeModal();
                  }}
                  aria-label="Preview and Download PDF Resume"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.97] text-white text-xs font-medium shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-all duration-150 cursor-pointer no-underline shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Resume</span>
                </a>
              </div>
            </div>
          </header>

          <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full">
            {/* ====================================================================
                2. MINIMAL APPLE HERO SECTION
            ==================================================================== */}
            <section id="biz-hero" className="pt-12 sm:pt-24 pb-10 sm:pb-16">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full apple-glass text-xs font-medium text-[#424245] mb-6">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{PROFILE.title}</span>
              </div>

              <h1 className="text-5xl sm:text-6xl md:text-[72px] font-bold tracking-[-0.035em] leading-[1.03] text-[#1D1D1F] max-w-4xl">
                {PROFILE.name}.
                <span className="block text-xl sm:text-2xl md:text-[26px] text-[#6E6E73] font-medium tracking-[-0.015em] leading-snug mt-3">
                  Integrated marketing, campaigns &amp; brand communications.
                </span>
              </h1>

              <p className="mt-6 text-sm sm:text-base text-[#515154] leading-relaxed max-w-2xl">
                {PROFILE.summary}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.98] text-white text-xs sm:text-sm font-medium shadow-[0_8px_24px_rgba(0,0,0,0.14)] transition-all cursor-pointer"
                >
                  <span>Explore Work Experience</span>
                  <ArrowDown className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full apple-glass hover:bg-white active:scale-[0.98] text-[#1D1D1F] text-xs sm:text-sm font-medium transition-all cursor-pointer"
                >
                  <span>Contact</span>
                </button>
              </div>
            </section>

            {/* ====================================================================
                3. CORE COMPETENCIES + SEARCH BAR + WORK EXPERIENCE
            ==================================================================== */}
            <section id="work" className="py-10 sm:py-14 scroll-mt-24 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-1.5">
                    Selected Track Record
                  </p>
                  <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
                    Work Experience
                  </h2>
                </div>
                <p className="text-xs text-[#6E6E73]">
                  <span className="lg:hidden">Tap to open · Press &amp; hold to preview</span>
                  <span className="hidden lg:inline">
                    Hover a card to preview · Click for full 3-part breakdown
                  </span>
                </p>
              </div>

              {/* HIGHLIGHTED COMPETENCY KEYWORDS */}
              <div className="rounded-[26px] apple-glass-card p-5 sm:p-6 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#424245]">
                      Highlighted Keywords
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-black/[0.05] text-[11px] font-mono-tech text-[#515154]">
                      {filteredExperiences.length} / {EXPERIENCES.length} roles
                    </span>
                  </div>

                  {selectedTagIds.length > 1 && (
                    <div className="inline-flex items-center rounded-full bg-black/[0.05] p-0.5 text-[11px] font-medium">
                      <button
                        type="button"
                        onClick={() => setMatchMode('any')}
                        className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                          matchMode === 'any'
                            ? 'bg-white text-[#1D1D1F] shadow-sm'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        Match Any
                      </button>
                      <button
                        type="button"
                        onClick={() => setMatchMode('all')}
                        className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                          matchMode === 'all'
                            ? 'bg-white text-[#1D1D1F] shadow-sm'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        Match All
                      </button>
                    </div>
                  )}
                </div>

                {/* Highlighted Selectable Competency Keyword Pills */}
                <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 -mx-1 px-1 pb-0.5 sm:pb-0">
                  {COMPETENCY_TAGS.map((tag) => {
                    const isSelected = selectedTagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleSelectTag(tag.id)}
                        className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium transition-all active:scale-[0.98] cursor-pointer ${
                          isSelected
                            ? 'bg-[#4F46E5] text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)]'
                            : 'bg-indigo-50/70 hover:bg-indigo-50 text-[#1D1D1F] border border-indigo-200/70'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-white' : 'bg-[#4F46E5]'
                          }`}
                        />
                        <span>{tag.label}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono-tech ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-white/90 text-[#4F46E5]'
                          }`}
                        >
                          {tag.roleIds.length}
                        </span>
                      </button>
                    );
                  })}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => setSelectedTagIds([])}
                      className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>

              {/* DYNAMIC HOVER-EXPANDING EXPERIENCE CARDS (AUTO RE-NUMBERED 01, 02...) */}
              {filteredExperiences.length > 0 ? (
                <div className="flex flex-col lg:flex-row gap-4 sm:gap-5 items-stretch">
                  {filteredExperiences.map((exp, idx) => {
                    const matchedTags = COMPETENCY_TAGS.filter(
                      (t) =>
                        selectedTagIds.includes(t.id) &&
                        t.roleIds.includes(exp.id)
                    );
                    const isSingleResult = filteredExperiences.length === 1;
                    const isExpanded = hoveredIndex === idx;
                    const isCompressed =
                      hoveredIndex !== null && hoveredIndex !== idx;

                    return (
                      <ExperienceCard
                        key={exp.id}
                        exp={exp}
                        displayNumber={formatIndex(idx)}
                        isExpanded={isExpanded}
                        isCompressed={isCompressed}
                        isSingleResult={isSingleResult}
                        matchedTags={matchedTags}
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        onOpen={() => openExperienceModal(exp.id)}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[28px] apple-glass-card p-10 text-center space-y-3">
                  <p className="text-base font-semibold text-[#1D1D1F]">
                    No matching work experience found
                  </p>
                  <p className="text-xs sm:text-sm text-[#6E6E73]">
                    No role matches all selected keywords simultaneously.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedTagIds([])}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D1D1F] text-white text-xs font-medium cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Show All Roles</span>
                  </button>
                </div>
              )}
            </section>

            {/* ====================================================================
                4. EDUCATION & CREDENTIALS
            ==================================================================== */}
            <section id="education" className="py-12 sm:py-16 scroll-mt-24">
              <div className="mb-7">
                <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-1.5">
                  Academic Foundation
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
                  Education &amp; Credentials
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_224px] gap-4 sm:gap-5">
                {PROFILE.education.map((edu) => (
                  <div
                    key={edu.school}
                    className="rounded-[26px] apple-glass-card p-6 flex flex-col justify-between gap-4 min-w-0"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-medium text-[#6E6E73] text-right">
                        {edu.period}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-[#1D1D1F]">
                        {edu.school}
                      </h3>
                      <p className="text-sm text-[#424245] mt-0.5">
                        {edu.degree}
                      </p>
                      <p className="text-xs text-[#6E6E73] mt-1">{edu.note}</p>
                    </div>

                    <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between">
                      <span className="text-xs font-medium text-[#6E6E73]">
                        {edu.scoreLabel}
                      </span>
                      <span className="font-mono-tech text-sm font-bold text-[#1D1D1F]">
                        {edu.scoreValue}
                      </span>
                    </div>
                  </div>
                ))}

                <div className="md:col-span-2 lg:col-span-1 rounded-[26px] bg-[#161619] text-white p-6 flex flex-row lg:flex-col items-center lg:items-start justify-start lg:justify-between gap-4 shadow-[0_14px_34px_rgba(15,23,42,0.16)] min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-white/10 text-indigo-300 flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-white/60">
                      Language
                    </p>
                    <p className="font-mono-tech text-2xl font-bold mt-0.5 lg:mt-1 whitespace-nowrap">
                      IELTS 8.0
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* ====================================================================
                5. CLEAN CONTACT FOOTER
            ==================================================================== */}
            <footer id="contact" className="pt-6 pb-10 sm:pt-8 sm:pb-16 safe-bottom scroll-mt-24">
              <div className="rounded-[30px] apple-glass-card p-6 sm:p-10">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div>
                    <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-2">
                      Get in Touch
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
                      Open to meaningful marketing &amp; brand opportunities.
                    </h2>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#6E6E73]">
                      <MapPin className="w-4 h-4" />
                      <span>{PROFILE.contact.address}</span>
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                    <a
                      href={`mailto:${PROFILE.contact.email}`}
                      onClick={(e) => {
                        if (!shouldInterceptLinkClick(e)) return;
                        e.preventDefault();
                        handleCopy(PROFILE.contact.email, 'Email', 'email');
                      }}
                      className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.98] text-white text-xs sm:text-sm font-medium transition-all cursor-pointer no-underline"
                    >
                      <Mail className="w-4 h-4 text-white/80" />
                      <span>{PROFILE.contact.email}</span>
                      {copiedKey === 'email' ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-white/60" />
                      )}
                    </a>

                    <a
                      href="tel:+84963276885"
                      onClick={(e) => {
                        if (!shouldInterceptLinkClick(e)) return;
                        e.preventDefault();
                        handleCopy(PROFILE.contact.phone, 'Phone', 'phone');
                      }}
                      className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-white hover:bg-[#FAFAFC] active:scale-[0.98] border border-black/[0.09] text-[#1D1D1F] text-xs sm:text-sm font-medium transition-all cursor-pointer no-underline"
                    >
                      <Phone className="w-4 h-4 text-[#6E6E73]" />
                      <span>{PROFILE.contact.phone}</span>
                      {copiedKey === 'phone' ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#86868B]" />
                      )}
                    </a>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-black/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#86868B]">
                  <span>
                    &copy; {new Date().getFullYear()} {PROFILE.name} · Cookieless, anonymous analytics
                  </span>
                  <div className="flex items-center gap-3 font-mono-tech text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `${window.location.origin}/business`,
                          'Business link',
                          'copy-business-url'
                        )
                      }
                      className="inline-flex items-center gap-1 text-[#4F46E5] hover:underline cursor-pointer"
                    >
                      <Link2 className="w-3 h-3" />
                      <span>/business</span>
                    </button>
                    <span>·</span>
                    <a
                      href="/portfolio"
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
                          return;
                        e.preventDefault();
                        if (!switchTransition) handleSwitchMode(e);
                      }}
                      className="hover:text-[#1D1D1F] transition-colors"
                    >
                      /portfolio
                    </a>
                  </div>
                </div>
              </div>
            </footer>
          </main>
          </div>
          )}
        </div>
      )}

      {/* Case Study Sheet Modal (Outside animated wrapper so fixed stays viewport-centered) */}
      <CaseStudyModal
        experience={modalExperience}
        currentIndex={modalIndex >= 0 ? modalIndex : 0}
        total={activeModalList.length}
        instant={isInstantBizModal}
        onClose={closeExperienceModal}
        onNavigate={handleModalNavigate}
      />

      {/* Printable Resume Modal (Shared across both modes) */}
      <ResumePreviewModal
        isOpen={cvOpen}
        instant={isInstantBizModal}
        onClose={closeResumeModal}
        tags={COMPETENCY_TAGS}
        onNotify={(msg) => showToast(msg, 2400)}
      />

      {/* Copy Toast Feedback (Shared across both modes) */}
      {toast && (
        <div className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[96] max-w-[calc(100vw-2rem)] px-4 py-2.5 rounded-full bg-[#1D1D1F] border border-white/15 text-white text-xs font-medium shadow-lg flex items-center gap-2 animate-toast">
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* Fullscreen Kinetic Radial Portal Transition Overlay */}
      <SwitchPortalOverlay transition={switchTransition} />
    </>
  );
}