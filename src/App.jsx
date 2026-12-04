import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  Suspense,
  lazy,
} from 'react';
import { Check } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { telemetryAdapter } from './lib/telemetryAdapter';
import { PROFILE, COMPETENCY_TAGS, EXPERIENCES } from './data/coreCatalog';
import { preloadImageUrl } from './lib/mediaPipeline';
import { bindGlobalPointerTracker } from './lib/pointerTracker';
import {
  isAdminPath,
  getModeFromPath,
  parseDeepLinkState,
  getInstantPreviewFlags,
  getDeepLinkQueryParams,
  syncBrowserUrl,
  subscribeHistoryNavigation,
} from './lib/router';

import SwitchPortalOverlay from './features/portal/SwitchPortalOverlay';
import BusinessModeView from './features/business/BusinessModeView';
import { LiquidGlassProvider } from './features/business/webgl/LiquidGlassEngine';

const loadCreativeModeView = () => import('./features/creative/CreativeModeView');
const loadCaseStudyModal = () => import('./features/business/CaseStudyModal');
const loadResumePreviewModal = () => import('./features/business/ResumePreviewModal');

const CreativeModeView = lazy(loadCreativeModeView);
const CaseStudyModal = lazy(loadCaseStudyModal);
const ResumePreviewModal = lazy(loadResumePreviewModal);
const AdminConsole = lazy(() => import('./features/admin/AdminConsole'));

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(() =>
    typeof window !== 'undefined'
      ? isAdminPath(window.location.pathname, window.location.hash)
      : false
  );
  const [portfolioMode, setPortfolioMode] = useState(() =>
    typeof window !== 'undefined'
      ? getModeFromPath(window.location.pathname, window.location.hash, window.location.search)
      : 'business'
  );
  const [switchTransition, setSwitchTransition] = useState(null);
  const transitionTimersRef = useRef([]);
  const transitionSeqRef = useRef(0);

  const cancelPortalTransition = useCallback(() => {
    transitionSeqRef.current += 1;
    transitionTimersRef.current.forEach((id) => clearTimeout(id));
    transitionTimersRef.current = [];
    setSwitchTransition(null);
  }, []);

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

  const [modalExpId, setModalExpId] = useState(() => initialBizDeepLink.expId);
  const [isInstantBizModal, setIsInstantBizModal] = useState(
    () => getInstantPreviewFlags(initialBizDeepLink).instantBizModal
  );
  const [cvOpen, setCvOpen] = useState(() => initialBizDeepLink.resumeOpen);
  const [copiedKey, setCopiedKey] = useState('');
  const [toast, setToast] = useState('');

  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [matchMode, setMatchMode] = useState('any');

  useEffect(() => {
    bindGlobalPointerTracker();
  }, []);

  useEffect(() => {
    if (isAdminRoute) return;
    const bg = portfolioMode === 'creative' ? '#0C0E14' : '#F7F7F5';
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

  useEffect(() => {
    if (isAdminRoute) return;
    document.title =
      portfolioMode === 'creative' ? 'Nam Hoang - Design' : `${PROFILE.name} - Business`;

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

  useEffect(() => {
    if (isAdminRoute) {
      telemetryAdapter.stop();
      return;
    }
    telemetryAdapter.switchMode(portfolioMode);
  }, [portfolioMode, isAdminRoute]);

  useEffect(() => {
    return () => {
      telemetryAdapter.stop();
    };
  }, []);

  // Normalize root URL (/) while preserving deep-link & UTM queries, and handle Back/Forward smoothly
  useEffect(() => {
    const cleanPath = window.location.pathname.replace(/\/+$/, '');
    if (
      !isAdminPath(window.location.pathname, window.location.hash) &&
      (cleanPath === '' || (cleanPath !== '/business' && cleanPath !== '/portfolio'))
    ) {
      const dl = parseDeepLinkState(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      syncBrowserUrl(
        dl.mode,
        'replace',
        getDeepLinkQueryParams(dl, window.location.search)
      );
    }

    const handleRouteChange = () => {
      cancelPortalTransition();
      const nextIsAdmin = isAdminPath(window.location.pathname, window.location.hash);
      setIsAdminRoute(nextIsAdmin);
      if (nextIsAdmin) {
        setModalExpId(null);
        setCvOpen(false);
        return;
      }
      const dl = parseDeepLinkState(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      setIsInstantBizModal(false);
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

    return subscribeHistoryNavigation(handleRouteChange);
  }, [cancelPortalTransition]);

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
        telemetryAdapter.trackAction('contact_copy', { targetId: key, targetLabel: label });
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
          if (ok) markCopied();
          else showToast(`Could not copy ${label}`, 2200);
        } catch {
          showToast(`Could not copy ${label}`, 2200);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(markCopied).catch(fallbackCopy);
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
        telemetryAdapter.trackAction('keyword_filter', {
          targetId: tagId,
          targetLabel: tag?.label || tagId,
        });
      }
      return isAdding ? [...prev, tagId] : prev.filter((id) => id !== tagId);
    });
  };

  const filteredExperiences = useMemo(() => {
    const activeTags = COMPETENCY_TAGS.filter((t) => selectedTagIds.includes(t.id));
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
  const activeExperienceId = modalExperience?.id;

  useEffect(() => {
    if (!modalExperience) return undefined;
    telemetryAdapter.openItem('experience', {
      targetId: modalExperience.id,
      targetLabel: `${modalExperience.company} - ${modalExperience.role}`,
      openEvent: 'experience_open',
      closeEvent: 'experience_close',
    });
    return () => telemetryAdapter.closeItem('experience');
  }, [activeExperienceId, modalExperience]);

  useEffect(() => {
    if (cvOpen) {
      telemetryAdapter.trackAction('resume_preview', {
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
            : activeModalList[(currentIdx + delta + activeModalList.length) % activeModalList.length]
                .id;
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
      const reducedMotion = prefersReducedMotion();

      // Begin loading destination lazy chunk immediately under the SwitchPortalOverlay mask
      const preloadPromise = (
        targetMode === 'creative' ? loadCreativeModeView() : loadResumePreviewModal()
      ).catch(() => {});

      telemetryAdapter.trackAction('mode_switch', {
        targetId:
          targetMode === 'creative' ? 'business_to_portfolio' : 'portfolio_to_business',
        targetLabel:
          targetMode === 'creative' ? '/business → /portfolio' : '/portfolio → /business',
      });
      setModalExpId(null);
      setCvOpen(false);

      transitionSeqRef.current += 1;
      const activeSeq = transitionSeqRef.current;
      transitionTimersRef.current.forEach((id) => clearTimeout(id));
      transitionTimersRef.current = [];

      setSwitchTransition({
        targetMode,
        originX,
        originY,
        phase: 'in',
        reducedMotion,
      });

      const swapDelayMs = reducedMotion ? 160 : 500;
      const minRevealDelayMs = reducedMotion ? 200 : 590;
      const revealDurationMs = reducedMotion ? 120 : 490;

      const scheduleTimer = (fn, delay) => {
        const id = setTimeout(fn, delay);
        transitionTimersRef.current.push(id);
        return id;
      };

      scheduleTimer(() => {
        if (transitionSeqRef.current !== activeSeq) return;
        setPortfolioMode(targetMode);
        syncBrowserUrl(targetMode, 'push');
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, swapDelayMs);

      const minRevealPromise = new Promise((resolve) => {
        scheduleTimer(resolve, minRevealDelayMs);
      });

      Promise.all([minRevealPromise, preloadPromise]).then(() => {
        if (transitionSeqRef.current !== activeSeq) return;
        setSwitchTransition((prev) => (prev ? { ...prev, phase: 'out' } : null));
        scheduleTimer(() => {
          if (transitionSeqRef.current !== activeSeq) return;
          setSwitchTransition(null);
        }, revealDurationMs);
      });
    },
    [portfolioMode, switchTransition]
  );

  useEffect(() => {
    return () => {
      cancelPortalTransition();
    };
  }, [cancelPortalTransition]);

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#0B0D12] text-[#94A3B8] flex items-center justify-center text-xs font-medium">
            Loading admin console...
          </div>
        }
      >
        <AdminConsole />
      </Suspense>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      {portfolioMode === 'creative' ? (
        <Suspense
          fallback={
            <div
              className="min-h-screen bg-[#0C0E14]"
              aria-busy="true"
              aria-label="Loading Creative Mode"
            />
          }
        >
          <CreativeModeView
            onSwitchMode={handleSwitchMode}
            isSwitching={Boolean(switchTransition)}
            onCopy={handleCopy}
            copiedKey={copiedKey}
            isExternalOverlayOpen={cvOpen}
          />
        </Suspense>
      ) : (
        <LiquidGlassProvider>
          {!(isInstantBizModal && (modalExperience || cvOpen)) && (
            <div
              className={`animate-mode-in ${
                modalExperience || cvOpen ? 'ambient-paused pointer-events-none' : ''
              }`}
            >
              <BusinessModeView
                profile={PROFILE}
                competencyTags={COMPETENCY_TAGS}
                filteredExperiences={filteredExperiences}
                selectedTagIds={selectedTagIds}
                matchMode={matchMode}
                onToggleTag={toggleSelectTag}
                onSetMatchMode={setMatchMode}
                onClearTags={() => setSelectedTagIds([])}
                onOpenExperience={openExperienceModal}
                onOpenResume={openResumeModal}
                onSwitchMode={handleSwitchMode}
                onCopy={handleCopy}
                copiedKey={copiedKey}
                scrollToSection={scrollToSection}
                isSwitching={Boolean(switchTransition)}
                isModalOpen={Boolean(modalExperience || cvOpen)}
              />
            </div>
          )}

          {modalExperience && (
            <Suspense
              fallback={
                <div
                  className="fixed inset-0 z-50 bg-black/40"
                  aria-busy="true"
                  aria-label="Loading case study"
                />
              }
            >
              <CaseStudyModal
                experience={modalExperience}
                currentIndex={modalIndex >= 0 ? modalIndex : 0}
                total={activeModalList.length}
                instant={isInstantBizModal}
                onClose={closeExperienceModal}
                onNavigate={handleModalNavigate}
              />
            </Suspense>
          )}
        </LiquidGlassProvider>
      )}

      {cvOpen && (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 z-50 bg-black/40 sm:bg-black/60"
              aria-busy="true"
              aria-label="Loading resume preview"
            />
          }
        >
          <ResumePreviewModal
            isOpen={cvOpen}
            instant={isInstantBizModal}
            onClose={closeResumeModal}
            tags={COMPETENCY_TAGS}
            onNotify={(msg) => showToast(msg, 2400)}
          />
        </Suspense>
      )}

      {toast && (
        <div className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[96] max-w-[calc(100vw-2rem)] px-4 py-2.5 rounded-full bg-[#111318] border border-white/15 text-white text-xs font-medium shadow-[0_12px_32px_-8px_rgba(15,23,42,0.32)] flex items-center gap-2 animate-toast">
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      <SwitchPortalOverlay transition={switchTransition} />
    </MotionConfig>
  );
}
