export const sharedPointerPos = { x: 0, y: 0, initialized: false };
let globalPointerTrackerBound = false;

export const bindGlobalPointerTracker = () => {
  if (typeof window === 'undefined' || globalPointerTrackerBound) return;
  globalPointerTrackerBound = true;
  window.addEventListener(
    'pointermove',
    (e) => {
      sharedPointerPos.x = e.clientX;
      sharedPointerPos.y = e.clientY;
      sharedPointerPos.initialized = true;
    },
    { passive: true }
  );
};

export const updatePointerFromEvent = (e) => {
  if (!e) return;
  if (typeof e.clientX === 'number' && typeof e.clientY === 'number') {
    sharedPointerPos.x = e.clientX;
    sharedPointerPos.y = e.clientY;
    sharedPointerPos.initialized = true;
  }
};

export const updatePointerFromElement = (el) => {
  if (!el || typeof el.getBoundingClientRect !== 'function') return;
  const rect = el.getBoundingClientRect();
  sharedPointerPos.x = rect.left + rect.width * 0.55;
  sharedPointerPos.y = rect.top + rect.height * 0.35;
  sharedPointerPos.initialized = true;
};
