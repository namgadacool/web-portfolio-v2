# Center CaseStudyModal and smooth its open/close transition

Written against: eeea2ac5b11a635083245b72a506a483b410ec68

## Evidence chain

- Surface: `/business` (and `/` normalized to `/business`, `[data-surface="business"]`) when opening or closing any experience case study (`?exp=<id>`).
- Problem: Clicking an experience card opens `CaseStudyModal` flush against the right edge of the viewport (`sm:items-stretch sm:justify-end`, `sm:h-[100dvh]`, `sm:rounded-l-[24px] sm:rounded-tr-none`) rather than centered, and closing the modal snaps and distorts abruptly because `App.jsx` unmounts `CaseStudyModal` in a single frame with no exit phase while shared `layoutId="exp-card-${exp.id}"` stretches non-`layout="position"` scroll/image containers and `useModalBodyLock` toggles `document.body.style.overflow` without scrollbar-width compensation.
- Design evidence: `business-spec/DESIGN_SYSTEM_BUSINESS.md` (§4 lines 68–72: concentric `24px` outer card/modal radius and multi-layered slate shadows), `business-spec/MOTION_SYSTEM_BUSINESS.md` (§1.2 lines 13–14 and §3C lines 51–55: GPU-composited `transform`/`opacity` transitions, zero aspect-ratio distortion, `.ambient-paused` while modal is open, clean body scroll lock, and `Escape`/backdrop close), `src/features/business/CaseStudyModal.jsx` (lines 97–185), `src/features/business/BusinessModeView.jsx` (lines 629–724), `src/App.jsx` (lines 487–506), and `src/lib/useModalBodyLock.js` (lines 6–16).
- Owner: `src/features/business/CaseStudyModal.jsx` (dialog geometry and enter/exit motion lifecycle), `src/features/business/BusinessModeView.jsx` (experience card wrapper), and `src/lib/useModalBodyLock.js` (body scroll lock).
- Scope and affected surfaces: `src/features/business/CaseStudyModal.jsx`, `src/features/business/BusinessModeView.jsx`, `src/lib/useModalBodyLock.js`, and `src/features/business/BusinessMode.test.jsx` (affecting role cards in `#work`, flagship program cards in `#highlights`, and `/business?exp=<id>` deep links; `useModalBodyLock` scrollbar compensation also benefits `ResumePreviewModal` and Creative Mode modals without changing their visuals).
- Uncertainty: none.

## Design decision

Convert `CaseStudyModal` on `sm+` (`>= 640px`) from a full-height right-edge drawer into a centered `24px`-radius modal (`items-end sm:items-center justify-center p-0 sm:p-6`, `h-[94dvh] sm:h-[88dvh] sm:max-h-[860px] sm:max-w-[960px] rounded-t-[24px] sm:rounded-[24px]`), retain the `94dvh` bottom sheet on mobile (`< 640px`), remove the full-document `layoutId="exp-card-${exp.id}"` projection between `BusinessModeView` and `CaseStudyModal`, drive both modal entrance and user-initiated close (`Escape`, backdrop click, Close button) with a controlled GPU `opacity` + `scale` + `translateY` transition (`EDITORIAL_EASE` and `MODAL_BACKDROP_TRANSITION`), and compensate `document.body.style.paddingRight` inside `useModalBodyLock` so scrollbar removal/restoration never shifts layout width during open or close.

Handling the close animation inside `CaseStudyModal` via a short controlled `isClosing` state (`180ms`) avoids `<AnimatePresence>` conflicts with `<Suspense>` in `src/App.jsx` and preserves immediate synchronous unmount on browser `popstate` (`src/features/business/BusinessMode.test.jsx` lines 88–92) and `instant` Safari Haptic Touch previews (`/business?exp=<id>`).

## Reuse

- `EDITORIAL_EASE` and `MODAL_BACKDROP_TRANSITION` from `src/lib/motion.js` (lines 26, 41–44)
- Concentric `24px` outer radius (`rounded-[24px]`), `rgba(11, 13, 18, 0.08)` hairline border, and slate shadow token conventions from `src/index.css` (`[data-surface="business"]`, lines 18–45)
- `useModalBodyLock` from `src/lib/useModalBodyLock.js`
- Exemplar: `src/features/business/CaseStudyModal.jsx` and `src/lib/motion.js`

No new shared primitive is required; existing `motion/react` components and `src/lib/motion.js` timing tokens express the centered dialog entrance and exit directly.

## Changes

1. `src/lib/useModalBodyLock.js`
   - Change: Measure `const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth` before setting `document.body.style.overflow = 'hidden'`. When `scrollbarWidth > 0`, set `document.body.style.paddingRight = `${scrollbarWidth}px`` and restore the prior inline `overflow` and `paddingRight` values in the effect cleanup.
   - Preserve: `keydown` listener registration/cleanup and zero permanent scrollbar gutter on dark Creative Mode (`/portfolio`) or Admin (`/admin`) canvases.
   - Verify: Opening and closing `CaseStudyModal` on viewports with classic scrollbars causes `0px` horizontal shift of underlying page content.

2. `src/features/business/BusinessModeView.jsx`
   - Change: On the experience card inside `#work` (lines 629–724), replace `<motion.div layoutId={prefersReduced ? undefined : `exp-card-${exp.id}`} transition={TACTILE_SPRING} ...>` with a plain `<div>` preserving `.surface-card-solid .surface-tactile-interactive` classes, and replace the inner `<motion.div layout="position">` wrappers (lines 635, 658, 678, 696) with plain `<div>` elements so cards never undergo FLIP bounding-box distortion when the modal opens or closes.
   - Preserve: `InterceptedLink` (`href={`/business?exp=${exp.id}`}`), `onPointerEnter={preloadCaseStudy}`, hover elevation (`lg:hover:-translate-y-0.5`), keyboard `focus-visible` ring, and all card typography/metrics.
   - Verify: Clicking any card in `#work` or `#highlights` opens `CaseStudyModal` with zero aspect-ratio warp on card thumbnails or badges, and closing it leaves card layout untouched.

3. `src/features/business/CaseStudyModal.jsx`
   - Change:
     - Update the outer dialog container (line 98) to `fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6`.
     - Update the modal panel (lines 111–115) to `relative z-10 w-full sm:max-w-[920px] lg:max-w-[960px] h-[94dvh] sm:h-[88dvh] sm:max-h-[860px] flex flex-col rounded-t-[24px] sm:rounded-[24px] bg-white border border-[rgba(11,13,18,0.08)] shadow-[0_24px_64px_-12px_rgba(15,23,42,0.22)] overflow-hidden will-change-[transform,opacity]`.
     - Remove `layoutId` (line 112) and inner `layout="position"` attributes (lines 125, 160).
     - Add `const prefersReduced = useReducedMotion()`, `const [isClosing, setIsClosing] = useState(false)`, and a cleanup-safe `closeTimerRef`. Implement `requestClose`: if `instant || prefersReduced`, call `onClose()` immediately; otherwise set `isClosing(true)` and invoke `onClose()` after `180ms`. Wire `requestClose` to the backdrop `onClick`, Close button `onClick`, and `Escape` key handler.
     - Animate the backdrop with `initial={instant || prefersReduced ? false : { opacity: 0 }}`, `animate={{ opacity: isClosing ? 0 : 1 }}`, `transition={instant || prefersReduced ? { duration: 0 } : MODAL_BACKDROP_TRANSITION}`.
     - Animate the modal panel with `initial={instant || prefersReduced ? false : { opacity: 0, scale: 0.96, y: 14 }}`, `animate={isClosing ? { opacity: 0, scale: 0.975, y: 10 } : { opacity: 1, scale: 1, y: 0 }}`, and `transition={instant || prefersReduced ? { duration: 0 } : isClosing ? { duration: 0.18, ease: EDITORIAL_EASE } : { duration: 0.26, ease: EDITORIAL_EASE }}` (imported from `src/lib/motion.js`).
   - Preserve: `.h-[94dvh]` mobile bottom-sheet class, `instant` Haptic Touch mode (`/business?exp=<id>`), `44x44px` Close button target, `ArrowLeft`/`ArrowRight` role navigation (`Previous Role` / `Next Role`), scroll progress bar (`scaleX`), and all 3 case-study sections (`01`, `02`, `03`).
   - Verify: On `1440x900`, `1024x768`, and `768x1024`, `CaseStudyModal` opens centered both horizontally and vertically with `24px` corners on all 4 sides, and clicking Close, clicking the backdrop, or pressing `Escape` smoothly fades and scales the modal down over `180ms` before unmounting.

4. `src/features/business/BusinessMode.test.jsx`
   - Change: Add an assertion in the `CaseStudyModal` interaction test verifying centered `sm:items-center` / `sm:rounded-[24px]` presentation and clean close via the `Close case study` button alongside the existing `popstate` close check.
   - Preserve: All existing assertions for `?exp=` / `?resume=1` instant mode, modifier-key link safety, and `.h-[94dvh]` mobile sheet height.
   - Verify: `npm test` passes all test suites with zero failures.

## Scope

- Inherit: Experience cards in `#work`, Key Program Highlights cards in `#highlights`, and `/business?exp=<id>` deep-link routes; `ResumePreviewModal` and Creative Mode modals inherit scrollbar-shift prevention from `useModalBodyLock`.
- Verify: `ResumePreviewModal` (`/business?resume=1`) and `CreativeProjectModal` (`/portfolio?project=<id>`) still lock/unlock body scroll cleanly.
- Exclude: `ResumePreviewModal` layout geometry (not requested), Creative Mode (`/portfolio`) modal designs, and Admin (`/admin`).

## Validation

- Product: Clicking any work experience card or highlight card opens the 3-part case study centered in the viewport, navigates between roles cleanly, and dismisses smoothly via Close button, backdrop click, `Escape`, or browser Back.
- Interface: Verify `/business` at `1440x900`, `1024x768`, `768x1024` (centered modal with `24px` all-corner radius and smooth `260ms` enter / `180ms` exit) and `390x844` (`94dvh` bottom sheet), plus direct load of `/business?exp=viettel-group` (`instant` mode with zero entrance animation) and `prefers-reduced-motion: reduce`.
- System: Confirm `EDITORIAL_EASE` and `MODAL_BACKDROP_TRANSITION` from `src/lib/motion.js` are reused without introducing ad-hoc cubic-bezier strings or extra `backdrop-filter` layers (`<= 2` active blurs).
- Repository: `npx oxlint src/features/business/ src/lib/useModalBodyLock.js src/lib/motion.js && npm test && npm run build` → `0` warnings/errors, all Vitest suites passing, clean production bundle.

## Stop conditions

- Stop if changing `useModalBodyLock` introduces horizontal shift on fixed headers (`BusinessHeader`) when a vertical scrollbar is visible; if observed, apply matching `paddingRight` or `scrollbar-gutter` coordination before proceeding.
- Stop if `instant` deep-link previews (`/business?exp=<id>`) animate on initial mount or trigger `.animate-modal-in`.

## Design documentation

- After acceptance and validation: Update `business-spec/MOTION_SYSTEM_BUSINESS.md` §3C to record that `CaseStudyModal` uses a centered `24px` dialog with GPU `opacity`/`scale`/`translateY` enter and `180ms` controlled exit (`EDITORIAL_EASE`) instead of full-document `layoutId` card stretching.
