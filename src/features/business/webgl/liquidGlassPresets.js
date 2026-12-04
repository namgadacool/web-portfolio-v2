// ============================================================================
// WEBGL2 LIQUID GLASS — EXACT DEFAULT `crystal` PRESET FROM liquid-glass-webgl2
// Matches LiquidGlassStudio.jsx lines 17-30 & 1177-1194 (`crystal` defaults)
// with zero opaque paint so Snell refraction & 7-band dispersion shine clearly.
// ============================================================================

export const MATERIAL_PRESETS = {
  crystal: {
    label: 'Crystal Lens',
    mode: 'shader',
    refraction: 0.86,
    depth: 26,
    dispersion: 0.72,
    frost: 0.0,
    lightAngle: 132,
    lightIntensity: 0.78,
    splay: 0.35,
    saturation: 145,
    overLight: false,
    reduceTransparency: false,
  },
  ios27: {
    label: 'iOS 27 Clear',
    mode: 'shader',
    refraction: 0.72,
    depth: 20,
    dispersion: 0.22,
    frost: 0.14,
    lightAngle: 125,
    lightIntensity: 0.88,
    splay: 0.42,
    saturation: 155,
    overLight: true,
    reduceTransparency: false,
  },
  frosted: {
    label: 'Tinted Frost',
    mode: 'standard',
    refraction: 0.54,
    depth: 16,
    dispersion: 0.15,
    frost: 0.56,
    lightAngle: 138,
    lightIntensity: 0.72,
    splay: 0.74,
    saturation: 138,
    overLight: true,
    reduceTransparency: false,
  },
  a11y: {
    label: 'Opaque (A11y)',
    mode: 'standard',
    refraction: 0.22,
    depth: 10,
    dispersion: 0.0,
    frost: 0.75,
    lightAngle: 135,
    lightIntensity: 0.52,
    splay: 0.6,
    saturation: 112,
    overLight: true,
    reduceTransparency: true,
  },
};

/** Exact default studio kinematics (`LiquidGlassStudio.jsx:1177-1194`) */
const STUDIO_CRYSTAL_DEFAULT = {
  ...MATERIAL_PRESETS.crystal,
  elasticity: 0.45,
  magnetism: 0.65,
  rippleStrength: 1.0,
  rippleWaveSpacing: 52,
  clickGlowIntensity: 1.0,
  twistScale: 1.0,
  centerVeil: 0.0,
  surfaceTint: [0, 0, 0, 0],
};

export const SURFACE_PROFILES = {
  /** Pure default Crystal Liquid Glass for all buttons & pills */
  crystalPill: {
    ...STUDIO_CRYSTAL_DEFAULT,
  },
  /** Primary accent Crystal Pill: same pure crystal glass + subtle 10% Cobalt internal prism tint */
  crystalPrimary: {
    ...STUDIO_CRYSTAL_DEFAULT,
    surfaceTint: [0.082, 0.369, 0.937, 0.12],
  },
  /** Top & Bottom Pill Bars: same crystal optics, but calm & stable (no ripple, no twist, locked labels) */
  crystalBar: {
    ...STUDIO_CRYSTAL_DEFAULT,
    elasticity: 0.08,
    magnetism: 0.1,
    rippleStrength: 0,
    clickGlowIntensity: 0,
    twistScale: 0,
    centerVeil: 0.3,
    lockContent: true,
  },
  /** Inner sub-pills inside Top & Bottom Bars */
  crystalChip: {
    ...STUDIO_CRYSTAL_DEFAULT,
    depth: 18,
    elasticity: 0.42,
    magnetism: 0.6,
    twistScale: 0.75,
    centerVeil: 0.38,
  },
  /** Active inner sub-pill inside Top & Bottom Bars (subtle Cobalt crystal glow) */
  crystalChipActive: {
    ...STUDIO_CRYSTAL_DEFAULT,
    depth: 18,
    elasticity: 0.42,
    magnetism: 0.6,
    twistScale: 0.75,
    centerVeil: 0.34,
    surfaceTint: [0.082, 0.369, 0.937, 0.2],
  },
  /** Text Boxes & Cards: full 24px `crystal` squircle prism rim + clean center readability plateau */
  cardCrystal: {
    ...STUDIO_CRYSTAL_DEFAULT,
    depth: 24,
    frost: 0.06,
    elasticity: 0.16,
    magnetism: 0.36,
    twistScale: 0.0,
    centerVeil: 0.72,
  },
  /** Compact Hero Metric Tiles */
  tileCrystal: {
    ...STUDIO_CRYSTAL_DEFAULT,
    depth: 20,
    frost: 0.04,
    elasticity: 0.28,
    magnetism: 0.48,
    twistScale: 0.0,
    centerVeil: 0.52,
  },
  /** Dark Obsidian Prism for Spotlight IELTS 8.0 Card */
  cardObsidian: {
    ...STUDIO_CRYSTAL_DEFAULT,
    depth: 24,
    frost: 0.08,
    lightIntensity: 0.88,
    elasticity: 0.16,
    magnetism: 0.36,
    twistScale: 0.0,
    centerVeil: 0.0,
    surfaceTint: [0.067, 0.075, 0.094, 0.84],
  },
  /** Dark Refractive Prism inside Cobalt #impact Banner */
  bannerAnchor: {
    ...STUDIO_CRYSTAL_DEFAULT,
    depth: 22,
    frost: 0.08,
    lightIntensity: 0.86,
    elasticity: 0.14,
    magnetism: 0.32,
    twistScale: 0.0,
    centerVeil: 0.0,
    surfaceTint: [0.028, 0.059, 0.169, 0.42],
  },
};

// Backwards-compatible aliases
SURFACE_PROFILES.pillClear = SURFACE_PROFILES.crystalPill;
SURFACE_PROFILES.pillObsidian = SURFACE_PROFILES.crystalPrimary;
SURFACE_PROFILES.pillCobalt = SURFACE_PROFILES.crystalPrimary;
SURFACE_PROFILES.pillOnDark = SURFACE_CRYSTAL_ON_DARK();
SURFACE_PROFILES.pillWhiteOnDark = SURFACE_CRYSTAL_ON_DARK(true);
SURFACE_PROFILES.homeBar = SURFACE_PROFILES.crystalBar;
SURFACE_PROFILES.cardFrost = SURFACE_PROFILES.cardCrystal;
SURFACE_PROFILES.tileFrost = SURFACE_PROFILES.tileCrystal;

function SURFACE_CRYSTAL_ON_DARK(bright = false) {
  return {
    ...STUDIO_CRYSTAL_DEFAULT,
    lightIntensity: 0.9,
    surfaceTint: bright ? [1, 1, 1, 0.22] : [1, 1, 1, 0.06],
  };
}

export function resolveSurfaceProfile(name, reduceMotionOrTrans = false) {
  const base = SURFACE_PROFILES[name] || SURFACE_PROFILES.crystalPill;
  if (!reduceMotionOrTrans) return base;
  return {
    ...base,
    ...MATERIAL_PRESETS.a11y,
    elasticity: 0,
    magnetism: 0,
    rippleStrength: 0,
    clickGlowIntensity: 0.35,
    twistScale: 0,
  };
}
