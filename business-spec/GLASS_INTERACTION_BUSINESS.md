# LIQUID GLASS & INTERACTIVE MATERIAL SPECIFICATION — BUSINESS MODE
> Reference Benchmark: Apple iOS Liquid Glass ("Moves like liquid", "Glows on interaction", "Polished to the pixel"), Layered Frosted Pockets, Luminous Tile Grids, and Illuminated Frosted Switches.
> Extends: `DESIGN_SYSTEM_BUSINESS.md` and `MOTION_SYSTEM_BUSINESS.md`.
> Authority Tags: `[LOCKED]` = mandatory optical/performance rule; `[AI DISCRETION]` = pick the cleanest 60fps implementation for Vite + React + Framer Motion.

---

## 1. The 4-Layer Optical Fresnel Anatomy `[LOCKED — Why Real Glass Looks Real]`

Generic AI glass (`bg-white/20 backdrop-blur-md border border-white/30`) looks flat and milky. Every Tier 1 & Tier 2 glass element in Business Mode MUST implement this 4-layer optical stack (provided ready-to-use in `starter-tokens/business-tokens.css`):

1. **Layer 1 — Backdrop Optics:** Tuned `backdrop-filter` combining blur, saturation boost (`160%–200%`), and slight contrast/brightness lift (`contrast(1.06) brightness(1.04)`) so colors behind the glass intensify instead of turning muddy gray.
2. **Layer 2 — Diagonal 135° Specular Rim (`mask-composite: exclude`):** Real curved glass catches intense white light at the top-left (~11 o'clock) and a softer secondary bounce at the bottom-right (~5 o'clock), fading nearly transparent along the neutral sides. Never use a flat uniform single-opacity border on signature liquid capsules.
3. **Layer 3 — Inner Fresnel Double-Rim (The "Polished to the Pixel" Trick):** Pair a razor-thin bright inner top-left specular highlight (`inset 0 1.5px 1px rgba(255,255,255,0.92)`) with a whisper-thin dark refractive inner edge (`inset 0 0 0 1px rgba(15,23,42,0.06)`) and a subtle bottom Cobalt caustic bounce (`inset 0 -1.5px 2px rgba(21,94,239,0.16)`). That bright-next-to-dark edge contrast creates unmistakable optical thickness.
4. **Layer 4 — Pointer-Tracking Surface Caustic (Desktop Hover):** A soft radial light reflection bound to CSS variables `--gx` / `--gy` glides smoothly across the glass bevel as the pointer moves over it (updated via `useGlassPointer.ts` with **zero React re-renders**).

---

## 2. The 3-Tier Glass Material Hierarchy `[LOCKED]`

Assign blur and clarity strictly by role—never apply the same glass class everywhere:

### Tier 1 — Clear Liquid Lens (`.glass-liquid-lens`)
- **Assigned To:** Scrolled Floating Island Dock, Compact Quick-Action Orb-to-Pill, Primary Liquid Glass Pills, Nested Circular Action Buttons.
- **Optics:** Low center blur (`blur(8px) saturate(195%) contrast(1.06) brightness(1.04)`), ultra-sheer vertical sheen, high-precision 135° diagonal specular rim + inner Fresnel double bevel.
- **Nested Circular Button Rule:** When a circular icon button sits inside a Clear Liquid Pill (e.g., close/action trigger inside an expanded pill), give it concentric inset spacing (`6px` gap) and its own crisp diagonal specular arc.
- **`[AI DISCRETION]` Chromium Progressive Edge Refraction:** You may mount `<LiquidGlassDefs />` (`starter-tokens/LiquidGlassDefs.tsx`) once at app root and apply `backdrop-filter: url(#liquid-glass-refract)` *exclusively* inside a `@supports` / Chromium feature-gated class for subtle edge lensing (`scale: 8–12`). **MUST degrade seamlessly on Safari/WebKit** to the full 4-layer CSS Fresnel recipe—Safari must still look crisp, glassy, and luminous.

### Tier 2 — Frosted Tactile Glass (`.glass-frosted-tactile`)
- **Assigned To:** Executive Snapshot Widget, Frosted Folder-Pocket Front Lips, Luminous Metric Tiles, Floating Hero Micro-Badges.
- **Optics:** Medium satin blur (`blur(22px) saturate(165%)`), translucent soft white gradient (`rgba(255,255,255,0.78)` -> `rgba(248,250,252,0.62)`), subtle top specular rim, plus an ultra-subtle micro-frost grain overlay (`opacity: 0.03`, inline SVG noise, `pointer-events-none`) for physical tactility.

### Tier 3 — Soft Diffuse Blur (`.glass-diffuse-backdrop`)
- **Assigned To:** Modal backdrops and soft section veil transitions.
- **Optics:** Heavy diffuse blur (`blur(32px) saturate(130%)`), zero sharp borders, calm tinted scrim (`rgba(15, 23, 42, 0.24)`).

---

## 3. The Luminous Backing Rule `[LOCKED]`

Glass only looks like glass when light passes through it. Never isolate a Tier 1 or Tier 2 glass panel over flat blank `#FFFFFF` with nothing behind it:
- **Hero Snapshot Widget:** Place 2 soft overlapping radial orbs (`#1D63FF` Cobalt + `#38BDF8` Ice Cyan, `opacity: 0.20–0.28`, `filter: blur(56px)`) behind the widget (`z-0`).
- **Luminous Frosted Metric Tile Strip (`[AI DISCRETION]`):** Inside the Hero Widget or Key Metrics block, arrange 3–4 compact frosted glass tiles (`gap-1.5`, `rounded-2xl`) over a **single shared soft Cobalt-to-Cyan radial gradient** positioned behind the grid. Each tile naturally refracts a different tonal slice of the shared glow, creating crisp tile-by-tile depth.
- **Illuminated Mode Switch Track:** Tuck a concentrated Electric Cobalt glow directly behind the sliding frosted glass cap so vibrant light bleeds visibly through the frosted lens as it moves.

---

## 4. Five Signature Interactive Glass Mechanics

### Mechanic A — "Moves Like Liquid" Elastic Capsule (`[AI DISCRETION — Choose Cleanest 60fps Path]`)
Apply selectively to **1–2 signature Tier 1 pills** (the **Floating Island Dock** and/or **Primary Liquid Action Pill**—never every card on the page):
- **Target Feel:** As the desktop cursor approaches or sweeps along the capsule perimeter, the glass edge closest to the pointer subtly bulges/stretches toward the cursor like liquid surface tension (`4px–10px` local deformation), then springs cleanly back to a perfect stadium pill on pointer leave (`LIQUID_SURFACE_SPRING`).
- **Inner Stability (`[LOCKED]`):** Inner icons, text, and nested circular buttons stay **100% undistorted and rock-solid** inside a separate flex overlay—only the outer glass shell & specular caustic deform.
- **Recommended Implementation Paths (`[AI DISCRETION]`):**
  - *Option 1 (Highest Fidelity — SVG Elastic Stadium Shell):* Render the pill border/refraction rim as an inline `<svg>` closed cubic-Bezier stadium path behind/around the content. Update the nearest edge control point via `useSpring` using a smooth Gaussian falloff along the capsule length (`max bulge: 8px`).
  - *Option 2 (Ultra-Light 60fps Fallback):* Use `useGlassPointer.ts` (`magneticPull: true`) for spring-damped magnetic translation (`±6px`), subtle directional elastic scale (`1.018 / 0.992`), and a reactive radial caustic edge highlight that swells toward the pointer.
  - Pick Option 1 if it stays locked at 60fps across Chromium & Safari; pick Option 2 if Option 1 shows any clipping or Safari compositor stutter.

### Mechanic B — Bottom-Anchored Reactive Luminescence ("Glows on Interaction") `[AI DISCRETION]`
- Inside Tier 1 liquid capsules (Floating Dock, Expanded Quick-Contact Pill, Active Switch), place an internal luminous gradient wash anchored along the **bottom edge** (`z-0`, clipped inside `overflow-hidden rounded-[inherit]`), leaving the top 55% of the glass crystal clear:
  - Palette: Electric Cobalt (`#1D63FF`) + Ice Cyan (`#38BDF8`) + whisper of Soft Indigo (`#818CF8`) — cohesive with Business Mode.
  - **Idle:** Soft `opacity: 0.24`, slow breathing (`14s`).
  - **Hover / Active / Focus:** Smoothly rises to `opacity: 0.62`, `scale(1.12)`, and subtly tracks pointer `--gx` along the horizontal axis so light flows with user intent.

### Mechanic C — "Tap to Expand" Orb-to-Pill Liquid Morph `[AI DISCRETION — High-Utility Control]`
- Implement a compact **Circular Clear Liquid Glass Orb** (`56px`, concentric double glass ring + centered crisp icon) for a high-utility Business Mode action (e.g., **Floating Quick-Contact / Share Bar** at bottom-right, or collapsed mobile dock trigger).
- **Click / Tap State:**
  - Smoothly expands horizontally from the orb into an elongated **Clear Liquid Glass Pill** (`layout`, `LIQUID_EXPAND_SPRING`) revealing concise quick actions (`Email`, `LinkedIn`, `Copy Link`, + nested circular `Close` glass button).
  - Bottom-anchored Cobalt luminescence ignites smoothly on expansion (`opacity: 0 -> 0.55`).
  - **`[LOCKED]`:** Tag all inner icons and text with `layout="position"` so nothing stretches during expansion.

### Mechanic D — Illuminated Frosted Glass Mode Switch (`Business` ↔ `Design`) `[LOCKED — Hero Signature]`
- **Track:** Deep Obsidian recessed pill (`#111318`, `inset 0 2px 4px rgba(0,0,0,0.45)`, `border: 1px solid rgba(255,255,255,0.10)`).
- **Luminous Core:** A concentrated Electric Cobalt radial glow (`#1D63FF` -> `#38BDF8`) anchored inside the track right beneath the active side (`layoutId="mode-switch-glow"`).
- **Sliding Frosted Lens Thumb:** A Tier 2 frosted glass pill (`layoutId="mode-switch-thumb"`, `TACTILE_SPRING`) gliding over the active label—featuring a bright 135° specular rim and subtle micro-tactile sheen so the Cobalt glow visibly illuminates the frosted cap from behind.
- **Label Legibility:** Ensure crisp high contrast on both active and inactive labels (`#FFFFFF` over dark obsidian / frosted luminous cap).

### Mechanic E — Layered Frosted Folder-Pocket Cards (Selected Work / Case Highlights) `[AI DISCRETION — Structure & Fan Angles]`
Structure each Case Highlight card with exact 3-layer physical depth while respecting the **max 1 `backdrop-filter` per card** GPU budget:
1. **Outer Shell (NO `backdrop-filter`):** `rounded-[24px]`, soft translucent slate/white frame (`rgba(241, 245, 249, 0.72)`), `border: 1px solid var(--border-hairline)`, `overflow: hidden`, `position: relative`.
2. **Middle Layer — Tucked Preview Sheets (`z-10`):** 2–3 rounded mini preview cards (`rounded-t-[14px]`) peeking out above the lower pocket edge—tinted with crisp White, Electric Cobalt (`#2563EB`), and Ice Periwinkle (`#60A5FA`) header bars/mini metrics.
3. **Front Layer — Frosted Glass Pocket Lip (`z-20`, ONLY `backdrop-filter` on this card):**
   - Covers the lower ~55% of the card (`rounded-b-[23px] rounded-t-[18px]`).
   - Uses `.glass-frosted-tactile` (`backdrop-filter: blur(22px) saturate(165%)`) with a razor-sharp `1px` bright white top lip highlight so the vibrant sheets tucked behind it **bleed color softly through the frosted front**.
   - Holds strictly 3 scannable elements: Project Title (`h3`), concise Role/Year metadata, and 1 crisp tabular Metric Pill + subtle arrow badge.
- **Hover Choreography (`POCKET_FAN_SPRING`):**
  - Tucked back sheets smoothly fan & lift upward (`sheet 1: y -8px rotate -3deg`, `sheet 2: y -14px rotate 0deg`, `sheet 3: y -10px rotate +3deg`), revealing more color behind the frosted glass.
  - Front frosted pocket catches the pointer-tracking specular caustic (`useGlassPointer`) and brightens its top lip slightly.
- **Click Choreography:** Morphs cleanly into the existing case detail modal/viewer via shared `layoutId` (or integrates seamlessly with existing interactive viewers without breaking flipbooks/mockups).

---

## 5. Strict Performance, Cross-Browser & Accessibility Guardrails `[LOCKED]`

1. **Zero React Re-renders on Pointer Move:** NEVER store mouse coordinates in React `useState`. Use `starter-tokens/useGlassPointer.ts` (updates CSS custom properties directly on DOM `ref` or Framer `MotionValue`).
2. **Hard `backdrop-filter` Budget:** Maximum **2 simultaneous overlapping `backdrop-filter` layers** anywhere on screen (e.g., 1 floating dock over 1 frosted card). On Folder-Pocket cards, ONLY the front pocket lip uses `backdrop-filter`.
3. **Desktop Pointer Gate:** Enable magnetic liquid edge warping and pointer-tracking caustics ONLY when `window.matchMedia("(hover: hover) and (pointer: fine)").matches` is true. Touch devices get crisp tap feedback (`scale: 0.97`), orb-to-pill morph, and glowing switch with zero wasted listeners.
4. **Safari / WebKit Parity Check:** All Tier 1 & Tier 2 glass components MUST look sharp, translucent, and beveled in Safari/WebKit using standard CSS `backdrop-filter` + 135° masked gradient rims—never depend on Chromium-only SVG `backdrop-filter: url()`.
5. **Ambient Power Pause:** Pause all glowing orbs and subtle ambient loops (`ambient-paused` class) whenever `!isInView` or `isModalOpen === true`.
6. **WCAG Contrast Enforcement:** Every text label inside Liquid or Frosted Glass must pass WCAG AA contrast (`>= 4.5:1` for body, `>= 3:1` for large headings) regardless of the luminous orb position underneath.
