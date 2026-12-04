import React, { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { useLiquidGlassEngine } from './liquidGlassContext';
import { paintBusinessBackdropScene } from './paintBackdropScene';

/**
 * Visible decorative backdrop canvas inside `#top` (`position: absolute; inset: 0; z-index: 0`)
 * + synchronizes the exact document scene texture into `LiquidGlassEngine`.
 */
export function BusinessBackdropCanvas({ containerRef, bandRefs = [] }) {
  const canvasRef = useRef(null);
  const ctx = useLiquidGlassEngine();
  const isWebGLActive = useSyncExternalStore(
    useCallback(
      (onStoreChange) => (ctx?.subscribe ? ctx.subscribe(onStoreChange) : () => {}),
      [ctx]
    ),
    () => (ctx?.getReady ? ctx.getReady() : false),
    () => false
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = containerRef?.current;
    if (!canvas || !host) return undefined;

    let rafId = 0;
    const syncScene = () => {
      const docW = Math.max(320, host.clientWidth || window.innerWidth || 1280);
      const docH = Math.max(900, host.scrollHeight || 2800);
      const scale = Math.min(1, 3840 / docH, 0.85);
      const pxW = Math.max(1, Math.round(docW * scale));
      const pxH = Math.max(1, Math.round(docH * scale));

      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }

      const isUnmockedJsdom =
        typeof navigator !== 'undefined' &&
        /jsdom/i.test(navigator.userAgent || '') &&
        !canvas.getContext?._isMockFunction;
      const c2d = isUnmockedJsdom ? null : canvas.getContext('2d');
      if (c2d) {
        c2d.save();
        c2d.scale(scale, scale);
        paintBusinessBackdropScene(c2d, docW, docH, [], false);
        c2d.restore();
      }

      const hostRect = host.getBoundingClientRect();
      const scrollX = window.scrollX || 0;
      const scrollY = window.scrollY || 0;
      const hostDocLeft = hostRect.left + scrollX;
      const hostDocTop = hostRect.top + scrollY;

      const measuredBands = bandRefs
        .map((r) => {
          const el = r?.current;
          if (!el) return null;
          const bRect = el.getBoundingClientRect();
          return {
            x: bRect.left + scrollX - hostDocLeft,
            y: bRect.top + scrollY - hostDocTop,
            w: bRect.width,
            h: bRect.height,
          };
        })
        .filter(Boolean);

      ctx?.engineRef?.current?.syncDocumentScene({
        docW,
        docH,
        hostDocLeft,
        hostDocTop,
        bands: measuredBands,
      });
    };

    const scheduleSync = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        syncScene();
      });
    };

    syncScene();

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleSync);
      ro.observe(host);
    }
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', scheduleSync);
    };
  }, [containerRef, bandRefs, ctx, isWebGLActive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="business-backdrop-canvas"
      className="pointer-events-none absolute inset-0 w-full h-full z-0 block"
    />
  );
}
