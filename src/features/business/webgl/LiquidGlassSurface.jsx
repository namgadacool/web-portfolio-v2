// ============================================================================
// REUSABLE WEBGL2 LIQUID GLASS SURFACE WRAPPER
// Hosts an unclipped 2D <canvas> (`pad = 38px` default) blitted by the shared
// WebGL2 engine. Supports both flow-sized buttons/cards and fixed unscaled
// morphing stages (`stageSize` + `morphTarget`) for pill-shaped bars.
// ============================================================================

import React, { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useReducedMotion } from 'motion/react';
import { useLiquidGlassEngine } from './liquidGlassContext';
import { resolveSurfaceProfile } from './liquidGlassPresets';

function getSafe2DContext(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function') return null;
  if (
    typeof navigator !== 'undefined' &&
    /jsdom/i.test(navigator.userAgent || '') &&
    !canvas.getContext._isMockFunction
  ) {
    return null;
  }
  return canvas.getContext('2d');
}

export function LiquidGlassSurface({
  as = 'div',
  preset = 'crystalPill',
  radius,
  pad,
  isCard = false,
  isFloating = false,
  stageSize = null,
  morphTarget = null,
  className = '',
  contentClassName = '',
  fallbackClassName = '',
  style,
  children,
  onPointerDown: userOnPointerDown,
  onPointerUp: userOnPointerUp,
  ...rest
}) {
  const Component = as;
  const resolvedPad = pad ?? (isCard ? 32 : 38);
  const ctx = useLiquidGlassEngine();
  const prefersReduced = useReducedMotion();
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const contentRef = useRef(null);
  const prevMorphKeyRef = useRef(null);

  const cfg = useMemo(
    () => resolveSurfaceProfile(preset, Boolean(prefersReduced)),
    [preset, prefersReduced]
  );

  // [LOCKED] Rule #7: cssW=0/cssH=0/dpr=0 initial mount sizing
  const surfaceRef = useRef({
    host: null,
    canvas: null,
    ctx2d: null,
    contentRef: null,
    cfg,
    pad: resolvedPad,
    isCard,
    isFloating,
    stageSize,
    cssW: 0,
    cssH: 0,
    dpr: 0,
    vpLeft: 0,
    vpTop: 0,
    vpW: 0,
    vpH: 0,
    docLeft: 0,
    docTop: 0,
    targetW: null,
    targetH: null,
    targetR: null,
    inView: true,
    dirty: true,
    phys: {
      curX: 0,
      curY: 0,
      velX: 0,
      velY: 0,
      curW: 0,
      curH: 0,
      curR: 0,
      velW: 0,
      velH: 0,
      velR: 0,
      scaleX: 1,
      scaleY: 1,
      hover: 0,
      press: 0,
      attrVecX: 0,
      attrVecY: 0,
      bulgeAmp: 0,
      twist: 0,
      twistVel: 0,
      twistFlip: 1,
      clickGlow: 0,
      clickOffX: 0,
      clickOffY: 0,
      pointerNear: false,
      pointerX: 0,
      pointerY: 0,
      pressing: false,
      ripples: [
        { x: 0, y: 0, age: 10, strength: 0 },
        { x: 0, y: 0, age: 10, strength: 0 },
        { x: 0, y: 0, age: 10, strength: 0 },
      ],
      rippleIdx: 0,
    },
  });

  const isWebGLActive = useSyncExternalStore(
    useCallback(
      (onStoreChange) => (ctx?.subscribe ? ctx.subscribe(onStoreChange) : () => {}),
      [ctx]
    ),
    () => (ctx?.getReady ? ctx.getReady() : false),
    () => false
  );

  useEffect(() => {
    const s = surfaceRef.current;
    s.cfg = cfg;
    s.pad = resolvedPad;
    s.isCard = isCard;
    s.isFloating = isFloating;
    s.stageSize = stageSize;

    if (morphTarget) {
      const morphKey = `${morphTarget.width}x${morphTarget.height}r${morphTarget.radius}`;
      const hadPrev = prevMorphKeyRef.current !== null && prevMorphKeyRef.current !== morphKey;
      prevMorphKeyRef.current = morphKey;

      s.targetW = morphTarget.width;
      s.targetH = morphTarget.height;
      s.targetR = morphTarget.radius ?? Math.min(morphTarget.width, morphTarget.height) * 0.5;

      // Subtle liquid capillary wave when pill bar expands or retracts
      if (hadPrev && s.cssW > 0 && (s.cfg.rippleStrength ?? 1.0) > 0.01) {
        const slot = s.phys.ripples[s.phys.rippleIdx % 3];
        slot.x = s.cssW * 0.5 + resolvedPad;
        slot.y = s.cssH * 0.5 + resolvedPad;
        slot.age = 0;
        slot.strength = 0.42 * (s.cfg.rippleStrength ?? 1.0);
        s.phys.rippleIdx = (s.phys.rippleIdx + 1) % 3;
      }
    } else if (s.cssW > 0 && s.cssH > 0) {
      s.targetW = s.cssW;
      s.targetH = s.cssH;
      s.targetR =
        radius === 'full' || radius == null
          ? Math.min(s.cssW, s.cssH) * 0.5
          : radius;
    }

    ctx?.engineRef?.current?.wakeSurface(s);
  }, [
    cfg,
    resolvedPad,
    isCard,
    isFloating,
    stageSize,
    morphTarget,
    radius,
    isWebGLActive,
    ctx,
  ]);

  const hasStage = Boolean(stageSize);
  const stageW = stageSize?.width;
  const stageH = stageSize?.height;
  const morphW = morphTarget?.width;
  const morphH = morphTarget?.height;
  const morphR = morphTarget?.radius;

  useEffect(() => {
    const engine = ctx?.engineRef?.current;
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!engine || !engine.isReady || !host || !canvas) return undefined;

    const s = surfaceRef.current;
    s.host = host;
    s.canvas = canvas;
    s.ctx2d = getSafe2DContext(canvas);
    s.contentRef = contentRef;

    const maxDpr = isCard ? 1.5 : 2.0;

    const syncMetrics = () => {
      const rect = host.getBoundingClientRect();
      const nextStageW = Math.max(1, stageW ?? host.offsetWidth ?? rect.width);
      const nextStageH = Math.max(1, stageH ?? host.offsetHeight ?? rect.height);
      const nextDpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      const nextTargetW = morphW ?? nextStageW;
      const nextTargetH = morphH ?? nextStageH;
      const nextTargetR =
        morphR ??
        (radius === 'full' || radius == null
          ? Math.min(nextTargetW, nextTargetH) * 0.5
          : radius);

      const firstMount = s.cssW === 0 && s.cssH === 0;
      s.cssW = nextStageW;
      s.cssH = nextStageH;
      s.dpr = nextDpr;
      s.targetW = nextTargetW;
      s.targetH = nextTargetH;
      s.targetR = nextTargetR;

      if (firstMount) {
        s.phys.curW = nextTargetW;
        s.phys.curH = nextTargetH;
        s.phys.curR = nextTargetR;
      }

      engine.refreshSurface(s);
    };

    syncMetrics();
    const unregister = engine.register(s);

    let ro = null;
    if (!hasStage && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncMetrics);
      ro.observe(host);
    }

    let io = null;
    if (!isFloating && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => {
          const visible = Boolean(entry?.isIntersecting);
          s.inView = visible;
          if (visible) engine.refreshSurface(s);
        },
        { rootMargin: '220px 0px', threshold: 0 }
      );
      io.observe(host);
    }

    window.addEventListener('resize', syncMetrics, { passive: true });

    return () => {
      unregister();
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', syncMetrics);
    };
  }, [
    ctx,
    isCard,
    isFloating,
    radius,
    hasStage,
    stageW,
    stageH,
    morphW,
    morphH,
    morphR,
    isWebGLActive,
  ]);

  const handlePointerDown = useCallback(
    (e) => {
      if (userOnPointerDown) userOnPointerDown(e);
      const engine = ctx?.engineRef?.current;
      const host = hostRef.current;
      if (!engine || !engine.isReady || !host) return;

      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left + resolvedPad;
      const y = e.clientY - r.top + resolvedPad;
      const cx = r.width * 0.5 + resolvedPad;
      const cy = r.height * 0.5 + resolvedPad;
      const s = surfaceRef.current;

      // Attenuate sympathetic dock ripple when clicking a nested glass sub-pill
      const closestGlass = e.target?.closest?.('[data-liquid-glass]');
      const isNestedChildHit = closestGlass && closestGlass !== host;
      const hitFactor = isNestedChildHit ? 0.32 : 1.0;

      // Stable bars (`lockContent`) ignore press squish, click glow, ripples & twist entirely
      if (s.cfg.lockContent) return;

      if (!isNestedChildHit) {
        s.phys.pressing = true;
        s.phys.press = 1;
      }
      s.phys.clickOffX = x - cx;
      s.phys.clickOffY = y - cy;
      s.phys.clickGlow = Math.max(s.phys.clickGlow, 1.0 * hitFactor);

      const rStr = (s.cfg.rippleStrength ?? 1.0) * hitFactor;
      const clickDistC = Math.hypot(x - cx, y - cy);
      const sideSign =
        clickDistC < 16
          ? (s.phys.twistFlip = -s.phys.twistFlip)
          : x - cx - (y - cy) * 0.35 >= 0
            ? 1
            : -1;
      s.phys.twistVel += sideSign * 1.15 * rStr;

      if (rStr > 0.001) {
        const slot = s.phys.ripples[s.phys.rippleIdx % 3];
        slot.x = x;
        slot.y = y;
        slot.age = 0;
        slot.strength = 1.1 * rStr;
        s.phys.rippleIdx = (s.phys.rippleIdx + 1) % 3;
      }

      engine.wakeSurface(s);
    },
    [ctx, resolvedPad, userOnPointerDown]
  );

  const handlePointerUp = useCallback(
    (e) => {
      if (userOnPointerUp) userOnPointerUp(e);
      const engine = ctx?.engineRef?.current;
      if (!engine || !engine.isReady) return;
      const s = surfaceRef.current;
      if (s.phys.pressing) {
        s.phys.pressing = false;
        engine.wakeSurface(s);
      }
    },
    [ctx, userOnPointerUp]
  );

  const hostStyle = stageSize
    ? {
        width: `${stageSize.width}px`,
        height: `${stageSize.height}px`,
        ...style,
      }
    : style;

  const initialMorphW = morphTarget?.width ?? stageSize?.width;
  const initialMorphH = morphTarget?.height ?? stageSize?.height;
  const initialMorphR =
    morphTarget?.radius ??
    (initialMorphW && initialMorphH ? Math.min(initialMorphW, initialMorphH) * 0.5 : undefined);

  return (
    <Component
      ref={hostRef}
      data-liquid-glass={preset}
      onPointerDown={stageSize ? undefined : handlePointerDown}
      onPointerUp={stageSize ? undefined : handlePointerUp}
      onPointerCancel={stageSize ? undefined : handlePointerUp}
      onPointerLeave={stageSize ? undefined : handlePointerUp}
      style={hostStyle}
      className={`relative overflow-visible ${stageSize ? 'pointer-events-none select-none' : ''} ${!isWebGLActive && !stageSize ? fallbackClassName : ''} ${className}`}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-0 block"
        style={{
          top: -resolvedPad,
          left: -resolvedPad,
          width: `calc(100% + ${resolvedPad * 2}px)`,
          height: `calc(100% + ${resolvedPad * 2}px)`,
        }}
      />
      <div
        ref={contentRef}
        onPointerDown={stageSize ? handlePointerDown : undefined}
        onPointerUp={stageSize ? handlePointerUp : undefined}
        onPointerCancel={stageSize ? handlePointerUp : undefined}
        onPointerLeave={stageSize ? handlePointerUp : undefined}
        style={
          stageSize
            ? {
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: initialMorphW ? `${initialMorphW}px` : '100%',
                height: initialMorphH ? `${initialMorphH}px` : '100%',
                borderRadius: initialMorphR != null ? `${initialMorphR}px` : '9999px',
                transform: 'translate3d(-50%, -50%, 0)',
              }
            : undefined
        }
        className={`${stageSize ? `z-10 pointer-events-auto ${!isWebGLActive ? fallbackClassName : ''}` : 'relative z-10'} ${contentClassName}`}
      >
        {children}
      </div>
    </Component>
  );
}
