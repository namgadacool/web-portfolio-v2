// ============================================================================
// ZERO-RERENDER POINTER CAUSTIC & MAGNETIC LIQUID HOOK
// Updates CSS variables (--gx, --gy, --gx-pct, --g-active) directly on DOM ref
// and drives MotionValues for subtle liquid magnetic pull & elastic tension.
// Strictly auto-disabled on touch devices (`(hover: hover) and (pointer: fine)`).
// ============================================================================

import { useCallback, useEffect, useRef } from 'react';
import { useMotionValue, useSpring, useTransform } from 'motion/react';
import { LIQUID_SURFACE_SPRING } from '../lib/motion';

/**
 * @param {{ magnetic?: boolean, maxPull?: number, onLiquidFrame?: (state: { x: number, y: number, width: number, height: number, active: boolean }) => void }} [options]
 */
export function useGlassPointer(options = {}) {
  const { magnetic = false, maxPull = 6, onLiquidFrame } = options;
  const ref = useRef(null);
  const canHoverRef = useRef(false);
  const onLiquidFrameRef = useRef(onLiquidFrame);

  useEffect(() => {
    onLiquidFrameRef.current = onLiquidFrame;
  }, [onLiquidFrame]);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawStretch = useMotionValue(0);

  const magneticX = useSpring(rawX, LIQUID_SURFACE_SPRING);
  const magneticY = useSpring(rawY, LIQUID_SURFACE_SPRING);
  const stretchSpring = useSpring(rawStretch, LIQUID_SURFACE_SPRING);

  const scaleX = useTransform(stretchSpring, (v) => 1 + v);
  const scaleY = useTransform(stretchSpring, (v) => 1 - v * 0.6);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    canHoverRef.current = Boolean(mq.matches);

    const onChange = (e) => {
      canHoverRef.current = Boolean(e.matches);
      if (!e.matches) {
        rawX.set(0);
        rawY.set(0);
        rawStretch.set(0);
      }
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener?.(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener?.(onChange);
    };
  }, [rawX, rawY, rawStretch]);

  const onPointerMove = useCallback(
    (e) => {
      if (!canHoverRef.current || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Write CSS custom properties directly (0 React re-renders)
      ref.current.style.setProperty('--gx', `${x.toFixed(1)}px`);
      ref.current.style.setProperty('--gy', `${y.toFixed(1)}px`);
      if (rect.width > 0) {
        const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
        ref.current.style.setProperty('--gx-pct', `${pct.toFixed(1)}%`);
      }
      ref.current.style.setProperty('--g-active', '1');

      if (magnetic && rect.width > 0 && rect.height > 0) {
        const normX = (x / rect.width - 0.5) * 2;
        const normY = (y / rect.height - 0.5) * 2;
        rawX.set(normX * maxPull);
        rawY.set(normY * (maxPull * 0.75));
        rawStretch.set(Math.abs(normX) * 0.018 - Math.abs(normY) * 0.008);
      }

      if (onLiquidFrameRef.current && rect.width > 0 && rect.height > 0) {
        onLiquidFrameRef.current({
          x,
          y,
          width: rect.width,
          height: rect.height,
          active: true,
        });
      }
    },
    [magnetic, maxPull, rawX, rawY, rawStretch]
  );

  const onPointerLeave = useCallback(() => {
    if (ref.current) {
      ref.current.style.setProperty('--g-active', '0');
    }
    if (magnetic) {
      rawX.set(0);
      rawY.set(0);
      rawStretch.set(0);
    }
    if (onLiquidFrameRef.current && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      onLiquidFrameRef.current({
        x: rect.width / 2,
        y: rect.height / 2,
        width: rect.width,
        height: rect.height,
        active: false,
      });
    }
  }, [magnetic, rawX, rawY, rawStretch]);

  return {
    ref,
    handlers: {
      onPointerMove,
      onPointerLeave,
    },
    magneticStyle: magnetic
      ? { x: magneticX, y: magneticY, scaleX, scaleY }
      : undefined,
  };
}
