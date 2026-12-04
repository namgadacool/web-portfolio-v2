// ============================================================================
// BUSINESS MODE — CENTRALIZED FRAMER MOTION TOKENS
// Adapted cleanly from business-spec/starter-tokens/motion.ts.
// ============================================================================

export const TACTILE_SPRING = {
  type: 'spring',
  stiffness: 340,
  damping: 34,
  mass: 0.9,
};

export const ISLAND_MORPH_SPRING = {
  type: 'spring',
  stiffness: 280,
  damping: 30,
  mass: 0.95,
};

export const SILK_SCROLL_SPRING = {
  stiffness: 120,
  damping: 26,
  restDelta: 0.001,
};

export const EDITORIAL_EASE = [0.16, 1, 0.3, 1];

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
  ease: 'easeOut',
};

export const MASKED_TEXT_SLIDE = {
  initial: { y: '100%', opacity: 0 },
  animate: { y: '0%', opacity: 1, transition: TACTILE_SPRING },
  exit: { y: '-100%', opacity: 0, transition: { duration: 0.22, ease: EDITORIAL_EASE } },
};
