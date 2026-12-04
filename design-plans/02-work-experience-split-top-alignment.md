# Align left sticky rail and right role cards on a shared top baseline in `#work`

Written against: eeea2ac5b11a635083245b72a506a483b410ec68

## Evidence chain

- Surface: `/business` (and `/` normalized to `/business`, `[data-surface="business"]`) within `<section id="work">` (`Selected Roles`).
- Problem: In `#work`, the left column (`lg:col-span-5 lg:sticky lg:top-28`) places an unboxed section heading (`Work & Team Contributions`, `Selected Roles (3)`, and helper copy) above its rounded counter and capability-filter boxes, pushing the left boxes ~138px lower than the top border of the first right-column role card (`lg:col-span-7`). In addition, clicking a quick-jump role pill (`01`, `02`, `03`) scrolls the target card with `block: 'center'` instead of aligning its top border with the pinned left rail.
- Design evidence: Peer multi-column sections `#highlights` (`src/features/business/BusinessModeView.jsx` lines 745–762) and `#education` (`src/features/business/BusinessModeView.jsx` lines 819–831) place their section eyebrow, `h2`, and subtitle above the card grid so every column starts its cards on a single horizontal top line; `business-spec/DESIGN_SYSTEM_BUSINESS.md` (§4 lines 68–70: `24px` outer card radius with `14px–16px` concentric nested blocks; §6.5 lines 110–112: sticky split-screen experience layout); and `src/features/business/BusinessModeView.jsx` (lines 176–190, 202–208, 488–633).
- Owner: `src/features/business/BusinessModeView.jsx`.
- Scope and affected surfaces: `src/features/business/BusinessModeView.jsx` (`#work` section header, sticky left rail, right-column experience card anchors, `IntersectionObserver` `rootMargin`, and `jumpToRoleCard`).
- Uncertainty: none.

## Design decision

Move the `#work` section header block (`Work & Team Contributions` eyebrow, `Selected Roles ({filteredExperiences.length})` `h2`, and concise description) above the `grid-cols-1 lg:grid-cols-12` split inside `<section id="work">`—matching `#highlights` and `#education`—and house the left sticky controls (`lg:sticky lg:top-24`) inside a single `TactileCard` (`24px` outer radius `.surface-card-solid`, matching the right column's `24px` `.surface-card-solid` role cards) with concentric `rounded-[16px]` inner recessed blocks for the scroll-synced `01 / 03` counter rail and capability filter tags. Pair `lg:top-24` (`96px`, clearing the `~60px` floating dock) with `scroll-mt-24` on each right-column role card and `block: 'start'` in `jumpToRoleCard` so both columns align to `0px` top offset at rest and when jumping between roles.

## Reuse

- Section-header-above-grid composition from `#highlights` (`src/features/business/BusinessModeView.jsx` lines 748–760) and `#education` (`src/features/business/BusinessModeView.jsx` lines 822–829)
- `TactileCard` (`variant="solid"`, `24px` `.surface-card-solid`) from `src/features/business/primitives.jsx` (lines 272–295)
- `.surface-recessed` token recipe (`src/index.css` lines 935–939) with concentric `rounded-[16px]` inner radius (`business-spec/DESIGN_SYSTEM_BUSINESS.md` §4 line 70)
- `MASKED_TEXT_SLIDE` and `TACTILE_SPRING` from `src/lib/motion.js` (lines 6–11, 46–50)
- Exemplar: `src/features/business/BusinessModeView.jsx` (`#highlights`, lines 745–815)

No new primitive is required; `TactileCard` and `.surface-recessed` already implement the exact outer `24px` and nested `16px` surface hierarchy.

## Changes

1. `src/features/business/BusinessModeView.jsx`
   - Change:
     - Add `space-y-6 sm:space-y-8` to `<section id="work" ...>` (line 490) and move the eyebrow (`Work & Team Contributions`), `<h2>Selected Roles ({filteredExperiences.length})</h2>`, and helper sentence out of `lg:col-span-5` to sit directly above `<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">` (matching `#highlights` lines 748–760).
     - Change the left column wrapper (line 494) to `lg:col-span-5 lg:sticky lg:top-24 z-30 self-start` and render a single `<TactileCard className="p-5 sm:p-6 space-y-4">` so its top border sits at `y = 0` of the 12-column grid—identical to the first right-column `.surface-card-solid` role card (`p-5 sm:p-6`).
     - Inside that `TactileCard`, place the desktop scroll-synced role counter + `scaleX` progress bar + quick-jump pills (`01`, `02`, `03`) in a concentric `rounded-[16px] bg-[#F7F8FA] border border-[rgba(11,13,18,0.07)] p-3.5 space-y-3` block (when `filteredExperiences.length > 0 && activeRole`) and place `Filter by capability` + `ANY`/`ALL`/`Clear` + competency tag pills in a concentric `surface-recessed rounded-[16px] p-3.5 space-y-3` block.
     - Add `scroll-mt-24` to each right-column `InterceptedLink` role wrapper (line 627), update `jumpToRoleCard` (line 206) to `node.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' })`, and update the role-tracking `IntersectionObserver` `rootMargin` (line 185) to `'-96px 0px -55% 0px'` so the active counter updates cleanly as each card's top border crosses the `top-24` (`96px`) sticky alignment line.
   - Preserve: `<section id="work">` ownership of `Selected Roles ({filteredExperiences.length})`, `ANY`/`ALL`/`Clear` filter buttons, `aria-pressed` tag toggles, all 3 `<InterceptedLink href="/business?exp=...">` cards, zero `overflow-x: hidden` ancestors so `lg:sticky` stays pinned across the entire `#work` scroll span, and clean single-column stacking below `1024px`.
   - Verify: At `1440x900` and `1024x768`, `getBoundingClientRect().top` of the left `TactileCard` and the first right experience card match (`0px` delta) before sticky pinning begins; while scrolling through `#work`, the left card pins cleanly at `top: 96px` beneath the floating dock without overlap; clicking quick-jump pill `02` or `03` scrolls that right card's top border to `96px` alongside the pinned left card.

## Scope

- Inherit: `<section id="work">` on `/business` (and `/`).
- Verify: Floating `BusinessHeader` dock (`z-40`, `top: 12px`, `~48px` height) maintains at least `32px` vertical breathing room above `lg:top-24` (`96px`); mobile/tablet (`< 1024px`) stacks the filter card cleanly above the role cards with `0px` horizontal overflow.
- Exclude: `#biz-hero`, `#impact`, `#highlights`, `#education`, `#contact`, Creative Mode (`/portfolio`), and Admin (`/admin`).

## Validation

- Product: Recruiters scanning `#work` see aligned left-control and right-experience cards immediately on entry, can filter roles by `ANY`/`ALL` capability tags, and can jump directly to any role with top-aligned precision.
- Interface: Inspect `/business#work` at `1440x900` and `1024x768` (confirm `0px` top-edge delta at rest, clean `96px` sticky pin during scroll, accurate `01 / 03` -> `03 / 03` transitions, and empty-filter state `Selected Roles (0)`), plus `768x1024` and `390x844` stacked layout.
- System: Confirm `TactileCard` (`24px` outer radius) and concentric `16px` inner blocks follow `DESIGN_SYSTEM_BUSINESS.md` §4 without introducing custom card classes.
- Repository: `npx oxlint src/features/business/ && npm test && npm run build` → `0` warnings/errors, all `BusinessMode.test.jsx` `within(work)` assertions passing, clean build.

## Stop conditions

- Stop if `lg:top-24` (`96px`) ever collides with `BusinessHeader` in its scrolled `.surface-dock` state at `1024px`–`1440px` widths.
- Stop if moving the `#work` heading outside `lg:col-span-5` moves any heading or filter button outside `<section id="work">` (which would break `within(work)` queries in `src/features/business/BusinessMode.test.jsx`).

## Design documentation

- After acceptance and validation: Update `business-spec/DESIGN_SYSTEM_BUSINESS.md` §6.5 to note that the `#work` section header spans above the 12-column split so the `lg:sticky lg:top-24` left control `TactileCard` and the first right experience card share an aligned `y = 0` top baseline.
