# DESIGN SYSTEM SPECIFICATION — BUSINESS MODE (v2)
> Aesthetic Direction: Clean Executive SaaS Architecture + Apple Liquid Glass Craft + Electric Cobalt Fluid Accents.
> Companion Specs: Pair with `GLASS_INTERACTION_BUSINESS.md` (optical materials & glass interactions) and `MOTION_SYSTEM_BUSINESS.md` (scroll choreography & morphing).
> Authority Tags: `[LOCKED]` = non-negotiable anchor; `[AI DISCRETION]` = adapt/optimize for real content and superior UX.

---

## 1. Core Design Philosophy `[LOCKED]`

1. **Architectural Clarity:** Crisp white and cool-gray canvases with sharp executive hierarchy. Recruiters, hiring managers, and partners must scan impact in seconds.
2. **Optical Glass Materiality (Not Flat Plastic):** Glass surfaces are physically believable—layered with luminous backing, diagonal 135° Fresnel specular rims, and a strict 3-tier blur hierarchy (defined in `GLASS_INTERACTION_BUSINESS.md`).
3. **Metric-First Storytelling:** Numbers (Impact, KPIs, Scale) act as hero visual anchors presented inside tactile widgets and banners rather than buried inside walls of text.
4. **Controlled Vibrancy (85 / 10 / 5 Ratio):** Keep ~85% neutral (white, cool smoke gray, deep charcoal), ~10% Electric Cobalt + Ice Cyan luminous accents, and ~5% deep Obsidian contrast (`#111318`) for grounding focal controls.
5. **High-Craft Restraint:** Minimal color noise, generous whitespace, concentric corner geometry everywhere.

---

## 2. Color Tokens & Usage Ratio

### Palette `[LOCKED — Color Family]` / `[AI DISCRETION — ±5% Contrast Calibration]`
All exact custom properties live in `starter-tokens/business-tokens.css` (scoped cleanly under `.mode-business` so Design Mode is untouched).

- **Base Neutrals (~85%):**
  - `--bg-canvas`: `#FFFFFF`, `--bg-canvas-subtle`: `#F7F8FA`
  - `--bg-recessed`: `#EEF0F4` (recessed pill wells & metric strips)
  - `--text-primary`: `#0B0D12` (never harsh `#000000`)
  - `--text-secondary`: `#4B5262`
  - `--text-muted`: `#7C8496`
  - `--border-hairline`: `rgba(11, 13, 18, 0.07)`
- **Primary Accent — Electric Cobalt & Ice Cyan (~10%):**
  - `--cobalt-600`: `#155EEF` (brand highlight, keywords, links, active icons)
  - `--cobalt-500`: `#1D63FF`, `--cobalt-400`: `#3B82F6`, `--cyan-400`: `#38BDF8`, `--cobalt-900`: `#071F75`
  - Used for the Signature Impact Banner, Footer Banner, luminous backing orbs behind frosted glass, and active glow inside the Mode Switch track.
- **High-Contrast Grounding — Obsidian (~5%):**
  - `--obsidian-900`: `#111318` (Primary Pill CTA, recessed Mode Switch track, or at most one spotlight anchor).

---

## 3. Typography & Numeric Hierarchy

### Core Rules `[LOCKED]`
- Clean neo-grotesque sans-serif (`Inter`, `Plus Jakarta Sans`, `Geist`, or `-apple-system, SF Pro Display`). Reuse or cleanly upgrade the project's existing sans font.
- Enforce `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;`.
- **Mandatory Numeric Alignment:** All KPIs, metrics, dates, and counters MUST apply `font-variant-numeric: tabular-nums`.

### Recommended Type Scale `[AI DISCRETION — Tune clamp() for real copy length]`

| Token Role | Desktop Baseline | Mobile Baseline | Weight | Line Height | Tracking | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display (`h1`)** | `clamp(2.75rem, 4.6vw, 3.75rem)` | `2.25rem` | `600` | `1.06` | `-0.035em` | Prioritize user's name/identity; accent 1–2 keywords in Cobalt |
| **Section Title (`h2`)** | `clamp(1.875rem, 3vw, 2.375rem)` | `1.625rem` | `600` | `1.14` | `-0.03em` | Max 2 lines |
| **Card Title (`h3`)** | `1.25rem` | `1.125rem` | `600` | `1.28` | `-0.02em` | `--text-primary` |
| **KPI Hero Number** | `clamp(2.25rem, 3.8vw, 3.125rem)` | `2rem` | `600` | `1.0` | `-0.04em` | `tabular-nums whitespace-nowrap` |
| **KPI Widget Number** | `1.5rem` | `1.25rem` | `600` | `1.1` | `-0.03em` | `tabular-nums` |
| **Body Primary** | `1rem` | `0.9375rem` | `400` | `1.62` | `-0.005em` | `--text-secondary`, `max-width: 60ch` |
| **Eyebrow / Pill Label** | `0.75rem` | `0.75rem` | `500` | `1.2` | `+0.04em` | Optional uppercase |
| **Metadata / Date** | `0.8125rem` | `0.75rem` | `500` | `1.4` | `0em` | `--text-muted`, `tabular-nums` |

---

## 4. Concentric Geometry & Z-Index Scale `[LOCKED]`

### Concentric Border-Radius Formula (`Inner Radius ~= Outer Radius - Padding`)
- **Full-Width Banners:** `28px` outer -> `16px–20px` nested glass anchor cards.
- **Primary Cards & Frosted Pockets:** `24px` outer -> `16px` nested strips/pockets (`14px` icon badges).
- **Interactive Controls (Pills, Mode Switch, Dock, Badges, Nested Circular Actions):** Strictly `9999px` (`rounded-full`).

### Strict Z-Index Layers
- `z-0`: Luminous backing orbs & fluid meshes (`pointer-events-none`)
- `z-10`: Main content, cards, tucked pocket sheets
- `z-20`: Front frosted pocket lips & floating Hero micro-badges
- `z-30`: Sticky split-screen left column
- `z-40`: Floating Liquid Glass Dock, Mode Switch & Quick-Action Orb
- `z-50`: Expanded modal & Tier 3 diffuse backdrop

---

## 5. Business Mode Section Blueprint `[AI DISCRETION — Tailor to Existing Portfolio Data]`

Inspect existing Business Mode content, metrics, and routes first (`Who I Work For`, `What I Did`, `What Is My Impact`, etc.) and map cleanly into this executive narrative flow:

1. **Top Floating Header & Illuminated Frosted Mode Switch:**
   - Unscrolled: Clean top bar (`max-w-[1160px]`) with Brand Name (left), minimal section anchors (center, optional), and the **Illuminated Frosted Glass Mode Switch (`Business` | `Design`)** on the right.
   - Scrolled: Morphs into a centered **Tier 1 Clear Liquid Glass Dock** (`.glass-liquid-lens`).
2. **Asymmetric 2-Column Hero:**
   - **Left (~55–58%):** Status eyebrow pill, bold `h1` prioritizing identity + positioning with Cobalt keyword accent, 1–2 line executive summary, and Pill CTA row.
   - **Right (~42–45%):** **Tier 2 Frosted Executive Snapshot Widget** floating above a soft Cobalt + Ice Cyan luminous wash (`z-0`), featuring identity header, a compact luminous frosted metric tile strip (`tabular-nums`), and quick action pill. Optional 1 desktop floating micro-badge (`z-20`).
3. **Organization & Credibility Strip ("Who I Work For"):**
   - Clean horizontal monochrome/muted logo row (`opacity: 0.65 -> 1` on hover), unboxed, generous breathing room.
4. **Signature Impact Banner ("What Is My Impact"):**
   - Full-width `.surface-cobalt-fluid` container (`28px` radius): dark translucent glass anchor card on the left + 3–4 oversized white tabular KPI columns on the right. Pure typographic authority—no cluttered charts.
5. **Sticky Split-Screen Experience & Capabilities ("What I Did"):**
   - Left (`lg:sticky lg:top-28`): Section title, concise strategic angle, and scroll-synced active index + `scaleX` Cobalt progress bar.
   - Right: Hairline-separated entries, each pairing a `.icon-badge-tactile` icon with role title, organization/dates, outcome-driven copy, and compact Cobalt metric pills.
6. **Selected Work / Case Highlights (Frosted Folder-Pocket Bento Grid):**
   - 2- or 3-column grid of **Layered Frosted Folder-Pocket Cards** (see `GLASS_INTERACTION_BUSINESS.md` Section 3D): tucked preview sheets fan gently upward behind a Tier 2 Frosted Glass front pocket holding Title, Role, and 1 Standout Metric. Clicking opens/morphs cleanly into the detailed view.
7. **Executive Contact / Footer Banner + Optional Quick-Action Liquid Orb:**
   - Bookend with `.surface-cobalt-fluid` closing CTA banner + minimal single-line footer. Optionally pair with a bottom-right **Compact Orb-to-Pill Liquid Glass Quick-Contact control** (`GLASS_INTERACTION_BUSINESS.md` Section 3C).

---

## 6. Strict Anti-Patterns `[LOCKED]`
- **DO NOT** mix dark neon cyberpunk cards, rainbow meshes, or heavy dark fluted glass into Business Mode.
- **DO NOT** build fake flat glass (`bg-white/20 border-white/30` with no Fresnel rim or luminous backing).
- **DO NOT** use `overflow-x: hidden` on `html`, `body`, or sticky ancestors (MUST use `overflow-x: clip`).
- **DO NOT** use raw pure-black Tailwind `shadow-xl` / `shadow-2xl`.
- **DO NOT** stack >2 simultaneous `backdrop-filter: blur()` layers.
- **DO NOT** leak styles into Design Mode (`/portfolio`) or alter `api/` / admin functionality.
