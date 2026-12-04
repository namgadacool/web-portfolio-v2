// ============================================================================
// BUSINESS MODE (v2) — CENTRALIZED FRAMER MOTION & LIQUID GLASS PHYSICS
// [AI DISCRETION]: Tune stiffness/damping within ±15% if real element widths
// feel slightly too snappy or heavy. Keep transitions weighted (zero jitter).
// ============================================================================

/** Crisp, weighted macOS/iOS snap for switches, pills, and card modals */
export const TACTILE_SPRING = {
  type: "spring" as const,
  stiffness: 340,
  damping: 34,
  mass: 0.9,
};

/** Smooth contraction/expansion for Header-to-Floating-Island morph */
export const ISLAND_MORPH_SPRING = {
  type: "spring" as const,
  stiffness: 280,
  damping: 30,
  mass: 0.95,
};

/** Organic surface-tension rebound for "Moves like liquid" edge pull */
export const LIQUID_SURFACE_SPRING = {
  type: "spring" as const,
  stiffness: 240,
  damping: 22,
  mass: 0.65,
};

/** Horizontal Orb-to-Pill liquid expansion */
export const LIQUID_EXPAND_SPRING = {
  type: "spring" as const,
  stiffness: 300,
  damping: 28,
  mass: 0.85,
};

/** Frosted Folder-Pocket sheet fan lift on hover */
export const POCKET_FAN_SPRING = {
  type: "spring" as const,
  stiffness: 320,
  damping: 26,
  mass: 0.8,
};

/** Silk inertia wrapper for scroll-linked transforms (useSpring) */
export const SILK_SCROLL_SPRING = {
  stiffness: 120,
  damping: 26,
  restDelta: 0.001,
};

/** Editorial Expo-Out entrance curve */
export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export const EDITORIAL_REVEAL = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
};

export const MODAL_BACKDROP_TRANSITION = {
  duration: 0.22,
  ease: "easeOut" as const,
};

export const MASKED_TEXT_SLIDE = {
  initial: { y: "100%", opacity: 0 },
  animate: { y: "0%", opacity: 1, transition: TACTILE_SPRING },
  exit: {
    y: "-100%",
    opacity: 0,
    transition: { duration: 0.22, ease: EDITORIAL_EASE },
  },
};
