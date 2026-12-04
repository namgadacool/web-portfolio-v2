// ============================================================================
// SINGLETON SHARED WEBGL2 LIQUID GLASS ENGINE (1 CONTEXT, 0% IDLE GPU)
// Compiles VERT_SRC / FRAG_SRC once onto a single offscreen WebGL2 canvas,
// uploads the synchronized 1-to-1 document backdrop (`u_scene`), tracks 115px
// outer cursor proximity across visible surfaces, and blits onto local 2D
// canvases with zero scroll lag and zero WebGL context limits.
// ============================================================================

import React, { useEffect, useMemo, useRef } from 'react';
import { LiquidGlassContext } from './liquidGlassContext';
import { FRAG_SRC, VERT_SRC, roundedBoxSDF2D } from './liquidGlassShader';
import { paintBusinessBackdropScene } from './paintBackdropScene';

function getSafeContext(canvas, type, attrs) {
  if (!canvas || typeof canvas.getContext !== 'function') return null;
  if (
    typeof navigator !== 'undefined' &&
    /jsdom/i.test(navigator.userAgent || '') &&
    !canvas.getContext._isMockFunction
  ) {
    return null;
  }
  return canvas.getContext(type, attrs);
}

function createSharedWebGLEngine() {
  const surfaces = new Set();
  let glCanvas = null;
  let sceneCanvas = null;
  let gl = null;
  let prog = null;
  let vShader = null;
  let fShader = null;
  let vbo = null;
  let tex = null;
  let uLocs = null;
  let ready = false;
  let contextLost = false;
  let running = false;
  let rafId = 0;
  let canHover = true;
  const readyListeners = new Set();

  const sceneMeta = {
    docW: 1280,
    docH: 2800,
    hostDocLeft: 0,
    hostDocTop: 0,
    bands: [],
  };

  const notifyReady = () => {
    readyListeners.forEach((fn) => fn());
  };

  // [LOCKED] Rule #7: declare lastT, rippleArr, modeMap BEFORE wake()
  let lastT = typeof performance !== 'undefined' ? performance.now() : 0;
  const rippleArr = new Float32Array(12);
  const modeMap = { shader: 0, standard: 1, polar: 2, prominent: 3 };

  const refreshSurfaceGeometry = (s) => {
    if (!s.host || typeof window === 'undefined') return;
    const rect = s.host.getBoundingClientRect();
    const sx = window.scrollX || 0;
    const sy = window.scrollY || 0;
    s.vpLeft = rect.left;
    s.vpTop = rect.top;
    s.vpW = rect.width;
    s.vpH = rect.height;
    s.docLeft = rect.left + sx - sceneMeta.hostDocLeft;
    s.docTop = rect.top + sy - sceneMeta.hostDocTop;
  };

  const uploadSceneTexture = () => {
    if (!gl || !tex || typeof document === 'undefined') return;
    if (!sceneCanvas) {
      sceneCanvas = document.createElement('canvas');
    }
    const scale = Math.min(1, 3840 / Math.max(1, sceneMeta.docH), 0.78);
    const pxW = Math.max(1, Math.round(sceneMeta.docW * scale));
    const pxH = Math.max(1, Math.round(sceneMeta.docH * scale));
    if (sceneCanvas.width !== pxW || sceneCanvas.height !== pxH) {
      sceneCanvas.width = pxW;
      sceneCanvas.height = pxH;
    }
    const sCtx = getSafeContext(sceneCanvas, '2d');
    if (sCtx) {
      sCtx.save();
      sCtx.scale(scale, scale);
      paintBusinessBackdropScene(sCtx, sceneMeta.docW, sceneMeta.docH, sceneMeta.bands, true);
      sCtx.restore();
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sceneCanvas);
  };

  const compileAndBind = () => {
    if (!gl) return false;
    const compileShader = (type, src) => {
      const sh = gl.createShader(type);
      if (!sh) throw new Error('Failed to allocate WebGL2 shader.');
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh) || 'Shader compile failed';
        gl.deleteShader(sh);
        throw new Error(log);
      }
      return sh;
    };

    vShader = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    fShader = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);

    prog = gl.createProgram();
    if (!prog) throw new Error('Failed to allocate WebGL2 program.');
    gl.attachShader(prog, vShader);
    gl.attachShader(prog, fShader);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'Program link failed');
    }

    gl.useProgram(prog);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

    vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    uploadSceneTexture();
    gl.uniform1i(gl.getUniformLocation(prog, 'u_scene'), 0);

    uLocs = {
      res: gl.getUniformLocation(prog, 'u_res'),
      docOrigin: gl.getUniformLocation(prog, 'u_docOrigin'),
      docSize: gl.getUniformLocation(prog, 'u_docSize'),
      time: gl.getUniformLocation(prog, 'u_time'),
      btnPos: gl.getUniformLocation(prog, 'u_btnPos'),
      btnSize: gl.getUniformLocation(prog, 'u_btnSize'),
      radius: gl.getUniformLocation(prog, 'u_radius'),
      stretch: gl.getUniformLocation(prog, 'u_stretch'),
      mode: gl.getUniformLocation(prog, 'u_mode'),
      refraction: gl.getUniformLocation(prog, 'u_refraction'),
      depth: gl.getUniformLocation(prog, 'u_depth'),
      dispersion: gl.getUniformLocation(prog, 'u_dispersion'),
      frost: gl.getUniformLocation(prog, 'u_frost'),
      lightAngle: gl.getUniformLocation(prog, 'u_lightAngle'),
      lightInt: gl.getUniformLocation(prog, 'u_lightInt'),
      splay: gl.getUniformLocation(prog, 'u_splay'),
      sat: gl.getUniformLocation(prog, 'u_sat'),
      overLight: gl.getUniformLocation(prog, 'u_overLight'),
      reduceTrans: gl.getUniformLocation(prog, 'u_reduceTrans'),
      isLens: gl.getUniformLocation(prog, 'u_isLens'),
      centerVeil: gl.getUniformLocation(prog, 'u_centerVeil'),
      surfaceTint: gl.getUniformLocation(prog, 'u_surfaceTint'),
      dpr: gl.getUniformLocation(prog, 'u_dpr'),
      hover: gl.getUniformLocation(prog, 'u_hover'),
      press: gl.getUniformLocation(prog, 'u_press'),
      attrVec: gl.getUniformLocation(prog, 'u_attrVec'),
      bulgeAmp: gl.getUniformLocation(prog, 'u_bulgeAmp'),
      twist: gl.getUniformLocation(prog, 'u_twist'),
      clickGlow: gl.getUniformLocation(prog, 'u_clickGlow'),
      clickLight: gl.getUniformLocation(prog, 'u_clickLight'),
      waveSpacing: gl.getUniformLocation(prog, 'u_waveSpacing'),
      hasRipples: gl.getUniformLocation(prog, 'u_hasRipples'),
      clickPos: gl.getUniformLocation(prog, 'u_clickPos'),
      ripples:
        gl.getUniformLocation(prog, 'u_ripples') ||
        gl.getUniformLocation(prog, 'u_ripples[0]'),
    };
    return true;
  };

  const renderSurface = (surface, now, dt) => {
    const { canvas, ctx2d, phys, cfg, pad, dpr, cssW, cssH } = surface;
    if (!canvas || !ctx2d || cssW <= 0 || cssH <= 0 || dpr <= 0) {
      surface.dirty = false;
      return true;
    }

    const totalW = cssW + pad * 2;
    const totalH = cssH + pad * 2;
    const pxW = Math.max(1, Math.round(totalW * dpr));
    const pxH = Math.max(1, Math.round(totalH * dpr));

    if (canvas.width !== pxW || canvas.height !== pxH) {
      canvas.width = pxW;
      canvas.height = pxH;
    }

    if (glCanvas.width < pxW || glCanvas.height < pxH) {
      glCanvas.width = Math.max(glCanvas.width, pxW);
      glCanvas.height = Math.max(glCanvas.height, pxH);
    }

    // [LOCKED] Spring size morphing (sizeK = 240, sizeD = 23 from LiquidGlassStudio.jsx:948)
    const sizeK = 240;
    const sizeD = 23;
    const targetW = surface.targetW ?? cssW;
    const targetH = surface.targetH ?? cssH;
    const maxAllowedR = Math.min(targetW, targetH) * 0.5;
    const targetR = Math.min(surface.targetR ?? maxAllowedR, maxAllowedR);

    phys.velW += ((targetW - phys.curW) * sizeK - phys.velW * sizeD) * dt;
    phys.velH += ((targetH - phys.curH) * sizeK - phys.velH * sizeD) * dt;
    phys.velR += ((targetR - phys.curR) * sizeK - phys.velR * sizeD) * dt;
    phys.curW = Math.max(20, phys.curW + phys.velW * dt);
    phys.curH = Math.max(18, phys.curH + phys.velH * dt);
    phys.curR = Math.max(0, Math.min(phys.curR + phys.velR * dt, Math.min(phys.curW, phys.curH) * 0.5));

    // [LOCKED] Exact 115px outer proximity meniscus & center-hover math (LiquidGlassStudio.jsx:956-996)
    const restCx = totalW * 0.5;
    const restCy = totalH * 0.5;
    const dx = phys.pointerX - restCx;
    const dy = phys.pointerY - restCy;
    const centerDist = Math.hypot(dx, dy);
    const edgeDist = roundedBoxSDF2D(dx, dy, phys.curW * 0.5, phys.curH * 0.5, phys.curR);

    const proxRadius = surface.isCard ? 78 : 115;
    let prox = 0;
    if (phys.pointerNear && !phys.pressing && edgeDist < proxRadius) {
      const t = Math.max(0, 1 - Math.max(0, edgeDist) / proxRadius);
      prox = t * t * (3 - 2 * t);
    }

    const mag = cfg.magnetism ?? 0.65;
    let targetX = 0;
    let targetY = 0;
    let targetScaleX = 1.0;
    let targetScaleY = 1.0;
    let targetBulge = 0.0;
    let targetAttrX = 0.0;
    let targetAttrY = 0.0;
    const refR = Math.max(54, Math.min(phys.curW, phys.curH) * 0.55);

    if (prox > 0.001 && centerDist > 0.5 && mag > 0.001) {
      const denom = Math.hypot(centerDist, refR);
      const dirX = dx / centerDist;
      const dirY = dy / centerDist;
      targetAttrX = (dx / denom) * prox;
      targetAttrY = (dy / denom) * prox;

      const pullCap = surface.isCard ? 4.5 : surface.stageSize ? 9.5 : 14.0;
      const pullDist = Math.tanh(centerDist / 90) * (pullCap * mag) * prox;
      targetX = dirX * pullDist;
      targetY = dirY * pullDist;

      const stretchScale = surface.isCard ? 0.032 : surface.stageSize ? 0.08 : 0.14;
      const stretchAmt = Math.min(centerDist / 260, 1) * (cfg.elasticity ?? 0.45) * prox;
      const absNX = Math.abs(dx) / denom;
      const absNY = Math.abs(dy) / denom;
      targetScaleX = Math.max(
        0.88,
        1 + absNX * stretchAmt * stretchScale - absNY * stretchAmt * (stretchScale * 0.5)
      );
      targetScaleY = Math.max(
        0.88,
        1 + absNY * stretchAmt * stretchScale - absNX * stretchAmt * (stretchScale * 0.5)
      );

      const rimBandProx = edgeDist > -32 && edgeDist < 85 ? 1 : 0.45;
      targetBulge = 5.2 * mag * prox * rimBandProx;
    }

    const dirLerp = 1 - Math.exp(-7.5 * dt);
    phys.attrVecX += (targetAttrX - phys.attrVecX) * dirLerp;
    phys.attrVecY += (targetAttrY - phys.attrVecY) * dirLerp;

    const stiffness = phys.pressing ? 420 : 185;
    const damping = phys.pressing ? 34 : 18;
    phys.velX += ((targetX - phys.curX) * stiffness - phys.velX * damping) * dt;
    phys.velY += ((targetY - phys.curY) * stiffness - phys.velY * damping) * dt;
    phys.curX += phys.velX * dt;
    phys.curY += phys.velY * dt;

    phys.twistVel += (-phys.twist * 145 - phys.twistVel * 10.5) * dt;
    phys.twist += phys.twistVel * dt;

    const minHoldGlow = phys.pressing ? 0.28 : 0.0;
    phys.clickGlow = Math.max(minHoldGlow, phys.clickGlow * Math.exp(-2.8 * dt));

    const pressScale =
      phys.pressing && !cfg.lockContent ? (surface.isCard ? 0.99 : 0.97) : 1.0;
    const targetHover = prox > 0.02 || phys.pressing ? Math.max(prox, phys.pressing ? 1 : 0) : 0;
    phys.scaleX += (targetScaleX * pressScale - phys.scaleX) * (1 - Math.exp(-13 * dt));
    phys.scaleY += (targetScaleY * pressScale - phys.scaleY) * (1 - Math.exp(-13 * dt));
    phys.hover += (targetHover - phys.hover) * (1 - Math.exp(-10 * dt));
    phys.press += ((phys.pressing ? 1 : 0) - phys.press) * (1 - Math.exp(-16 * dt));
    phys.bulgeAmp += (targetBulge - phys.bulgeAmp) * (1 - Math.exp(-12 * dt));

    let hasActiveRipple = false;
    for (let i = 0; i < 3; i++) {
      const rp = phys.ripples[i];
      if (rp.strength > 0.002) {
        rp.age += dt;
        if (rp.age > 2.8) rp.strength = 0;
        else hasActiveRipple = true;
      }
      rippleArr[i * 4] = rp.x * dpr;
      rippleArr[i * 4 + 1] = rp.y * dpr;
      rippleArr[i * 4 + 2] = rp.age;
      rippleArr[i * 4 + 3] = rp.strength;
    }

    // Lockstep DOM content kinematics (LiquidGlassStudio.jsx:1035-1040)
    const contentEl = surface.contentRef?.current;
    if (contentEl) {
      const twistScale = cfg.twistScale ?? 1.0;
      const deg = (phys.twist * 20 * twistScale).toFixed(2);
      if (surface.stageSize) {
        contentEl.style.width = `${phys.curW.toFixed(1)}px`;
        contentEl.style.height = `${phys.curH.toFixed(1)}px`;
        contentEl.style.borderRadius = `${phys.curR.toFixed(1)}px`;
        contentEl.style.transform = cfg.lockContent
          ? 'translate3d(-50%, -50%, 0)'
          : `translate3d(calc(-50% + ${phys.curX.toFixed(2)}px), calc(-50% + ${phys.curY.toFixed(2)}px), 0) rotate(${deg}deg) scale(${phys.scaleX.toFixed(4)}, ${phys.scaleY.toFixed(4)})`;
      } else if (surface.isCard) {
        if (Math.abs(phys.curX) > 0.04 || Math.abs(phys.curY) > 0.04) {
          contentEl.style.transform = `translate3d(${(phys.curX * 0.35).toFixed(2)}px, ${(phys.curY * 0.35).toFixed(2)}px, 0)`;
        } else {
          contentEl.style.transform = '';
        }
      } else {
        contentEl.style.transform = `translate3d(${phys.curX.toFixed(2)}px, ${phys.curY.toFixed(2)}px, 0) rotate(${deg}deg) scale(${phys.scaleX.toFixed(4)}, ${phys.scaleY.toFixed(4)})`;
      }
    }

    // 1-to-1 document origin (`u_docOrigin`) for seamless background refraction
    const sx = typeof window !== 'undefined' ? window.scrollX || 0 : 0;
    const sy = typeof window !== 'undefined' ? window.scrollY || 0 : 0;
    const docOriginX = surface.isFloating
      ? surface.vpLeft + sx - sceneMeta.hostDocLeft - pad
      : surface.docLeft - pad;
    const docOriginY = surface.isFloating
      ? surface.vpTop + sy - sceneMeta.hostDocTop - pad
      : surface.docTop - pad;

    gl.viewport(0, 0, pxW, pxH);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, pxW, pxH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);

    const tint = cfg.surfaceTint || [0, 0, 0, 0];

    gl.uniform2f(uLocs.res, pxW, pxH);
    gl.uniform2f(uLocs.docOrigin, docOriginX, docOriginY);
    gl.uniform2f(uLocs.docSize, sceneMeta.docW, sceneMeta.docH);
    gl.uniform1f(uLocs.time, now * 0.001);
    gl.uniform2f(uLocs.btnPos, (restCx + phys.curX) * dpr, (restCy + phys.curY) * dpr);
    gl.uniform2f(uLocs.btnSize, phys.curW * dpr, phys.curH * dpr);
    gl.uniform1f(uLocs.radius, phys.curR * dpr);
    gl.uniform2f(uLocs.stretch, phys.scaleX, phys.scaleY);
    gl.uniform1i(uLocs.mode, modeMap[cfg.mode] ?? 0);
    gl.uniform1f(uLocs.refraction, cfg.refraction);
    gl.uniform1f(uLocs.depth, cfg.depth * dpr);
    gl.uniform1f(uLocs.dispersion, cfg.dispersion);
    gl.uniform1f(uLocs.frost, cfg.frost);
    gl.uniform1f(uLocs.lightAngle, (cfg.lightAngle * Math.PI) / 180);
    gl.uniform1f(uLocs.lightInt, cfg.lightIntensity);
    gl.uniform1f(uLocs.splay, cfg.splay);
    gl.uniform1f(uLocs.sat, (cfg.saturation ?? 145) / 100);
    gl.uniform1f(uLocs.overLight, cfg.overLight ? 1.0 : 0.0);
    gl.uniform1f(uLocs.reduceTrans, cfg.reduceTransparency ? 1.0 : 0.0);
    gl.uniform1f(uLocs.isLens, cfg.isLens ? 1.0 : 0.0);
    gl.uniform1f(uLocs.centerVeil, cfg.centerVeil ?? 0.0);
    gl.uniform4f(uLocs.surfaceTint, tint[0], tint[1], tint[2], tint[3]);
    gl.uniform1f(uLocs.dpr, dpr);
    gl.uniform1f(uLocs.hover, phys.hover);
    gl.uniform1f(uLocs.press, phys.press);
    gl.uniform2f(uLocs.attrVec, phys.attrVecX, phys.attrVecY);
    gl.uniform1f(uLocs.bulgeAmp, phys.bulgeAmp * dpr);
    gl.uniform1f(uLocs.twist, phys.twist * (cfg.twistScale ?? 1.0));
    gl.uniform1f(uLocs.clickGlow, phys.clickGlow);
    gl.uniform1f(uLocs.clickLight, cfg.clickGlowIntensity ?? 1.0);
    gl.uniform1f(uLocs.waveSpacing, cfg.rippleWaveSpacing ?? 52);
    gl.uniform1f(uLocs.hasRipples, hasActiveRipple ? 1.0 : 0.0);
    gl.uniform2f(
      uLocs.clickPos,
      (restCx + phys.curX + phys.clickOffX) * dpr,
      (restCy + phys.curY + phys.clickOffY) * dpr
    );
    if (uLocs.ripples) gl.uniform4fv(uLocs.ripples, rippleArr);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disable(gl.SCISSOR_TEST);

    ctx2d.clearRect(0, 0, pxW, pxH);
    ctx2d.drawImage(glCanvas, 0, glCanvas.height - pxH, pxW, pxH, 0, 0, pxW, pxH);

    const settled =
      !phys.pressing &&
      !hasActiveRipple &&
      Math.abs(targetX - phys.curX) < 0.03 &&
      Math.abs(targetY - phys.curY) < 0.03 &&
      Math.abs(phys.velX) < 0.03 &&
      Math.abs(phys.velY) < 0.03 &&
      Math.abs(targetW - phys.curW) < 0.04 &&
      Math.abs(targetH - phys.curH) < 0.04 &&
      Math.abs(targetR - phys.curR) < 0.04 &&
      Math.abs(phys.velW) < 0.05 &&
      Math.abs(phys.velH) < 0.05 &&
      Math.abs(phys.velR) < 0.05 &&
      Math.abs(targetScaleX * pressScale - phys.scaleX) < 0.0005 &&
      Math.abs(targetScaleY * pressScale - phys.scaleY) < 0.0005 &&
      Math.abs(targetAttrX - phys.attrVecX) < 0.002 &&
      Math.abs(targetAttrY - phys.attrVecY) < 0.002 &&
      Math.abs(targetBulge - phys.bulgeAmp) < 0.02 &&
      Math.abs(phys.twist) < 0.0005 &&
      Math.abs(phys.twistVel) < 0.001 &&
      Math.abs(phys.clickGlow - minHoldGlow) < 0.003 &&
      Math.abs(phys.hover - targetHover) < 0.003 &&
      Math.abs(phys.press - (phys.pressing ? 1 : 0)) < 0.003;

    surface.dirty = !settled;
    return settled;
  };

  function tick(now) {
    if (contextLost || !ready) {
      running = false;
      return;
    }
    const dt = Math.min(Math.max((now - lastT) / 1000, 0.001), 0.032);
    lastT = now;

    let anyActive = false;
    surfaces.forEach((surface) => {
      if (!surface.dirty || !surface.inView) return;
      const settled = renderSurface(surface, now, dt);
      if (!settled) anyActive = true;
    });

    if (anyActive) {
      rafId = requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }

  const wake = () => {
    if (!ready || contextLost || running) return;
    running = true;
    lastT = performance.now();
    rafId = requestAnimationFrame(tick);
  };

  const init = () => {
    if (typeof document === 'undefined') return false;
    try {
      glCanvas = document.createElement('canvas');
      glCanvas.width = 512;
      glCanvas.height = 512;
      gl = getSafeContext(glCanvas, 'webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
      if (!gl) return false;

      glCanvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        contextLost = true;
        running = false;
        cancelAnimationFrame(rafId);
      });
      glCanvas.addEventListener('webglcontextrestored', () => {
        contextLost = false;
        try {
          compileAndBind();
          surfaces.forEach((s) => {
            s.dirty = true;
          });
          wake();
        } catch {
          ready = false;
        }
      });

      ready = compileAndBind();
      notifyReady();
      return ready;
    } catch {
      ready = false;
      notifyReady();
      return false;
    }
  };

  const onWindowPointerMove = (e) => {
    if (!ready || contextLost || !canHover || typeof window === 'undefined') return;
    const sx = window.scrollX || 0;
    const sy = window.scrollY || 0;
    let wokeAny = false;

    surfaces.forEach((s) => {
      if (!s.inView || s.cssW <= 0 || s.cssH <= 0) return;
      const vpLeft = s.isFloating ? s.vpLeft : s.docLeft + sceneMeta.hostDocLeft - sx;
      const vpTop = s.isFloating ? s.vpTop : s.docTop + sceneMeta.hostDocTop - sy;
      const px = e.clientX - vpLeft + s.pad;
      const py = e.clientY - vpTop + s.pad;
      const restCx = s.cssW * 0.5 + s.pad;
      const restCy = s.cssH * 0.5 + s.pad;
      const dx = px - restCx;
      const dy = py - restCy;
      const edgeDist = roundedBoxSDF2D(dx, dy, s.phys.curW * 0.5, s.phys.curH * 0.5, s.phys.curR);
      const proxRadius = s.isCard ? 78 : 115;

      if (edgeDist < proxRadius) {
        s.phys.pointerNear = true;
        s.phys.pointerX = px;
        s.phys.pointerY = py;
        s.dirty = true;
        wokeAny = true;
      } else if (s.phys.pointerNear) {
        s.phys.pointerNear = false;
        s.dirty = true;
        wokeAny = true;
      }
    });

    if (wokeAny) wake();
  };

  const onWindowPointerLeave = () => {
    if (!ready || contextLost) return;
    let wokeAny = false;
    surfaces.forEach((s) => {
      if (s.phys.pointerNear || s.phys.pressing) {
        s.phys.pointerNear = false;
        s.phys.pressing = false;
        s.dirty = true;
        wokeAny = true;
      }
    });
    if (wokeAny) wake();
  };

  const onScroll = () => {
    if (!ready || contextLost || typeof window === 'undefined') return;
    let wokeFloating = false;
    surfaces.forEach((s) => {
      if (s.isFloating && s.inView && s.host) {
        const rect = s.host.getBoundingClientRect();
        s.vpLeft = rect.left;
        s.vpTop = rect.top;
        s.dirty = true;
        wokeFloating = true;
      }
    });
    if (wokeFloating) wake();
  };

  let mq = null;
  const onHoverMediaChange = (e) => {
    canHover = Boolean(e.matches);
  };

  if (typeof window !== 'undefined') {
    if (typeof window.matchMedia === 'function') {
      mq = window.matchMedia('(hover: hover) and (pointer: fine)');
      canHover = Boolean(mq.matches);
      if (mq.addEventListener) mq.addEventListener('change', onHoverMediaChange);
      else mq.addListener?.(onHoverMediaChange);
    }
    init();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    document.documentElement?.addEventListener('pointerleave', onWindowPointerLeave, {
      passive: true,
    });
    window.addEventListener('blur', onWindowPointerLeave);
  }

  return {
    get isReady() {
      return ready;
    },
    subscribe(listener) {
      readyListeners.add(listener);
      return () => {
        readyListeners.delete(listener);
      };
    },
    syncDocumentScene(nextMeta) {
      if (nextMeta.docW) sceneMeta.docW = nextMeta.docW;
      if (nextMeta.docH) sceneMeta.docH = nextMeta.docH;
      if (typeof nextMeta.hostDocLeft === 'number') sceneMeta.hostDocLeft = nextMeta.hostDocLeft;
      if (typeof nextMeta.hostDocTop === 'number') sceneMeta.hostDocTop = nextMeta.hostDocTop;
      if (Array.isArray(nextMeta.bands)) sceneMeta.bands = nextMeta.bands;
      if (!ready || contextLost) return;
      uploadSceneTexture();
      surfaces.forEach((s) => {
        refreshSurfaceGeometry(s);
        if (s.inView) s.dirty = true;
      });
      wake();
    },
    refreshSurface(surface) {
      refreshSurfaceGeometry(surface);
      if (ready && surface.inView) {
        surface.dirty = true;
        wake();
      }
    },
    register(surface) {
      surfaces.add(surface);
      refreshSurfaceGeometry(surface);
      if (ready && surface.inView) {
        surface.dirty = true;
        wake();
      }
      return () => {
        surfaces.delete(surface);
      };
    },
    wakeSurface(surface) {
      if (!ready) return;
      surface.dirty = true;
      wake();
    },
    destroy() {
      running = false;
      cancelAnimationFrame(rafId);
      if (typeof window !== 'undefined') {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('pointermove', onWindowPointerMove);
        document.documentElement?.removeEventListener('pointerleave', onWindowPointerLeave);
        window.removeEventListener('blur', onWindowPointerLeave);
        if (mq) {
          if (mq.removeEventListener) mq.removeEventListener('change', onHoverMediaChange);
          else mq.removeListener?.(onHoverMediaChange);
        }
      }
      surfaces.clear();
      if (gl) {
        if (tex) gl.deleteTexture(tex);
        if (vbo) gl.deleteBuffer(vbo);
        if (prog) gl.deleteProgram(prog);
        if (vShader) gl.deleteShader(vShader);
        if (fShader) gl.deleteShader(fShader);
      }
      ready = false;
      notifyReady();
      readyListeners.clear();
    },
  };
}

export function LiquidGlassProvider({ children }) {
  const engineRef = useRef(null);
  const storeListenersRef = useRef(new Set());

  const contextValue = useMemo(
    () => ({
      engineRef,
      subscribe(listener) {
        storeListenersRef.current.add(listener);
        const unsubEngine = engineRef.current?.subscribe(listener);
        return () => {
          storeListenersRef.current.delete(listener);
          if (unsubEngine) unsubEngine();
        };
      },
      getReady() {
        return Boolean(engineRef.current?.isReady);
      },
    }),
    []
  );

  useEffect(() => {
    const engine = createSharedWebGLEngine();
    const listeners = storeListenersRef.current;
    engineRef.current = engine;
    const unsubs = [];
    listeners.forEach((fn) => {
      unsubs.push(engine.subscribe(fn));
      fn();
    });
    return () => {
      unsubs.forEach((u) => u());
      engine.destroy();
      engineRef.current = null;
      listeners.forEach((fn) => fn());
    };
  }, []);

  return (
    <LiquidGlassContext.Provider value={contextValue}>
      {children}
    </LiquidGlassContext.Provider>
  );
}
