# Eliminate layout churn, blur re-scaling, and offscreen GPU loops in Business Mode scroll motion

Written against: eeea2ac5b11a635083245b72a506a483b410ec68

## Evidence chain

- Surface: `/business` (and `/` normalized to `/business`, `[data-surface="business"]`) across `BusinessHeader`, `#biz-hero`, and `#impact` during vertical scrolling.
- Problem: Scrolling through Business Mode triggers three main-thread/compositor bottlenecks:
  1. `BusinessHeader` (`src/features/business/primitives.jsx` lines 76–87) toggles `isScrolled` at a single unbuffered `scrollY > 110` point while running CSS `transition-[padding] duration-200` and flipping `top-0 px-0 sm:px-4 sm:pt-3` <-> `top-3 px-4` on `<header>` concurrently with Framer Motion's `<motion.div layout>` FLIP measurement, causing layout recalculation on every transition frame and flip-flop chatter near `110px`.
  2. Both `.ambient-cobalt-orb` elements (`src/features/business/BusinessModeView.jsx` lines 290 and 404; `src/index.css` lines 996–1005) run an infinite `16s` `cobaltAmbientDrift` animation with permanent `will-change: transform` even when `#biz-hero` and `#impact` are scrolled completely offscreen, pausing only when `isModalOpen === true`.
  3. `#impact` (`src/features/business/BusinessModeView.jsx` lines 159–166, 393–412) continuously interpolates `scale` (`0.94 -> 1`) via `useSpring(scrollYProgress)` on `.surface-cobalt-fluid` while its child `.surface-banner-anchor` applies `backdrop-filter: blur(16px)` beneath the floating `.surface-dock` (`backdrop-filter: blur(24px)`), forcing per-frame blur re-rasterization during scroll.
- Design evidence: `business-spec/MOTION_SYSTEM_BUSINESS.md` (§1.2 lines 13–14 `[LOCKED]`: strictly animate `transform`, `opacity`, and `clip-path`, never `top`, `left`, `width`, `height`, `margin`, or `padding` on scroll; §3B lines 46–50: Header-to-Island `layout` morph; §6 lines 88–90 `[LOCKED]`: pause ambient loops whenever `!isInView` or `isModalOpen === true`; §7.2 line 98 `[LOCKED]`: apply `will-change-transform` only on actively scroll-transformed wrappers), and `business-spec/DESIGN_SYSTEM_BUSINESS.md` (§8 line 131 `[LOCKED]`: `<= 2` simultaneous `backdrop-filter` surfaces without frame drops).
- Owner: `src/features/business/primitives.jsx`, `src/features/business/BusinessModeView.jsx`, and `src/index.css`.
- Scope and affected surfaces: `BusinessHeader` (`src/features/business/primitives.jsx`), `#biz-hero` and `#impact` (`src/features/business/BusinessModeView.jsx`), and `[data-surface="business"] .ambient-paused` (`src/index.css`).
- Uncertainty: none.

## Design decision

1. Keep `<header>` in `BusinessHeader` on constant, non-transitioning sticky geometry (`sticky top-0 z-40 flex justify-center px-3 sm:px-4 pt-2.5 sm:pt-3 pointer-events-none`) with zero `padding` or `top` CSS transitions, and add scroll hysteresis (`> 128px` to contract into `.surface-dock`, `< 72px` to expand back to full header) via a ref-backed `useMotionValueEvent` listener so Framer Motion's `ISLAND_MORPH_SPRING` `layout` transition runs cleanly without threshold chatter or competing layout reflows.
2. Add a guarded `useSectionInView(ref)` helper (safe when `typeof IntersectionObserver === 'undefined'` in SSR/Vitest JSDOM) in `BusinessModeView.jsx` for `heroRef` and `impactRef`, applying `.ambient-paused` to each section's `.ambient-cobalt-orb` whenever `!inView || isModalOpen`, and set `will-change: auto` on paused orbs in `src/index.css`.
3. Replace continuous scroll-linked `scale` (`useScroll` + `useSpring` `impactScale`) on `#impact`'s `.surface-cobalt-fluid` container with a one-shot guarded `whileInView` GPU `opacity` + `translateY` reveal (`EDITORIAL_EASE`, `viewport={{ once: true, amount: 0.15 }}`), keeping `.surface-banner-anchor` (`backdrop-filter: blur(16px)`) at `scale(1)` so the browser never re-rasterizes its blur buffer on every wheel/trackpad tick, and bind `will-change-transform` on Hero parallax layers strictly when `isDesktopParallax` is `true`.

## Reuse

- `ISLAND_MORPH_SPRING`, `SILK_SCROLL_SPRING`, and `EDITORIAL_EASE` from `src/lib/motion.js` (lines 13–26)
- Guarded `IntersectionObserver` pattern from `AnimatedKpiValue` (`src/features/business/primitives.jsx` lines 199–226) and `#highlights` `canUseViewportReveal` (`src/features/business/BusinessModeView.jsx` lines 764–780)
- `.ambient-paused` and `.ambient-cobalt-orb` rules in `src/index.css` (lines 996–1005)
- Exemplar: `src/features/business/primitives.jsx` (`AnimatedKpiValue`) and `src/features/business/BusinessModeView.jsx` (`#highlights`)

No new shared module is required; `useSectionInView` is a 15-line file-local hook inside `src/features/business/BusinessModeView.jsx` using the repository's existing `IntersectionObserver` guard pattern.

## Changes

1. `src/features/business/primitives.jsx`
   - Change:
     - In `BusinessHeader` (lines 73–97), store `isScrolled` alongside `isScrolledRef = useRef(false)` and update `useMotionValueEvent(scrollY, 'change', (latest) => { ... })` with hysteresis: transition `false -> true` only when `latest > 128`, and `true -> false` only when `latest < 72`.
     - Replace the `<header>` className (lines 85–87) with fixed non-transitioning geometry: `sticky top-0 z-40 flex justify-center px-3 sm:px-4 pt-2.5 sm:pt-3 pointer-events-none`.
     - On the inner `<motion.div layout transition={ISLAND_MORPH_SPRING}>` (lines 89–97), use `rounded-[20px]` in the expanded state (`w-full max-w-[1160px] rounded-[20px] bg-white/88 backdrop-blur-md border border-[rgba(11,13,18,0.07)] shadow-[var(--shadow-tactile-sm)] px-4 sm:px-6 py-2.5`) and `surface-dock px-3 sm:px-4 py-1.5 max-w-full` in the compact state so border width and rounded geometry interpolate cleanly via GPU FLIP without `rounded-none` / `border-b` jumps on mobile.
   - Preserve: `layout="position"` on brand button, nav links, and right control cluster; `layoutId="biz-mode-switch-pill"` on `Business | Creative`; `44px`/accessible targets and `/business?resume=1` `InterceptedLink`.
   - Verify: Scrolling slowly back and forth across `70px–135px` never chatters between header states, and DevTools Performance records zero `padding`/`top` CSS layout transitions on `<header>`.

2. `src/features/business/BusinessModeView.jsx`
   - Change:
     - Add a file-local `useSectionInView(targetRef)` hook guarded by `if (typeof IntersectionObserver === 'undefined') return true;` (`threshold: 0`, `rootMargin: '80px 0px'`) and track `const heroInView = useSectionInView(heroRef)` and `const impactInView = useSectionInView(impactRef)`.
     - Append `${!heroInView || isModalOpen ? 'ambient-paused' : ''}` to `#biz-hero`'s `.ambient-cobalt-orb` (line 290) and `${!impactInView || isModalOpen ? 'ambient-paused' : ''}` to `#impact`'s `.ambient-cobalt-orb` (line 404).
     - Apply `will-change-transform` to `#biz-hero` Layer 1 (line 290) and Layer 3 badge (line 353) conditionally only when `isDesktopParallax` is `true`.
     - Remove `impactRaw`, `impactSmooth`, `impactScale`, `impactOpacity`, and `impactY` (`useScroll`/`useSpring` at lines 159–166) and replace `#impact`'s `<motion.div>` style binding (lines 393–400) with a one-shot guarded `whileInView` entrance (`initial={canUseViewportReveal ? { opacity: 0, y: revealY } : false}`, `whileInView={canUseViewportReveal ? { opacity: 1, y: 0 } : undefined}`, `viewport={canUseViewportReveal ? { once: true, amount: 0.15 } : undefined}`, `transition={canUseViewportReveal ? { duration: 0.55, ease: EDITORIAL_EASE } : undefined}`), removing static `will-change-transform` from `.surface-cobalt-fluid`.
   - Preserve: `AnimatedKpiValue` one-shot count-up in `#impact`, desktop 3-layer Hero micro-parallax (`heroBgY`, `heroBadgeY` capped `<= ±32px` on `>= 1024px`), `MotionConfig reducedMotion="user"` compliance, and JSDOM test compatibility when `IntersectionObserver` is undefined.
   - Verify: Scrolling past `#biz-hero` adds `.ambient-paused` (`animation-play-state: paused`) to the Hero orb; `#impact` reveals smoothly once without continuous scroll-linked scaling over `.surface-banner-anchor`; scrolling through `#impact` beneath `.surface-dock` stays smooth at 60fps.

3. `src/index.css`
   - Change: In the `[data-surface="business"] .ambient-paused` rule block (lines 1001–1005), add `will-change: auto;` alongside `animation-play-state: paused !important;` so offscreen and modal-paused ambient orbs release promoted compositor layers when inactive.
   - Preserve: All `[data-surface="business"]` surface tokens, `overflow-x: clip` on `body`, Creative Mode styles, and `@media (prefers-reduced-motion: reduce)` overrides.
   - Verify: Computed `animationPlayState` on `.ambient-cobalt-orb` is `paused` and `willChange` is `auto` when scrolled offscreen or while `CaseStudyModal` is open.

## Scope

- Inherit: `BusinessHeader`, `#biz-hero`, and `#impact` across `/business` (and `/`).
- Verify: Header-to-Island morph across `1440x900`, `1024x768`, `768x1024`, and `390x844` (`0px` horizontal overflow in both expanded and compact states); `BusinessMode.test.jsx` `.ambient-paused` assertion when `CaseStudyModal` opens.
- Exclude: `SwitchPortalOverlay` mode curtain transitions, Creative Mode (`/portfolio`) stages, and Admin (`/admin`).

## Validation

- Product: Scrolling from top to bottom and back up on `/business` transitions the header into the floating dock and reveals sections smoothly without stutter, threshold flicker, or background GPU drain.
- Interface: Test `/business` at `1440x900`, `1024x768`, `768x1024`, and `390x844`: verify dock contraction at `scrollY > 128` and expansion only below `scrollY < 72`, confirm `0px` horizontal overflow on `390x844` with the `rounded-[20px]` mobile top header, confirm offscreen `.ambient-cobalt-orb` nodes report `getComputedStyle(el).animationPlayState === 'paused'`, and verify `prefers-reduced-motion: reduce`.
- System: Confirm strict compliance with `MOTION_SYSTEM_BUSINESS.md` §1.2 (zero `padding`/`top` transitions on scroll), §6 (`!isInView || isModalOpen` pause), and §7.2 (targeted `will-change`).
- Repository: `npx oxlint src/features/business/ src/lib/motion.js && npm test && npm run build` → `0` warnings/errors, all Vitest tests passing, clean production bundle.

## Stop conditions

- Stop if `sticky top-0` with `pt-2.5 sm:pt-3` on `BusinessHeader` overlaps hero content at `scrollY === 0` or collides with `#work`'s `lg:top-24` sticky rail when scrolled.
- Stop if JSDOM tests in `src/features/business/BusinessMode.test.jsx` fail due to unguarded `IntersectionObserver` calls.

## Design documentation

- After acceptance and validation: Update `business-spec/MOTION_SYSTEM_BUSINESS.md` §3B (`scrollY > 128px` / `< 72px` hysteresis) and §4A (one-shot GPU `opacity`/`translateY` entrance on `#impact` to avoid continuous blur re-scaling).
