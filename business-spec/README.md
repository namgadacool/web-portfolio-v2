# Business Mode — Design, Liquid Glass & Motion Specification Pack (v2)

Drop `business-spec/` into your Vite React project root (next to `package.json`, `AGENTS.md`, and `GLOSSARY.md`) and point Antigravity to it.

## Pack Contents

| File | Role |
| :--- | :--- |
| `DESIGN_SYSTEM_BUSINESS.md` | Visual architecture, 85/10/5 color ratios, typography, concentric radii, and Business Mode section blueprint. |
| `GLASS_INTERACTION_BUSINESS.md` | **Optical Liquid Glass Bible** — 3-tier glass material hierarchy, 4-layer Fresnel specular rim physics, luminous backing, magnetic liquid capsule deformation, glowing frosted switch, and layered frosted folder-pocket cards. |
| `MOTION_SYSTEM_BUSINESS.md` | Shape morphing (`layoutId`), smart scroll transitions, restrained 3-layer micro-parallax, and 60fps GPU guardrails. |
| `ANTIGRAVITY_PLAYBOOK.md` | Ready-to-run 4-phase execution playbook tailored for Vite + React + Framer Motion + Vitest. |
| `starter-tokens/business-tokens.css` | Drop-in CSS custom properties, 3-tier optical glass classes, diagonal 135° Fresnel specular rims, micro-frost grain, and `overflow-x: clip`. |
| `starter-tokens/motion.ts` | Centralized Framer Motion spring & easing presets (tactile, liquid surface tension, orb-to-pill expand, pocket fan, silk scroll). |
| `starter-tokens/useGlassPointer.ts` | Zero-rerender React hook (`ref` + CSS vars / Framer `MotionValue`) for pointer-tracking specular caustics & magnetic liquid pull (auto-disabled on touch devices). |
| `starter-tokens/LiquidGlassDefs.tsx` | Optional progressive-enhancement SVG refraction filter (`feDisplacementMap`) for Chromium, cleanly bypassed on Safari/WebKit. |
| `references/` | All visual reference anchors, Liquid Glass interaction keyframes, Pinterest moodboards, and `REFERENCES_INDEX.md` telling Antigravity exactly what to take and what to ignore from each image. |

---

## Authority Framework: `[LOCKED]` vs. `[AI DISCRETION]`

- **`[LOCKED]` (Non-Negotiable):** Core bright Executive SaaS + Apple Liquid Glass + Electric Cobalt aesthetic, 4-layer optical Fresnel glass craft (no flat cheap `bg-white/20` borders), max 2 simultaneous `backdrop-filter` layers, zero-rerender pointer tracking, `overflow-x: clip`, GPU-only scroll transforms, `tabular-nums`, `layout="position"` anti-distortion, Safari/WebKit parity, `reducedMotion="user"`, and strict isolation from Design Mode & `api/`.
- **`[AI DISCRETION]` (Optimize for Best Result):** Exact section structure and Bento/Pocket grid sizing for your real content, SVG-path vs. elastic-transform liquid deformation implementation, spring tuning (±15%), scroll offsets, Tailwind vs. CSS class organization, and seamless integration with existing modals/viewers. Whenever deviating inside an `[AI DISCRETION]` zone, briefly state *why* during the `/plan` audit.

---

## Recommended Workflow in Antigravity

1. Replace your `business-spec/` folder at the project root with this v2 folder.
2. Ensure you are on a dedicated rollback Git branch (e.g. `revise-business-ui`).
3. Run **Prompt 1 (`/plan` Audit)** from `ANTIGRAVITY_PLAYBOOK.md` — it points Antigravity directly to `@business-spec/references/` (no need to hunt for or re-attach files).
4. Review and approve the Implementation Plan, then execute **Prompt 2 -> Prompt 3 -> Prompt 4** sequentially.
