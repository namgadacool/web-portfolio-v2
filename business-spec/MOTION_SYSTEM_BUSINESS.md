# MOTION SYSTEM SPECIFICATION — BUSINESS MODE (v2)
> Feel: Apple.com Product Storytelling + iOS Liquid Glass Fluidity + Linear Precision.
> Companion Spec: Pairs with `GLASS_INTERACTION_BUSINESS.md` for interactive liquid glass physics.
> Authority Tags: `[LOCKED]` = strict performance/accessibility rule; `[AI DISCRETION]` = tune curves/offsets for smoothest real-world feel.

---

## 1. Critical Engineering Prerequisites `[LOCKED]`

1. **Preserve `position: sticky`:** Apply `overflow-x: clip` (NEVER `overflow-x: hidden`) on `html`, `body`, and page wrappers.
2. **GPU-Composited Properties Only:** Strictly animate `transform` (`x`, `y`, `scale`, `scaleX`, `rotate`), `opacity`, and `clip-path`. NEVER animate `top`, `left`, `width`, `height`, `margin`, `padding`, or `box-shadow` directly on scroll.
3. **Zero Pointer Re-Renders:** Drive pointer-reactive glass effects exclusively via `useMotionValue` / `useSpring` or direct DOM CSS variable writes (`starter-tokens/useGlassPointer.ts`) — NEVER `useState` inside `onPointerMove`.
4. **Accessibility:** Wrap app root in `<MotionConfig reducedMotion="user">`.
5. **Native Scroll Priority:** Do NOT add heavy JS scroll-hijacking libraries; rely on native macOS/iOS scroll momentum paired with Framer Motion `useSpring` on scroll-linked values.

---

## 2. Centralized Motion Tokens (`starter-tokens/motion.ts`) `[AI DISCRETION — ±15% Tuning]`

Import all transitions from one centralized module (`src/lib/motion.ts`):
- **`TACTILE_SPRING`:** `{ type: "spring", stiffness: 340, damping: 34, mass: 0.9 }` — weighted macOS/iOS snap for switches, buttons, and cards.
- **`ISLAND_MORPH_SPRING`:** `{ type: "spring", stiffness: 280, damping: 30, mass: 0.95 }` — Header-to-Island dock morphing.
- **`LIQUID_SURFACE_SPRING`:** `{ type: "spring", stiffness: 240, damping: 22, mass: 0.65 }` — organic surface-tension rebound for magnetic liquid edges.
- **`LIQUID_EXPAND_SPRING`:** `{ type: "spring", stiffness: 300, damping: 28, mass: 0.85 }` — Orb-to-Pill horizontal liquid expansion.
- **`POCKET_FAN_SPRING`:** `{ type: "spring", stiffness: 320, damping: 26, mass: 0.8 }` — Frosted folder-pocket sheet fan lift on hover.
- **`SILK_SCROLL_SPRING`:** `{ stiffness: 120, damping: 26, restDelta: 0.001 }` — smooths `useScroll` progress.
- **`EDITORIAL_EASE`:** `[0.16, 1, 0.3, 1]` (`0.65s`) — crisp editorial reveals.

---

## 3. Signature Motion 1: Shape Morphing & Liquid Continuity

1. **Illuminated Mode Switch (`Business` ↔ `Design`) `[LOCKED]`:**
   - Frosted sliding lens (`layoutId="mode-switch-thumb"`) and internal Cobalt glow (`layoutId="mode-switch-glow"`) glide smoothly together across labels using `TACTILE_SPRING`.
2. **Scroll-Triggered Header-to-Island Morph `[AI DISCRETION — Threshold ~100–140px]`:**
   - Wide transparent header morphs into centered Tier 1 Clear Liquid Glass Dock (`.glass-liquid-lens`) via `<motion.header layout transition={ISLAND_MORPH_SPRING}>`.
   - **`[LOCKED]`:** Inner brand text & links MUST use `layout="position"` to prevent horizontal stretching.
3. **Compact Orb-to-Pill Liquid Morph `[AI DISCRETION]`:**
   - Circular Clear Liquid Glass Orb expands smoothly into an action pill (`layout`, `LIQUID_EXPAND_SPRING`) with bottom-anchored luminescence igniting and inner icons tagged `layout="position"`.
4. **Card-to-Detail Shared Layout Morphing `[LOCKED — Anti-Distortion & Ambient Pause]`:**
   - Clicked Folder-Pocket or Experience Card expands cleanly via shared `layoutId` (or integrates cleanly with existing custom viewers/modals without breaking them).
   - Apply `layout="position"` to inner text/icons, dim backdrop with Tier 3 diffuse blur, support `Escape` + backdrop close, and automatically pause all background ambient loops while open (`isModalOpen === true`).

---

## 4. Signature Motion 2: Smart Scroll Transitions

1. **Apple-Style Impact Banner Expansion `[AI DISCRETION — Tune Offsets]`:**
   - Bind `useScroll({ target: bannerRef, offset: ["start end", "center center"] })` smoothed via `useSpring(..., SILK_SCROLL_SPRING)`.
   - Transform `scale: [0.93, 1]`, `opacity: [0.84, 1]`, `y: [28, 0]`.
   - Trigger tabular KPI count-up once (`useInView({ once: true, amount: 0.45 })`).
2. **Sticky Split-Screen Smart Sync (Experience Section) `[AI DISCRETION]`:**
   - Left column pinned (`lg:sticky lg:top-28`); right column items trigger active index updates via `IntersectionObserver` / centered `useInView`.
   - Update left-column counter (`01 / 03`) and active keyword via masked vertical slide (`overflow-hidden` + `AnimatePresence`), paired with a Cobalt progress bar animated strictly via `scaleX` (`origin-left`).
3. **Subtle Outgoing Section Depth `[AI DISCRETION — Optional Desktop Polish]`:**
   - Gentle recess (`scale: 1 -> 0.975`, `opacity: 1 -> 0.78`) as major non-sticky sections exit upward. Omit if it creates awkward spacing with adjacent elements.

---

## 5. Signature Motion 3: Restrained 3-Layer Micro-Parallax `[LOCKED — ±40px Cap]`

Desktop (`>= 1024px`) Hero only (optionally one accent section):
- **Layer 1 (Luminous Cobalt Backing Orbs):** `y: [0, 36]` (slowest)
- **Layer 2 (Hero Typography & Main Snapshot Widget):** `y: 0` (completely stable)
- **Layer 3 (Floating Corner Frosted Micro-Badge):** `y: [0, -32]` (subtle floating depth)

---

## 6. Mobile & Performance Guardrails `[LOCKED]`
- Below `768px` / touch devices: Disable scroll parallax, outgoing section scale, magnetic liquid edge warping, and pointer caustic tracking. Keep crisp `layoutId` pill morphing, Orb-to-Pill expansion, tap feedback (`scale: 0.97`), and halved reveal travel (`y: 12`).
- Apply `will-change-transform` ONLY to actively scroll-transformed wrappers.
- Pause all CSS/Framer ambient loops when `!isInView` or `isModalOpen === true`.
