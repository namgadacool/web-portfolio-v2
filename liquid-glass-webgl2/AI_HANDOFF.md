# Liquid Glass Studio (WebGL2) — Project Package & AI Handoff Specification

> **Purpose:** Complete project packaging blueprint, optical/physics engineering manual, and reusable AI agent instructions (for Antigravity, Cursor, Claude, or Gemini) to preserve, customize, and integrate this WebGL2 Liquid Glass engine into any React + Vite application without degrading visual realism or 60–120Hz performance.

## 1. Folder Layout & Quick Start
```text
liquid-glass-webgl2/
├── AI_HANDOFF.md
├── package.json
├── vite.config.js
├── index.html
└── src/
    ├── main.jsx
    ├── index.css
    └── LiquidGlassStudio.jsx
```

```bash
npm install
npm run dev
```

## 2. Authority Framework: [LOCKED] vs. [AI DISCRETION]

### [LOCKED] — Non-Negotiable Visual, Interaction & Performance Contracts
1. **WebGL2-Only Optical Engine:** All refraction, 7-band spectral dispersion, capillary ripples, Fresnel highlights, and liquid deformation run in GLSL ES 3.00 (`FRAG_SRC`). Do NOT re-add DOM SVG `<feDisplacementMap>` pipelines.
2. **Unified Intact Liquid Body:** Never split into detached metaball droplets or satellite beads. Keep a single continuous intact glass body.
3. **Smooth, Non-Circular Hover Meniscus & Sheen:** Never render a visible circular bump or circular radial spotlight around the pointer. Use the broad $C^2$ harmonic meniscus swell (`safePow(dAlign, 2.1) * u_bulgeAmp`, capped `<= 5.5px`), subtle volume-conserving lateral tuck (`0.16 * u_bulgeAmp`), `tanh`-capped proximity glide (`proxRadius = 115px`), and linear directional sheen.
4. **Singularity-Free Center-Hover Lighting:** Never normalize hover lighting with raw `dx / centerDist`. Always use `denom = Math.hypot(centerDist, refR)` with smooth exponential damping (`1 - Math.exp(-7.5 * dt)`) so sweeping across the center never spins lighting rapidly.
5. **Realistic Capillary Wave Packet + Torsional Twist + Click Glow:** Keep causal onset ramp (`smoothstep(0.0, 0.085, age)`), center singularity fade, cylindrical spreading decay, analytical radial slopes normalized by wave number `k = 2π / wavelength`, damped torsional twist (`u_twist`), and independent `rippleStrength`, `rippleWaveSpacing`, and `clickGlowIntensity` controls.
6. **7 Figma Glass Controls + 7-Band Spectral Dispersion:** Preserve `refraction`, `depth`, `dispersion`, `frost`, `lightAngle`, `lightIntensity`, `splay`, `overLight`, `reduceTransparency`, and the normalized 7-band spectral weights (`w0`–`w6`).
7. **0% Idle GPU/CPU & Stability Guardrails:** AABB early-out, `u_hasRipples` fast-skip, smart sleep/wake `requestAnimationFrame`, zero React re-renders in hot loops, spring size morphing (`k=240, d=23`), cached `getBoundingClientRect()`, GLSL `safePow()`, declaration of `lastT`/`rippleArr`/`modeMap` before `wake()`, `cssW=0/cssH=0/dpr=0` initial mount sizing, and `webglcontextlost`/`webglcontextrestored` recovery.

### [AI DISCRETION] — Flexible Adaptation Zones
- Backdrop scene painting (`drawSceneToCanvas`), hero photography/typography, brand glow tint (`glowTint`), custom shapes in `SHAPE_SPECS`, and showing/hiding the inspector chrome in production.

## 3. Material Presets & WebGL2 Uniform Contract

| Preset | refraction | depth | dispersion | frost | lightAngle | lightIntensity | splay | saturation | overLight | reduceTransparency |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **crystal** | 0.86 | 26px | 0.72 | 0.00 | 132° | 0.78 | 0.35 | 145% | false | false |
| **ios27** | 0.72 | 20px | 0.22 | 0.14 | 125° | 0.88 | 0.42 | 155% | true | false |
| **frosted** | 0.54 | 16px | 0.15 | 0.56 | 138° | 0.72 | 0.74 | 138% | true | false |
| **a11y** | 0.22 | 10px | 0.00 | 0.75 | 135° | 0.52 | 0.60 | 112% | true | true |

**Modes (`u_mode`):** `0=shader` (convex squircle), `1=standard` (quadratic bevel), `2=polar` (radial-modulated dome), `3=prominent` (thick architectural prism).

## 4. Copy-Paste Prompts for Future AI Agents

### Prompt 1 — /plan Audit (Read-Only)
```text
/plan
Read @AI_HANDOFF.md and @src/LiquidGlassStudio.jsx completely.
Treat every [LOCKED] rule as non-negotiable and exercise Senior UI/UX & Graphics Engineering judgment across [AI DISCRETION] zones.
DO NOT edit code yet—propose where and how to integrate the WebGL2 Liquid Glass component, backdrop scene, default preset, and controls, then wait for approval.
```

### Prompt 2 — Implement Integration
```text
Approved. Implement the plan while preserving all [LOCKED] rules in @AI_HANDOFF.md: WebGL2-only engine, unified intact liquid body (no splitting droplets, no circular pointer halo), singularity-free center lighting, smooth capillary wave packet + twist + glow, smart idle sleep/wake, spring size morphing, and WebGL context recovery.
```

### Prompt 3 — Mandatory QA Gate
```text
Verify every QA Gate item and fix any issues:
- [ ] WebGL2 mounts cleanly on first load with zero console errors or TDZ ReferenceErrors.
- [ ] Hovering near the rim magnetizes smoothly as one intact body (zero detached droplets, zero circular bump/spotlight).
- [ ] Rapid left-right motion across the center keeps lighting calm and stable.
- [ ] Clicking fires a smooth capillary wave packet + torsional twist + glow; rippleStrength, rippleWaveSpacing, and clickGlowIntensity scale cleanly.
- [ ] Switching shapes animates with a smooth damped spring and zero radius glitches.
- [ ] Idle rAF loop sleeps completely (0% GPU/CPU) when springs and waves settle.
- [ ] Window resize and webglcontextrestored restore crisp HiDPI rendering.
```
