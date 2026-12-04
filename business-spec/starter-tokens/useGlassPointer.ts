// ============================================================================
// ZERO-RERENDER POINTER CAUSTIC & MAGNETIC LIQUID HOOK
// Updates CSS variables (--gx, --gy, --g-active) directly on DOM ref and
// drives Framer MotionValues for subtle liquid magnetic pull.
// Strictly auto-disabled on touch devices (`(hover: hover) and (pointer: fine)`).
// ============================================================================

import { useCallback, useEffect, useRef } from "react";
import { useMotionValue, useSpring } from "framer-motion";
import { LIQUID_SURFACE_SPRING } from "../lib/motion";

interface UseGlassPointerOptions {
  /** Enable subtle magnetic liquid pull on signature Tier 1 pills */
  magnetic?: boolean;
  /** Max pixel travel for magnetic pull (default: 6px; keep <= 8px) */
  maxPull?: number;
}

export function useGlassPointer<T extends HTMLElement = HTMLDivElement>(
  options: UseGlassPointerOptions = {}
) {
  const { magnetic = false, maxPull = 6 } = options;
  const ref = useRef<T | null>(null);
  const canHoverRef = useRef(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const magneticX = useSpring(rawX, LIQUID_SURFACE_SPRING);
  const magneticY = useSpring(rawY, LIQUID_SURFACE_SPRING);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    canHoverRef.current = mq.matches;

    const onChange = (e: MediaQueryListEvent) => {
      canHoverRef.current = e.matches;
      if (!e.matches) {
        rawX.set(0);
        rawY.set(0);
      }
    };
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, [rawX, rawY]);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (!canHoverRef.current || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Write CSS custom properties directly (0 React re-renders)
      ref.current.style.setProperty("--gx", `${x.toFixed(1)}px`);
      ref.current.style.setProperty("--gy", `${y.toFixed(1)}px`);
      ref.current.style.setProperty("--g-active", "1");

      if (magnetic && rect.width > 0 && rect.height > 0) {
        const normX = (x / rect.width - 0.5) * 2;  // -1 to 1
        const normY = (y / rect.height - 0.5) * 2; // -1 to 1
        rawX.set(normX * maxPull);
        rawY.set(normY * (maxPull * 0.75));
      }
    },
    [magnetic, maxPull, rawX, rawY]
  );

  const onPointerLeave = useCallback(() => {
    if (ref.current) {
      ref.current.style.setProperty("--g-active", "0");
    }
    if (magnetic) {
      rawX.set(0);
      rawY.set(0);
    }
  }, [magnetic, rawX, rawY]);

  return {
    ref,
    handlers: {
      onPointerMove,
      onPointerLeave,
    },
    magneticStyle: magnetic ? { x: magneticX, y: magneticY } : undefined,
  };
}
