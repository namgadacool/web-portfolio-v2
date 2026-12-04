# ANTIGRAVITY EXECUTION PLAYBOOK — BUSINESS MODE (v2, VITE + REACT)

Follow these 4 prompts sequentially inside the **Antigravity App**. Make sure you are on a clean rollback branch (e.g., `revise-business-ui`) before starting.

---

## Prompt 1 — `/plan` Deep Audit (Read-Only, Attach Key References)

All visual references are already bundled inside `business-spec/references/`. Just paste this directly into Antigravity:

```text
/plan
Read @business-spec/README.md, @business-spec/DESIGN_SYSTEM_BUSINESS.md, @business-spec/GLASS_INTERACTION_BUSINESS.md, @business-spec/MOTION_SYSTEM_BUSINESS.md, and @business-spec/references/REFERENCES_INDEX.md completely, along with @AGENTS.md and @GLOSSARY.md.

Inspect the visual anchor images inside `business-spec/references/` (`01-saas-executive-layout.png` through `05-glass-tiers-clear-frosted-blur.png`, plus `liquid-glass-frames/` and `moodboards/`).

This is a Vite + React + Framer Motion + Vitest project (`src/`). Treat every [LOCKED] rule as non-negotiable, and apply your Senior UI/UX & Frontend judgment across all [AI DISCRETION] zones.

DO NOT edit any files yet. Output a concise Implementation Plan covering:
1. Exact visual & UX gaps between the current Business Mode and our specs (cross-checked against the visual references in `business-spec/references/`).
2. Technical risks (any `overflow-x: hidden` blocking sticky, >2 stacked `backdrop-filter` layers, Safari/WebKit glass fallbacks, non-GPU animations, or unintended impact on Design Mode, `api/`, or admin views).
3. Your recommended choices for all [AI DISCRETION] zones:
   - Which existing stylesheet inside `src/` should hold the scoped `.mode-business` tokens & 4-layer Fresnel glass classes.
   - Best 60fps implementation for the "Moves like liquid" capsule (SVG elastic path vs. magnetic elastic fallback) and best placement for the Compact Orb-to-Pill Quick-Contact control.
   - Optimal Frosted Folder-Pocket grid structure for our actual Case Highlights / Experience content while keeping max 1 `backdrop-filter` per card.
4. Exact file-by-file plan across Phase 1 (Tokens & Core Glass Primitives), Phase 2 (Static Layout Assembly), and Phase 3 (Motion, Liquid Glass Interactivity, QA Gate & Vitest check).

Wait for my approval before modifying any files.
```

---

## Prompt 2 — Phase 1: Optical Glass Tokens & Core Primitives (Static Craft First)

```text
Approved. Proceed with Phase 1 ONLY (Tokens & Core Primitives — static optical craft first, no scroll motion yet):

1. Integrate the scoped `.mode-business` CSS variables, 3-tier optical glass recipes (`.glass-liquid-lens`, `.glass-frosted-tactile`, `.glass-diffuse-backdrop`), 135° Fresnel specular rims, tactile surfaces, and `overflow-x: clip` from `business-spec/starter-tokens/business-tokens.css` into our existing `src/` stylesheet without affecting Design Mode.
2. Add `src/lib/motion.ts` (from `business-spec/starter-tokens/motion.ts`), `src/hooks/useGlassPointer.ts` (from `business-spec/starter-tokens/useGlassPointer.ts`), and optional `LiquidGlassDefs.tsx` if using progressive Chromium refraction (verified safe on Safari/WebKit). Ensure root `<MotionConfig reducedMotion="user">` is active.
3. Build or refactor the core Business Mode primitives with strict concentric radii, luminous backing, and WCAG contrast:
   - `FloatingHeader` + `IlluminatedModeSwitch` (Obsidian track + Cobalt glow core + frosted sliding lens)
   - `LiquidGlassPill` / `PillButton` (Tier 1 Clear Liquid Lens + Obsidian/Cobalt CTA variants)
   - `FrostedPocketCard` (3-layer folder-pocket anatomy: unblurred outer shell, tucked preview sheets, Tier 2 frosted front pocket lip)
   - `MetricTileStrip` & `MetricPill` (strict `tabular-nums`)

Report what was created/refactored when done.
```

---

## Prompt 3 — Phase 2: Full Static Layout Assembly (Business Mode)

```text
Proceed with Phase 2 (Full Static Layout Assembly for Business Mode strictly per `DESIGN_SYSTEM_BUSINESS.md`, `GLASS_INTERACTION_BUSINESS.md`, and our approved plan):

- Assemble all Business Mode sections using our real portfolio data, metrics, logos, links, and routes (preserve all existing content, Design Mode, analytics, and admin functionality).
- Ensure luminous Cobalt + Ice Cyan backing geometry is placed tastefully behind every Hero Snapshot Widget, Metric Tile Strip, and Liquid Glass showcase so optical refraction reads clearly without turning noisy.
- Verify crisp visual hierarchy, concentric radii, and zero horizontal overflow at 1440px, 1024px, 768px, and 390px.

Do not add scroll parallax or complex liquid motion yet. Report completion so I can review the static visuals first.
```

---

## Prompt 4 — Phase 3: Liquid Glass Interactivity, Motion Layering & Mandatory QA Gate

```text
Now proceed with Phase 3 (Motion & Interactive Liquid Glass Layering per `MOTION_SYSTEM_BUSINESS.md` and `GLASS_INTERACTION_BUSINESS.md`). Implement in this exact sequence:

1. Illuminated Mode Switch shared `layoutId` frosted lens + Cobalt glow glide, plus Scroll-triggered Header-to-Island morph (`layout="position"` on inner text).
2. Signature Liquid Glass interactivity (desktop `(hover: hover) and (pointer: fine)` gated, zero React re-renders via `useGlassPointer`):
   - "Moves like liquid" elastic capsule response + pointer-tracking 135° specular caustic + bottom-anchored reactive luminescence on the Floating Dock / signature Liquid Pill.
   - Compact Orb-to-Pill liquid expansion for our Quick-Contact / utility control (`layout="position"` on inner icons).
   - Layered Frosted Folder-Pocket hover choreography (tucked sheets fan smoothly upward via `POCKET_FAN_SPRING` while the frosted front lip catches specular light).
3. Impact Banner scroll-linked expansion (`useScroll` + `useSpring`) + `useInView` tabular KPI count-up.
4. Restrained 3-layer Hero micro-parallax (desktop `>= 1024px` only, strictly `<= ±40px` travel).
5. Sticky Split-Screen active index tracking + masked vertical text slide + `scaleX` progress bar + Card-to-Detail modal morph/integration (with automatic ambient pause while open).

Before reporting completion, run Vitest (`npm test` / `vitest run`) AND verify every QA Gate item below, fixing any failure:
- [ ] `position: sticky` works smoothly (no `overflow-x: hidden` ancestors).
- [ ] Zero React re-renders during pointer movement over glass cards/pills (`useGlassPointer` ref/MotionValue verified).
- [ ] Max 2 simultaneous overlapping `backdrop-filter` layers anywhere on screen (Folder-Pocket cards have ONLY 1 on the front lip).
- [ ] Zero text stretching/squashing during Header morph, Orb-to-Pill expand, or Card-to-Detail morph.
- [ ] Zero horizontal width jitter during KPI count-up (`tabular-nums` applied).
- [ ] Safari / WebKit graceful parity verified (135° Fresnel rims & frosted blur look sharp without relying on Chromium-only SVG `backdrop-filter: url()`).
- [ ] Mobile (`390px`) has parallax & pointer tracking disabled, smooth native scroll, and zero horizontal overflow.
- [ ] Zero visual or functional regressions in Design Mode (`/portfolio`), `api/`, or Vitest suite.
```
