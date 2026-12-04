import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Grid3X3,
  Moon,
  Move,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from "lucide-react";

const MATERIAL_PRESETS = {
  crystal: {
    label: "Crystal Lens",
    desc: "Zero-frost optical lens with vivid 7-band rim dispersion",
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
    label: "iOS 27 Clear",
    desc: "Darker refractive inner edge, crisp top specular, low rainbow",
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
    label: "Tinted Frost",
    desc: "Satin frosted glass with wide skylight splay & high legibility",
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
    label: "Opaque (A11y)",
    desc: "Reduce Transparency accessible glass with crisp high contrast",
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

const SHAPE_SPECS = {
  lens: { label: "Lens", width: 214, height: 214, radius: 107 },
  pill: { label: "Pill", width: 236, height: 74, radius: 37 },
  orb: { label: "Orb", width: 96, height: 96, radius: 48 },
};

const BACKDROP_SPECS = [
  { id: "hero", label: "Hero", icon: Search, isLight: true },
  { id: "light", label: "Light", icon: Sun, isLight: true },
  { id: "dark", label: "Dark", icon: Moon, isLight: false },
  { id: "grid", label: "Grid", icon: Grid3X3, isLight: true },
];

const RDEV_MODES = [
  { id: "shader", label: "Shader" },
  { id: "standard", label: "Standard" },
  { id: "polar", label: "Polar" },
  { id: "prominent", label: "Prominent" },
];

function drawSceneToCanvas(ctx, w, h, backdrop) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  if (backdrop === "hero") {
    ctx.fillStyle = "#FAFAF7";
    ctx.fillRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(w * 0.2, h * 0.88, w * 0.04, w * 0.24, h * 0.84, w * 0.62);
    g1.addColorStop(0, "rgba(245, 224, 128, 0.92)");
    g1.addColorStop(0.52, "rgba(247, 234, 168, 0.45)");
    g1.addColorStop(1, "rgba(250, 250, 247, 0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.8, h * 0.86, w * 0.04, w * 0.78, h * 0.82, w * 0.56);
    g2.addColorStop(0, "rgba(154, 179, 198, 0.76)");
    g2.addColorStop(0.55, "rgba(182, 202, 217, 0.34)");
    g2.addColorStop(1, "rgba(250, 250, 247, 0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    const padX = Math.max(24, w * 0.06);
    ctx.fillStyle = "#18181B";
    ctx.font = `600 ${Math.round(Math.min(18, w * 0.02))}px -apple-system, BlinkMacSystemFont, "Inter", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("SafeSearch", padX, 42);

    ctx.fillStyle = "rgba(24, 24, 27, 0.65)";
    ctx.font = `500 ${Math.round(Math.min(13, w * 0.015))}px -apple-system, BlinkMacSystemFont, "Inter", sans-serif`;
    ctx.textAlign = "right";
    ctx.fillText("Why", w - padX - 156, 42);
    ctx.fillText("How", w - padX - 110, 42);

    const pillW = 92;
    const pillH = 30;
    const pillX = w - padX - pillW;
    const pillY = 42 - pillH / 2;
    ctx.fillStyle = "rgba(24, 24, 27, 0.14)";
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 15);
    ctx.fill();
    ctx.fillStyle = "#18181B";
    ctx.textAlign = "center";
    ctx.fillText("Get in touch", pillX + pillW / 2, 42);

    const baseSize = Math.max(34, Math.min(76, w * 0.066));
    ctx.fillStyle = "#0B0D12";
    ctx.font = `500 ${Math.round(baseSize)}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Hello,", w * 0.5, h * 0.39);
    ctx.fillText("what are you looking for?", w * 0.5, h * 0.39 + baseSize * 1.15);

    const sW = Math.min(460, w * 0.62);
    const sH = 48;
    const sX = (w - sW) * 0.5;
    const sY = h * 0.39 + baseSize * 2.02;
    ctx.fillStyle = "rgba(15, 23, 42, 0.055)";
    ctx.strokeStyle = "rgba(15, 23, 42, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(sX, sY, sW, sH, 14);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(15, 23, 42, 0.42)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(sX + 24, sY + sH / 2 - 1, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sX + 28, sY + sH / 2 + 3);
    ctx.lineTo(sX + 32, sY + sH / 2 + 7);
    ctx.stroke();

    ctx.fillStyle = "rgba(15, 23, 42, 0.44)";
    ctx.font = `400 15px -apple-system, BlinkMacSystemFont, "Inter", sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText("Search optics, refraction, dispersion...", sX + 42, sY + sH / 2);
  } else if (backdrop === "light") {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(15, 23, 42, 0.08)";
    const step = 28;
    for (let y = 14; y < h; y += step) {
      for (let x = 14; x < w; x += step) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    ctx.save();
    ctx.translate(w * 0.5, h * 0.48);
    ctx.rotate(-0.14);
    const ribGrad = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
    ribGrad.addColorStop(0, "#1D63FF");
    ribGrad.addColorStop(0.5, "#38BDF8");
    ribGrad.addColorStop(1, "#6366F1");
    ctx.fillStyle = ribGrad;
    ctx.beginPath();
    ctx.roundRect(-w * 0.48, -46, w * 0.96, 92, 46);
    ctx.fill();
    ctx.restore();

    const headSize = Math.max(44, Math.min(108, w * 0.095));
    ctx.fillStyle = "#0B0D12";
    ctx.font = `800 ${Math.round(headSize)}px -apple-system, BlinkMacSystemFont, "Inter", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LIQUID GLASS", w * 0.5, h * 0.46);

    const cards = [
      { kpi: "+420%", sub: "Refraction Clarity" },
      { kpi: "1.50 n", sub: "Crown Glass IOR" },
      { kpi: "120Hz", sub: "Zero-Rerender Loop" },
    ];
    const cw = Math.min(185, (w - 96) / 3);
    const gap = 18;
    const totalW = cw * 3 + gap * 2;
    const startX = (w - totalW) * 0.5;
    const cardY = h * 0.62;
    cards.forEach((c, i) => {
      const cx = startX + i * (cw + gap);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "rgba(15, 23, 42, 0.09)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(cx, cardY, cw, 82, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = i === 1 ? "#155EEF" : "#0B0D12";
      ctx.font = `700 26px -apple-system, BlinkMacSystemFont, "Inter", sans-serif`;
      ctx.textAlign = "left";
      ctx.fillText(c.kpi, cx + 18, cardY + 34);

      ctx.fillStyle = "#64748B";
      ctx.font = `500 12px -apple-system, BlinkMacSystemFont, "Inter", sans-serif`;
      ctx.fillText(c.sub, cx + 18, cardY + 60);
    });
  } else if (backdrop === "dark") {
    ctx.fillStyle = "#070B14";
    ctx.fillRect(0, 0, w, h);

    const orb1 = ctx.createRadialGradient(w * 0.28, h * 0.4, 10, w * 0.28, h * 0.4, w * 0.36);
    orb1.addColorStop(0, "rgba(29, 99, 255, 0.85)");
    orb1.addColorStop(0.5, "rgba(29, 99, 255, 0.24)");
    orb1.addColorStop(1, "rgba(7, 11, 20, 0)");
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, w, h);

    const orb2 = ctx.createRadialGradient(w * 0.72, h * 0.56, 10, w * 0.72, h * 0.56, w * 0.34);
    orb2.addColorStop(0, "rgba(56, 189, 248, 0.78)");
    orb2.addColorStop(0.5, "rgba(129, 140, 248, 0.28)");
    orb2.addColorStop(1, "rgba(7, 11, 20, 0)");
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h * 0.5 + i * 54);
      ctx.lineTo(w * 0.9, h * 0.5 + i * 54);
      ctx.stroke();
    }

    const headSize = Math.max(44, Math.min(104, w * 0.092));
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${Math.round(headSize)}px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("OBSIDIAN", w * 0.5, h * 0.43);

    ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
    ctx.font = `500 ${Math.round(Math.min(20, w * 0.022))}px -apple-system, BlinkMacSystemFont, "Inter", sans-serif`;
    ctx.fillText("Snell's Law Bezel Optics  •  7-Band Spectral Prism", w * 0.5, h * 0.56);
  } else {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);

    const cell = 36;
    ctx.strokeStyle = "rgba(15, 23, 42, 0.16)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += cell) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += cell) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }

    const colors = ["#0B0D12", "#155EEF", "#06B6D4", "#10B981", "#F59E0B", "#EF4444"];
    const barW = Math.min(540, w * 0.72);
    const barX = (w - barW) * 0.5;
    const barY = h * 0.34;
    colors.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.fillRect(barX + idx * (barW / colors.length), barY, barW / colors.length, 22);
    });

    const headSize = Math.max(40, Math.min(88, w * 0.08));
    ctx.fillStyle = "#0B0D12";
    ctx.font = `800 ${Math.round(headSize)}px -apple-system, BlinkMacSystemFont, "Inter", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("OPTICS 1.50", w * 0.5, h * 0.5);

    ctx.strokeStyle = "#155EEF";
    ctx.lineWidth = 2;
    [120, 180, 240].forEach((r) => {
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  ctx.restore();
}

function roundedBoxSDF2D(px, py, halfW, halfH, radius) {
  const qx = Math.abs(px) - (halfW - radius);
  const qy = Math.abs(py) - (halfH - radius);
  const outD = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inD = Math.min(Math.max(qx, qy), 0);
  return outD + inD - radius;
}

const VERT_SRC = `#version 300 es
in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D u_scene;
uniform vec2 u_res;
uniform float u_time;

uniform vec2 u_btnPos;
uniform vec2 u_btnSize;
uniform float u_radius;
uniform vec2 u_stretch;

uniform int u_mode;
uniform float u_refraction;
uniform float u_depth;
uniform float u_dispersion;
uniform float u_frost;
uniform float u_lightAngle;
uniform float u_lightInt;
uniform float u_splay;
uniform float u_sat;
uniform float u_overLight;
uniform float u_reduceTrans;
uniform float u_isLens;

uniform float u_dpr;
uniform float u_hover;
uniform float u_press;
uniform vec2 u_attrVec;
uniform float u_bulgeAmp;
uniform float u_twist;
uniform float u_clickGlow;
uniform float u_clickLight;
uniform float u_waveSpacing;
uniform float u_hasRipples;
uniform vec2 u_clickPos;
uniform vec4 u_ripples[3];

out vec4 outColor;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 rot2D(vec2 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
}

float safePow(float base, float expVal) {
  return base > 0.0001 ? pow(base, expVal) : 0.0;
}

float evalRippleHeight(vec2 fragPx) {
  if (u_hasRipples < 0.5) return 0.0;
  float wavelength = max(18.0, u_waveSpacing) * u_dpr;
  float k = 6.2831853 / wavelength;
  float envW = max(32.0 * u_dpr, wavelength * 1.18);
  float invTwoEnvSq = 0.5 / (envW * envW);
  float speed = 215.0 * u_dpr;

  float hSum = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 rp = u_ripples[i];
    if (rp.w > 0.003) {
      float rDist = length(fragPx - rp.xy);
      float delta = rDist - rp.z * speed;
      float onset = smoothstep(0.0, 0.085, rp.z);
      float spreadDecay = 1.0 / sqrt(1.0 + rDist / (wavelength * 1.8));
      float env = onset * exp(-delta * delta * invTwoEnvSq) * exp(-rp.z * 1.55) * spreadDecay * rp.w;
      hSum += cos(k * delta) * env;
    }
  }
  return hSum;
}

float glassSDF(vec2 fragPx, bool withRipples) {
  vec2 rel = fragPx - u_btnPos;
  vec2 q = rel / max(u_stretch, vec2(0.75));

  float maxHalf = max(u_btnSize.x, u_btnSize.y) * 0.5;
  float rLen = length(q);
  float radialNorm = clamp(rLen / max(maxHalf, 1.0), 0.0, 1.35);

  float waveBorder = withRipples ? (evalRippleHeight(fragPx) * 4.2 * u_dpr) : 0.0;

  float twistAng = u_twist * (0.38 + 0.62 * radialNorm);
  vec2 qt = rot2D(q, twistAng);
  float twistWarp = 0.0;
  if (abs(u_twist) > 0.0005) {
    float ang = atan(qt.y, qt.x);
    twistWarp = sin(2.0 * ang - u_twist * 7.5) * u_twist * 22.0 * u_dpr * smoothstep(0.14, 1.0, radialNorm);
  }

  float safeR = min(u_radius, min(u_btnSize.x, u_btnSize.y) * 0.5);
  float baseD = sdRoundedBox(qt, u_btnSize * 0.5, safeR);

  float attrLen = length(u_attrVec);
  float swell = 0.0;
  float tuck = 0.0;
  if (attrLen > 0.001 && u_bulgeAmp > 0.01) {
    vec2 radialDir = rLen > 0.001 ? (qt / rLen) : vec2(0.0, -1.0);
    vec2 attrUnit = u_attrVec / attrLen;
    float attrWeight = smoothstep(0.0, 0.55, attrLen);
    float dAlign = dot(radialDir, attrUnit);
    swell = safePow(dAlign, 2.1) * u_bulgeAmp * attrWeight;
    tuck = (1.0 - abs(dAlign)) * u_bulgeAmp * 0.16 * attrWeight;
  }

  return baseD - swell + tuck - waveBorder + twistWarp;
}

vec3 sampleScene(vec2 uv, float frostPx) {
  vec2 cUv = clamp(uv, vec2(0.001), vec2(0.999));
  if (frostPx < 0.15) {
    return texture(u_scene, cUv).rgb;
  }
  vec2 texel = frostPx / u_res;
  vec3 sum = texture(u_scene, cUv).rgb * 0.24;
  sum += texture(u_scene, clamp(cUv + vec2( texel.x,  0.0), 0.001, 0.999)).rgb * 0.11;
  sum += texture(u_scene, clamp(cUv + vec2(-texel.x,  0.0), 0.001, 0.999)).rgb * 0.11;
  sum += texture(u_scene, clamp(cUv + vec2( 0.0,  texel.y), 0.001, 0.999)).rgb * 0.11;
  sum += texture(u_scene, clamp(cUv + vec2( 0.0, -texel.y), 0.001, 0.999)).rgb * 0.11;
  sum += texture(u_scene, clamp(cUv + vec2( texel.x,  texel.y) * 0.72, 0.001, 0.999)).rgb * 0.08;
  sum += texture(u_scene, clamp(cUv + vec2(-texel.x,  texel.y) * 0.72, 0.001, 0.999)).rgb * 0.08;
  sum += texture(u_scene, clamp(cUv + vec2( texel.x, -texel.y) * 0.72, 0.001, 0.999)).rgb * 0.08;
  sum += texture(u_scene, clamp(cUv + vec2(-texel.x, -texel.y) * 0.72, 0.001, 0.999)).rgb * 0.08;
  return sum;
}

vec3 adjustSat(vec3 c, float s) {
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(vec3(luma), c, s);
}

void main() {
  vec2 fragPx = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec2 uv = fragPx / u_res;
  vec3 bg = texture(u_scene, uv).rgb;

  vec2 maxExtent = u_btnSize * 0.5 * max(u_stretch, vec2(1.0)) + vec2(64.0 * u_dpr);
  vec2 roughRel = abs(fragPx - u_btnPos);
  if (roughRel.x > maxExtent.x || roughRel.y > maxExtent.y) {
    outColor = vec4(bg, 1.0);
    return;
  }

  float d = glassSDF(fragPx, true);

  float shOffset = mix(10.0, 5.0, u_press) * (u_res.y / 650.0);
  float dShadow = glassSDF(fragPx - vec2(0.0, shOffset), false);
  float shadowMask = smoothstep(32.0, -4.0, dShadow) * smoothstep(-2.0, 4.0, d);
  vec3 col = bg * (1.0 - shadowMask * mix(0.11, 0.17, u_overLight));

  float aa = 1.35;
  float insideAlpha = 1.0 - smoothstep(-aa, aa, d);
  if (insideAlpha <= 0.001) {
    outColor = vec4(col, 1.0);
    return;
  }

  float distIn = max(-d, 0.0);
  float minHalf = min(u_btnSize.x, u_btnSize.y) * 0.5;
  float bezel = clamp(u_depth, 4.0, minHalf * 0.92);

  float eps = 1.25;
  vec2 grad = vec2(
    glassSDF(fragPx + vec2(eps, 0.0), true) - glassSDF(fragPx - vec2(eps, 0.0), true),
    glassSDF(fragPx + vec2(0.0, eps), true) - glassSDF(fragPx - vec2(0.0, eps), true)
  );
  vec2 n2 = normalize(grad + vec2(1e-5));

  float u = clamp(1.0 - distIn / bezel, 0.0, 1.0);
  float uSafe = min(u, 0.968);

  float slope = 0.0;
  if (u_mode == 0) {
    float u4 = safePow(uSafe, 4.0);
    slope = (uSafe * uSafe * uSafe) / pow(max(0.025, 1.0 - u4), 0.75);
  } else if (u_mode == 1) {
    slope = safePow(uSafe, 1.8) * 1.45;
  } else if (u_mode == 2) {
    float ang = atan(fragPx.y - u_btnPos.y, fragPx.x - u_btnPos.x);
    slope = safePow(uSafe, 1.55) * (1.2 + 0.35 * cos(ang * 2.0));
  } else {
    slope = safePow(uSafe, 1.15) * 1.95;
  }

  vec2 rippleN = vec2(0.0);
  float rippleCrest = 0.0;
  float rippleRimHit = 0.0;
  if (u_hasRipples > 0.5) {
    float wavelength = max(18.0, u_waveSpacing) * u_dpr;
    float k = 6.2831853 / wavelength;
    float envW = max(32.0 * u_dpr, wavelength * 1.18);
    float invTwoEnvSq = 0.5 / (envW * envW);
    float invKEnvSq = 1.0 / (k * envW * envW);
    float speed = 215.0 * u_dpr;

    for (int i = 0; i < 3; i++) {
      vec4 rp = u_ripples[i];
      if (rp.w > 0.003) {
        vec2 rVec = fragPx - rp.xy;
        float rDist = length(rVec);
        float delta = rDist - rp.z * speed;

        float onset = smoothstep(0.0, 0.085, rp.z);
        float centerFade = smoothstep(0.0, wavelength * 0.32, rDist);
        float spreadDecay = 1.0 / sqrt(1.0 + rDist / (wavelength * 1.8));
        float env = onset * exp(-delta * delta * invTwoEnvSq) * exp(-rp.z * 1.55) * spreadDecay * rp.w;

        float phase = k * delta;
        float cPhase = cos(phase);
        float sPhase = sin(phase);

        float slopeRad = (-sPhase - delta * invKEnvSq * cPhase) * env * centerFade;
        vec2 radDir = rVec / max(rDist, 1.0);
        vec2 tanDir = vec2(-radDir.y, radDir.x);

        rippleN += radDir * (slopeRad * 0.62) + tanDir * (cPhase * env * centerFade * 0.10);
        float crest = smoothstep(0.15, 1.0, cPhase) * env;
        rippleCrest += crest * 0.72 + abs(slopeRad) * 0.20;
        rippleRimHit += env * smoothstep(0.68, 0.98, u) * (0.45 + 0.55 * cPhase);
      }
    }
  }

  float theta1 = atan(slope * (0.48 + u_refraction * 0.65));
  float sinT2 = clamp(sin(theta1) / 1.50, -0.98, 0.98);
  float theta2 = asin(sinT2);
  float deflect = tan(theta1 - theta2);

  float lensMag = u_isLens * (0.045 * u_refraction) * (1.0 - u * u);
  vec2 centerOffset = -(fragPx - u_btnPos) * lensMag;

  float refractScale = bezel * (1.45 * u_refraction) * (1.0 - u_reduceTrans * 0.72);
  vec2 baseDisp = -n2 * (deflect * refractScale) + centerOffset + rippleN * (38.0 * u_dpr);

  float frostPx = (u_frost * 14.0 + u_reduceTrans * 6.0) * u_dpr;

  float dispAmt = u_dispersion * (1.0 - u_reduceTrans) * max(smoothstep(0.16, 0.96, u), rippleCrest * 0.55);
  vec3 refracted;
  if (dispAmt > 0.004) {
    float spread = dispAmt * 0.34;
    vec3 w0 = vec3(0.40, 0.00, 0.00);
    vec3 w1 = vec3(0.34, 0.14, 0.00);
    vec3 w2 = vec3(0.18, 0.34, 0.00);
    vec3 w3 = vec3(0.00, 0.36, 0.10);
    vec3 w4 = vec3(0.00, 0.16, 0.30);
    vec3 w5 = vec3(0.00, 0.00, 0.38);
    vec3 w6 = vec3(0.08, 0.00, 0.22);

    vec3 acc = vec3(0.0);
    acc += sampleScene((fragPx + baseDisp * (1.0 + spread * 1.00)) / u_res, frostPx) * w0;
    acc += sampleScene((fragPx + baseDisp * (1.0 + spread * 0.66)) / u_res, frostPx) * w1;
    acc += sampleScene((fragPx + baseDisp * (1.0 + spread * 0.33)) / u_res, frostPx) * w2;
    acc += sampleScene((fragPx + baseDisp) / u_res, frostPx) * w3;
    acc += sampleScene((fragPx + baseDisp * (1.0 - spread * 0.33)) / u_res, frostPx) * w4;
    acc += sampleScene((fragPx + baseDisp * (1.0 - spread * 0.66)) / u_res, frostPx) * w5;
    acc += sampleScene((fragPx + baseDisp * (1.0 - spread * 1.00)) / u_res, frostPx) * w6;
    refracted = acc;
  } else {
    refracted = sampleScene((fragPx + baseDisp) / u_res, frostPx);
  }

  refracted = adjustSat(refracted, mix(u_sat, 1.05, u_reduceTrans));

  float frostTint = u_frost * 0.22 + u_reduceTrans * 0.62;
  refracted = mix(refracted, vec3(0.97, 0.98, 1.0), frostTint * (1.0 - u_overLight * 0.25));

  float darkRimBand = smoothstep(0.62, 0.97, u) * (1.0 - smoothstep(0.95, 1.0, u));
  refracted *= (1.0 - darkRimBand * mix(0.05, 0.16, u_overLight));

  float nz = sqrt(max(0.04, 1.0 - min(0.95, safePow(uSafe, 2.2) * 0.92)));
  vec3 N = normalize(vec3(n2 * safePow(uSafe, 1.15) * 0.9 + rippleN * 0.72, nz));

  vec2 baseLight = vec2(cos(u_lightAngle), sin(u_lightAngle));
  vec2 light2D = normalize(baseLight + u_attrVec * (u_hover * 0.30));
  vec3 L = normalize(vec3(light2D, 0.55));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);

  float specPower = mix(52.0, 12.0, u_splay);
  float rimCatchPrimary = safePow(dot(n2, light2D), mix(5.5, 1.8, u_splay));
  float rimCatchBounce = safePow(dot(n2, -light2D), mix(6.5, 2.2, u_splay)) * 0.52;
  float rimBand = smoothstep(0.70, 0.96, u);
  float specularRim = (rimCatchPrimary + rimCatchBounce) * rimBand * u_lightInt;

  float blinn = safePow(dot(N, H), specPower) * (0.28 + u_splay * 0.32) * u_lightInt;
  float fresnel = safePow(1.0 - max(dot(N, V), 0.0), 3.2) * (0.35 + u_lightInt * 0.35);

  vec2 normLocal = (fragPx - u_btnPos) / max(u_btnSize * 0.5, vec2(1.0));
  float linearHoverSheen = smoothstep(-0.2, 1.05, dot(normLocal, u_attrVec)) * u_hover * length(u_attrVec) * 0.11;

  float hairline = smoothstep(2.6, 0.3, distIn) * (0.38 + 0.52 * max(dot(n2, light2D), 0.0)) * u_lightInt;

  float clickDist = length(fragPx - u_clickPos) / max(minHalf * 1.45, 1.0);
  float clickCore = exp(-clickDist * clickDist * 1.8) * u_clickGlow;
  float clickHalo = exp(-clickDist * 1.35) * u_clickGlow;
  vec3 glowTint = mix(vec3(0.26, 0.60, 1.0), vec3(0.45, 0.84, 1.0), clickCore);
  vec3 glowCoreCol = mix(glowTint, vec3(1.0, 1.0, 1.0), 0.62);

  vec3 glassCol = refracted;
  glassCol += vec3(1.0, 0.995, 0.985) * (specularRim * 0.82 + blinn * 0.65 + hairline * 0.72 + linearHoverSheen);
  glassCol += vec3(0.92, 0.96, 1.0) * (fresnel * 0.42);

  glassCol += glowCoreCol * (clickCore * 0.34 + clickHalo * 0.14) * u_clickLight;
  glassCol += mix(vec3(0.72, 0.90, 1.0), vec3(1.0), 0.55) * (rippleCrest * 0.28 + rippleRimHit * 0.38) * u_clickLight;
  glassCol += glowTint * (smoothstep(0.68, 0.99, u) * u_clickGlow * 0.42 * u_clickLight);

  glassCol += vec3(0.86, 0.93, 1.0) * (u_press * 0.08 * u_clickLight * (1.0 - u * 0.4));

  outColor = vec4(mix(col, glassCol, insideAlpha), 1.0);
}
`;

function LiquidGlassWebGLStage({ stageRef, backdrop, shape, config, resetSignal }) {
  const canvasRef = useRef(null);
  const labelRef = useRef(null);
  const configRef = useRef(config);
  const shapeRef = useRef(shape);
  const backdropRef = useRef(backdrop);
  const wakeRef = useRef(() => {});
  const [glError, setGlError] = useState(null);
  const [glEpoch, setGlEpoch] = useState(0);

  configRef.current = config;
  shapeRef.current = shape;
  backdropRef.current = backdrop;

  const sceneDirtyRef = useRef(true);
  useEffect(() => {
    sceneDirtyRef.current = true;
    wakeRef.current();
  }, [backdrop]);

  const physRef = useRef({
    baseX: 0, baseY: 0, curX: 0, curY: 0, velX: 0, velY: 0,
    curW: SHAPE_SPECS[shape].width, curH: SHAPE_SPECS[shape].height, curR: SHAPE_SPECS[shape].radius,
    velW: 0, velH: 0, velR: 0, scaleX: 1, scaleY: 1,
    hover: 0, press: 0, attrVecX: 0, attrVecY: 0, bulgeAmp: 0,
    twist: 0, twistVel: 0, twistFlip: 1, clickGlow: 0, clickOffX: 0, clickOffY: 0,
    pointerInside: false, pointerX: 0, pointerY: 0, dragging: false, dragOffX: 0, dragOffY: 0,
    ripples: [
      { x: 0, y: 0, age: 10, strength: 0 },
      { x: 0, y: 0, age: 10, strength: 0 },
      { x: 0, y: 0, age: 10, strength: 0 },
    ],
    rippleIdx: 0,
  });

  useEffect(() => {
    physRef.current.baseX = 0;
    physRef.current.baseY = 0;
    wakeRef.current();
  }, [resetSignal]);

  useEffect(() => {
    wakeRef.current();
  }, [config, shape]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    let gl = null, prog = null, vShader = null, fShader = null, vbo = null, tex = null;
    let rafId = 0, resizeRafId = 0, resizeObs = null, running = false, contextLost = false;
    let lastT = performance.now();
    const rippleArr = new Float32Array(12);
    const modeMap = { shader: 0, standard: 1, polar: 2, prominent: 3 };
    const cleanupListeners = [];

    try {
      gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
      if (!gl) {
        setGlError("WebGL2 is unavailable in this browser or device context.");
        return;
      }

      const compileShader = (type, src) => {
        const sh = gl.createShader(type);
        if (!sh) throw new Error("Failed to allocate WebGL2 shader.");
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          const log = gl.getShaderInfoLog(sh) || "Shader compile failed";
          gl.deleteShader(sh);
          throw new Error(log);
        }
        return sh;
      };

      vShader = compileShader(gl.VERTEX_SHADER, VERT_SRC);
      fShader = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);

      prog = gl.createProgram();
      if (!prog) throw new Error("Failed to allocate WebGL2 program.");
      gl.attachShader(prog, vShader);
      gl.attachShader(prog, fShader);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog) || "Program link failed");
      }

      gl.useProgram(prog);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

      vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, "a_pos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(prog, "u_scene"), 0);

      const uLocs = {
        res: gl.getUniformLocation(prog, "u_res"),
        time: gl.getUniformLocation(prog, "u_time"),
        btnPos: gl.getUniformLocation(prog, "u_btnPos"),
        btnSize: gl.getUniformLocation(prog, "u_btnSize"),
        radius: gl.getUniformLocation(prog, "u_radius"),
        stretch: gl.getUniformLocation(prog, "u_stretch"),
        mode: gl.getUniformLocation(prog, "u_mode"),
        refraction: gl.getUniformLocation(prog, "u_refraction"),
        depth: gl.getUniformLocation(prog, "u_depth"),
        dispersion: gl.getUniformLocation(prog, "u_dispersion"),
        frost: gl.getUniformLocation(prog, "u_frost"),
        lightAngle: gl.getUniformLocation(prog, "u_lightAngle"),
        lightInt: gl.getUniformLocation(prog, "u_lightInt"),
        splay: gl.getUniformLocation(prog, "u_splay"),
        sat: gl.getUniformLocation(prog, "u_sat"),
        overLight: gl.getUniformLocation(prog, "u_overLight"),
        reduceTrans: gl.getUniformLocation(prog, "u_reduceTrans"),
        isLens: gl.getUniformLocation(prog, "u_isLens"),
        dpr: gl.getUniformLocation(prog, "u_dpr"),
        hover: gl.getUniformLocation(prog, "u_hover"),
        press: gl.getUniformLocation(prog, "u_press"),
        attrVec: gl.getUniformLocation(prog, "u_attrVec"),
        bulgeAmp: gl.getUniformLocation(prog, "u_bulgeAmp"),
        twist: gl.getUniformLocation(prog, "u_twist"),
        clickGlow: gl.getUniformLocation(prog, "u_clickGlow"),
        clickLight: gl.getUniformLocation(prog, "u_clickLight"),
        waveSpacing: gl.getUniformLocation(prog, "u_waveSpacing"),
        hasRipples: gl.getUniformLocation(prog, "u_hasRipples"),
        clickPos: gl.getUniformLocation(prog, "u_clickPos"),
        ripples: gl.getUniformLocation(prog, "u_ripples") || gl.getUniformLocation(prog, "u_ripples[0]"),
      };

      const offscreen = document.createElement("canvas");
      const offCtx = offscreen.getContext("2d");
      let cssW = 0, cssH = 0, dpr = 0;
      let stageRect = stage.getBoundingClientRect();

      const updateRect = () => { stageRect = stage.getBoundingClientRect(); };

      const clampPositionToBounds = () => {
        const p = physRef.current;
        const shp = SHAPE_SPECS[shapeRef.current] || SHAPE_SPECS.lens;
        const marginX = Math.max(0, cssW * 0.5 - shp.width * 0.35);
        const marginY = Math.max(0, cssH * 0.5 - shp.height * 0.35);
        p.baseX = Math.max(-marginX, Math.min(marginX, p.baseX));
        p.baseY = Math.max(-marginY, Math.min(marginY, p.baseY));
      };

      const wake = () => {
        if (contextLost || running) return;
        running = true;
        lastT = performance.now();
        rafId = requestAnimationFrame(render);
      };
      wakeRef.current = wake;

      const syncSize = () => {
        const nextW = Math.max(1, stage.clientWidth);
        const nextH = Math.max(1, stage.clientHeight);
        const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
        updateRect();
        if (nextW === cssW && nextH === cssH && nextDpr === dpr && canvas.width > 0) return;
        cssW = nextW; cssH = nextH; dpr = nextDpr;
        canvas.width = Math.max(1, Math.round(cssW * dpr));
        canvas.height = Math.max(1, Math.round(cssH * dpr));
        offscreen.width = canvas.width;
        offscreen.height = canvas.height;
        gl.viewport(0, 0, canvas.width, canvas.height);
        clampPositionToBounds();
        sceneDirtyRef.current = true;
        wake();
      };

      const scheduleSyncSize = () => {
        if (resizeRafId) return;
        resizeRafId = requestAnimationFrame(() => { resizeRafId = 0; syncSize(); });
      };

      syncSize();
      if (typeof ResizeObserver !== "undefined") {
        resizeObs = new ResizeObserver(scheduleSyncSize);
        resizeObs.observe(stage);
      }

      const onContextLost = (e) => { e.preventDefault(); contextLost = true; running = false; cancelAnimationFrame(rafId); };
      const onContextRestored = () => { contextLost = false; sceneDirtyRef.current = true; setGlEpoch((n) => n + 1); };
      canvas.addEventListener("webglcontextlost", onContextLost);
      canvas.addEventListener("webglcontextrestored", onContextRestored);
      window.addEventListener("scroll", updateRect, { passive: true });
      window.addEventListener("resize", scheduleSyncSize, { passive: true });

      const triggerRipple = (xCss, yCss, strength = 1.0) => {
        const p = physRef.current;
        const slot = p.ripples[p.rippleIdx % 3];
        slot.x = xCss; slot.y = yCss; slot.age = 0; slot.strength = strength;
        p.rippleIdx = (p.rippleIdx + 1) % 3;
      };

      const onDown = (e) => {
        updateRect();
        const x = e.clientX - stageRect.left;
        const y = e.clientY - stageRect.top;
        const p = physRef.current;
        const cx = cssW * 0.5 + p.curX;
        const cy = cssH * 0.5 + p.curY;
        const safeR = Math.min(p.curR, Math.min(p.curW, p.curH) * 0.5);
        if (roundedBoxSDF2D(x - cx, y - cy, p.curW * 0.5, p.curH * 0.5, safeR) <= 14) {
          p.dragging = true; p.press = 1;
          p.dragOffX = x - cx; p.dragOffY = y - cy;
          p.clickOffX = x - cx; p.clickOffY = y - cy;
          p.clickGlow = 1.0;

          const rStr = configRef.current.rippleStrength;
          const clickDistC = Math.hypot(x - cx, y - cy);
          const sideSign = clickDistC < 18 ? (p.twistFlip = -p.twistFlip) : x - cx - (y - cy) * 0.35 >= 0 ? 1 : -1;
          p.twistVel += sideSign * 1.25 * rStr;
          if (rStr > 0.001) triggerRipple(x, y, 1.15 * rStr);
          stage.setPointerCapture?.(e.pointerId);
          wake();
        }
      };

      const onMove = (e) => {
        const x = e.clientX - stageRect.left;
        const y = e.clientY - stageRect.top;
        const p = physRef.current;
        p.pointerInside = true;
        p.pointerX = x; p.pointerY = y;
        if (p.dragging) {
          const marginX = Math.max(0, cssW * 0.5 - p.curW * 0.35);
          const marginY = Math.max(0, cssH * 0.5 - p.curH * 0.35);
          p.baseX = Math.max(-marginX, Math.min(marginX, x - p.dragOffX - cssW * 0.5));
          p.baseY = Math.max(-marginY, Math.min(marginY, y - p.dragOffY - cssH * 0.5));
        }
        wake();
      };

      const onUp = (e) => {
        if (physRef.current.dragging) {
          physRef.current.dragging = false;
          stage.releasePointerCapture?.(e.pointerId);
          wake();
        }
      };

      const onLeave = () => { physRef.current.pointerInside = false; physRef.current.dragging = false; wake(); };

      stage.addEventListener("pointerdown", onDown);
      stage.addEventListener("pointermove", onMove, { passive: true });
      stage.addEventListener("pointerup", onUp);
      stage.addEventListener("pointercancel", onUp);
      stage.addEventListener("pointerleave", onLeave, { passive: true });
      cleanupListeners.push(() => {
        stage.removeEventListener("pointerdown", onDown);
        stage.removeEventListener("pointermove", onMove);
        stage.removeEventListener("pointerup", onUp);
        stage.removeEventListener("pointercancel", onUp);
        stage.removeEventListener("pointerleave", onLeave);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        canvas.removeEventListener("webglcontextrestored", onContextRestored);
        window.removeEventListener("scroll", updateRect);
        window.removeEventListener("resize", scheduleSyncSize);
      });

      function render(now) {
        if (contextLost) { running = false; return; }
        const dt = Math.min(Math.max((now - lastT) / 1000, 0.001), 0.032);
        lastT = now;

        const cfg = configRef.current;
        const shp = SHAPE_SPECS[shapeRef.current] || SHAPE_SPECS.lens;
        const p = physRef.current;

        if (sceneDirtyRef.current && offCtx && offscreen.width > 0 && offscreen.height > 0) {
          offCtx.save();
          offCtx.scale(dpr, dpr);
          drawSceneToCanvas(offCtx, cssW, cssH, backdropRef.current);
          offCtx.restore();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, offscreen);
          sceneDirtyRef.current = false;
        }

        const sizeK = 240, sizeD = 23;
        p.velW += ((shp.width - p.curW) * sizeK - p.velW * sizeD) * dt;
        p.velH += ((shp.height - p.curH) * sizeK - p.velH * sizeD) * dt;
        p.velR += ((shp.radius - p.curR) * sizeK - p.velR * sizeD) * dt;
        p.curW = Math.max(36, p.curW + p.velW * dt);
        p.curH = Math.max(36, p.curH + p.velH * dt);
        p.curR = Math.max(0, Math.min(p.curR + p.velR * dt, Math.min(p.curW, p.curH) * 0.5));

        const restCx = cssW * 0.5 + p.baseX;
        const restCy = cssH * 0.5 + p.baseY;
        const dx = p.pointerX - restCx;
        const dy = p.pointerY - restCy;
        const centerDist = Math.hypot(dx, dy);
        const edgeDist = roundedBoxSDF2D(dx, dy, p.curW * 0.5, p.curH * 0.5, p.curR);

        const proxRadius = 115;
        let prox = 0;
        if (p.pointerInside && !p.dragging && edgeDist < proxRadius) {
          const t = Math.max(0, 1 - Math.max(0, edgeDist) / proxRadius);
          prox = t * t * (3 - 2 * t);
        }

        const mag = cfg.magnetism;
        let targetX = p.baseX, targetY = p.baseY;
        let targetScaleX = 1.0, targetScaleY = 1.0;
        let targetBulge = 0.0, targetAttrX = 0.0, targetAttrY = 0.0;
        const refR = Math.max(54, Math.min(p.curW, p.curH) * 0.55);

        if (prox > 0.001 && centerDist > 0.5) {
          const denom = Math.hypot(centerDist, refR);
          const dirX = dx / centerDist;
          const dirY = dy / centerDist;
          targetAttrX = (dx / denom) * prox;
          targetAttrY = (dy / denom) * prox;

          const pullDist = Math.tanh(centerDist / 90) * (14 * mag) * prox;
          targetX = p.baseX + dirX * pullDist;
          targetY = p.baseY + dirY * pullDist;

          const stretchAmt = Math.min(centerDist / 260, 1) * cfg.elasticity * prox;
          const absNX = Math.abs(dx) / denom;
          const absNY = Math.abs(dy) / denom;
          targetScaleX = Math.max(0.88, 1 + absNX * stretchAmt * 0.14 - absNY * stretchAmt * 0.07);
          targetScaleY = Math.max(0.88, 1 + absNY * stretchAmt * 0.14 - absNX * stretchAmt * 0.07);

          const rimBandProx = edgeDist > -32 && edgeDist < 85 ? 1 : 0.45;
          targetBulge = 5.2 * mag * prox * rimBandProx;
        }

        const dirLerp = 1 - Math.exp(-7.5 * dt);
        p.attrVecX += (targetAttrX - p.attrVecX) * dirLerp;
        p.attrVecY += (targetAttrY - p.attrVecY) * dirLerp;

        const stiffness = p.dragging ? 420 : 185;
        const damping = p.dragging ? 34 : 18;
        p.velX += ((targetX - p.curX) * stiffness - p.velX * damping) * dt;
        p.velY += ((targetY - p.curY) * stiffness - p.velY * damping) * dt;
        p.curX += p.velX * dt; p.curY += p.velY * dt;

        p.twistVel += (-p.twist * 145 - p.twistVel * 10.5) * dt;
        p.twist += p.twistVel * dt;

        const minHoldGlow = p.dragging ? 0.28 : 0.0;
        p.clickGlow = Math.max(minHoldGlow, p.clickGlow * Math.exp(-2.8 * dt));

        const pressScale = p.dragging ? 0.97 : 1.0;
        const targetHover = prox > 0.02 || p.dragging ? prox : 0;
        p.scaleX += (targetScaleX * pressScale - p.scaleX) * (1 - Math.exp(-13 * dt));
        p.scaleY += (targetScaleY * pressScale - p.scaleY) * (1 - Math.exp(-13 * dt));
        p.hover += (targetHover - p.hover) * (1 - Math.exp(-10 * dt));
        p.press += ((p.dragging ? 1 : 0) - p.press) * (1 - Math.exp(-16 * dt));
        p.bulgeAmp += (targetBulge - p.bulgeAmp) * (1 - Math.exp(-12 * dt));

        let hasActiveRipple = false;
        for (let i = 0; i < 3; i++) {
          const rp = p.ripples[i];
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

        if (labelRef.current) {
          const labelDeg = (p.twist * 20).toFixed(2);
          labelRef.current.style.transform = `translate3d(${p.curX.toFixed(2)}px, ${p.curY.toFixed(2)}px, 0) rotate(${labelDeg}deg) scale(${p.scaleX.toFixed(4)}, ${p.scaleY.toFixed(4)})`;
          labelRef.current.style.width = `${p.curW.toFixed(1)}px`;
          labelRef.current.style.height = `${p.curH.toFixed(1)}px`;
          labelRef.current.style.cursor = p.dragging ? "grabbing" : "grab";
        }

        gl.useProgram(prog);
        gl.uniform2f(uLocs.res, canvas.width, canvas.height);
        gl.uniform1f(uLocs.time, now * 0.001);
        gl.uniform2f(uLocs.btnPos, (cssW * 0.5 + p.curX) * dpr, (cssH * 0.5 + p.curY) * dpr);
        gl.uniform2f(uLocs.btnSize, p.curW * dpr, p.curH * dpr);
        gl.uniform1f(uLocs.radius, p.curR * dpr);
        gl.uniform2f(uLocs.stretch, p.scaleX, p.scaleY);
        gl.uniform1i(uLocs.mode, modeMap[cfg.mode] ?? 0);
        gl.uniform1f(uLocs.refraction, cfg.refraction);
        gl.uniform1f(uLocs.depth, cfg.depth * dpr);
        gl.uniform1f(uLocs.dispersion, cfg.dispersion);
        gl.uniform1f(uLocs.frost, cfg.frost);
        gl.uniform1f(uLocs.lightAngle, (cfg.lightAngle * Math.PI) / 180);
        gl.uniform1f(uLocs.lightInt, cfg.lightIntensity);
        gl.uniform1f(uLocs.splay, cfg.splay);
        gl.uniform1f(uLocs.sat, cfg.saturation / 100);
        gl.uniform1f(uLocs.overLight, cfg.overLight ? 1.0 : 0.0);
        gl.uniform1f(uLocs.reduceTrans, cfg.reduceTransparency ? 1.0 : 0.0);
        gl.uniform1f(uLocs.isLens, shapeRef.current === "lens" ? 1.0 : 0.0);
        gl.uniform1f(uLocs.dpr, dpr);
        gl.uniform1f(uLocs.hover, p.hover);
        gl.uniform1f(uLocs.press, p.press);
        gl.uniform2f(uLocs.attrVec, p.attrVecX, p.attrVecY);
        gl.uniform1f(uLocs.bulgeAmp, p.bulgeAmp * dpr);
        gl.uniform1f(uLocs.twist, p.twist);
        gl.uniform1f(uLocs.clickGlow, p.clickGlow);
        gl.uniform1f(uLocs.clickLight, cfg.clickGlowIntensity);
        gl.uniform1f(uLocs.waveSpacing, cfg.rippleWaveSpacing);
        gl.uniform1f(uLocs.hasRipples, hasActiveRipple ? 1.0 : 0.0);
        gl.uniform2f(uLocs.clickPos, (cssW * 0.5 + p.curX + p.clickOffX) * dpr, (cssH * 0.5 + p.curY + p.clickOffY) * dpr);
        if (uLocs.ripples) gl.uniform4fv(uLocs.ripples, rippleArr);

        gl.drawArrays(gl.TRIANGLES, 0, 6);

        const settled =
          !sceneDirtyRef.current && !p.dragging && !hasActiveRipple &&
          Math.abs(targetX - p.curX) < 0.03 && Math.abs(targetY - p.curY) < 0.03 &&
          Math.abs(p.velX) < 0.03 && Math.abs(p.velY) < 0.03 &&
          Math.abs(shp.width - p.curW) < 0.04 && Math.abs(shp.height - p.curH) < 0.04 &&
          Math.abs(shp.radius - p.curR) < 0.04 &&
          Math.abs(p.velW) < 0.05 && Math.abs(p.velH) < 0.05 && Math.abs(p.velR) < 0.05 &&
          Math.abs(targetScaleX * pressScale - p.scaleX) < 0.0005 &&
          Math.abs(targetScaleY * pressScale - p.scaleY) < 0.0005 &&
          Math.abs(targetAttrX - p.attrVecX) < 0.001 && Math.abs(targetAttrY - p.attrVecY) < 0.001 &&
          Math.abs(targetBulge - p.bulgeAmp) < 0.02 &&
          Math.abs(p.twist) < 0.0004 && Math.abs(p.twistVel) < 0.001 &&
          Math.abs(p.clickGlow - minHoldGlow) < 0.002 &&
          Math.abs(p.hover - targetHover) < 0.002 &&
          Math.abs(p.press - (p.dragging ? 1 : 0)) < 0.002;

        if (settled) running = false;
        else rafId = requestAnimationFrame(render);
      }

      setGlError(null);
      wake();
    } catch (err) {
      setGlError(err instanceof Error ? err.message : "WebGL2 initialization error");
    }

    return () => {
      running = false;
      wakeRef.current = () => {};
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRafId);
      resizeObs?.disconnect();
      cleanupListeners.forEach((fn) => fn());
      if (gl) {
        if (tex) gl.deleteTexture(tex);
        if (vbo) gl.deleteBuffer(vbo);
        if (prog) gl.deleteProgram(prog);
        if (vShader) gl.deleteShader(vShader);
        if (fShader) gl.deleteShader(fShader);
      }
    };
  }, [stageRef, glEpoch]);

  const isDarkBg = backdrop === "dark";
  const textColor = isDarkBg && !config.reduceTransparency ? "text-white" : "text-[#0B0D12]";

  return (
    <div className="relative w-full h-full select-none overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full touch-none" style={{ cursor: "default" }} />
      {glError && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 p-6 text-center">
          <div className="max-w-md rounded-2xl border border-white/15 bg-slate-900/90 p-5 text-white shadow-2xl">
            <p className="text-sm font-semibold text-amber-300">WebGL2 Error</p>
            <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{glError}</p>
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div ref={labelRef} className="flex items-center justify-center rounded-full" style={{ willChange: "transform" }}>
          {shape === "pill" && (
            <div className={`flex items-center gap-2.5 font-semibold tracking-tight text-[15px] ${textColor}`}>
              <Sparkles className="w-4 h-4 opacity-80" />
              <span>Liquid Glass</span>
            </div>
          )}
          {shape === "orb" && <Sparkles className={`w-6 h-6 ${textColor}`} />}
        </div>
      </div>
    </div>
  );
}

function ParamSlider({ label, value, min, max, step, unit = "", onChange }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-mono text-slate-500 tabular-nums">
          {typeof value === "number" ? value.toFixed(step < 1 ? 2 : 0) : value}
          {unit}
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 accent-[#155EEF] cursor-pointer rounded-full bg-slate-200"
      />
    </div>
  );
}

export default function App() {
  const stageRef = useRef(null);
  const [shape, setShape] = useState("lens");
  const [backdrop, setBackdrop] = useState("hero");
  const [activePreset, setActivePreset] = useState("crystal");
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const [config, setConfig] = useState({
    mode: "shader",
    refraction: MATERIAL_PRESETS.crystal.refraction,
    depth: MATERIAL_PRESETS.crystal.depth,
    dispersion: MATERIAL_PRESETS.crystal.dispersion,
    frost: MATERIAL_PRESETS.crystal.frost,
    lightAngle: MATERIAL_PRESETS.crystal.lightAngle,
    lightIntensity: MATERIAL_PRESETS.crystal.lightIntensity,
    splay: MATERIAL_PRESETS.crystal.splay,
    saturation: MATERIAL_PRESETS.crystal.saturation,
    elasticity: 0.45,
    magnetism: 0.65,
    rippleStrength: 1.0,
    rippleWaveSpacing: 52,
    clickGlowIntensity: 1.0,
    overLight: MATERIAL_PRESETS.crystal.overLight,
    reduceTransparency: MATERIAL_PRESETS.crystal.reduceTransparency,
  });

  const applyPreset = useCallback((key) => {
    const p = MATERIAL_PRESETS[key];
    if (!p) return;
    setActivePreset(key);
    setConfig((prev) => ({
      ...prev,
      refraction: p.refraction,
      depth: p.depth,
      dispersion: p.dispersion,
      frost: p.frost,
      lightAngle: p.lightAngle,
      lightIntensity: p.lightIntensity,
      splay: p.splay,
      saturation: p.saturation,
      overLight: p.overLight,
      reduceTransparency: p.reduceTransparency,
    }));
  }, []);

  const updateCfg = useCallback((key, value) => {
    setActivePreset("custom");
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleCopyJSX = useCallback(() => {
    const shp = SHAPE_SPECS[shape];
    const dispScale = Math.round(config.refraction * 70);
    const jsx = `<LiquidGlass
  mode="${config.mode}"
  displacementScale={${dispScale}}
  blurAmount={${config.frost.toFixed(2)}}
  saturation={${Math.round(config.saturation)}}
  aberrationIntensity={${(config.dispersion * 3).toFixed(2)}}
  elasticity={${config.elasticity.toFixed(2)}}
  rippleStrength={${config.rippleStrength.toFixed(2)}}
  rippleWaveSpacing={${Math.round(config.rippleWaveSpacing)}}
  clickLightIntensity={${config.clickGlowIntensity.toFixed(2)}}
  cornerRadius={${shp.radius}}
  overLight={${config.overLight}}
>
  ${shape === "lens" ? "{/* Crystal Lens */}" : "<span>Liquid Glass</span>"}
</LiquidGlass>`;

    const fallbackCopy = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = jsx;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {}
    };

    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(jsx).catch(fallbackCopy);
    else fallbackCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }, [config, shape]);

  return (
    <div className="relative w-full h-screen min-h-[560px] overflow-hidden bg-[#FAFAF7] font-sans antialiased">
      <div ref={stageRef} className="relative w-full h-full">
        <LiquidGlassWebGLStage
          stageRef={stageRef}
          backdrop={backdrop}
          shape={shape}
          config={config}
          resetSignal={resetSignal}
        />
      </div>

      <div className="pointer-events-none fixed top-4 left-4 z-20 hidden sm:flex items-center gap-2 rounded-full border border-slate-900/10 bg-white/75 px-3 py-1.5 text-[11px] font-medium text-slate-700 backdrop-blur-md shadow-sm">
        <Move className="w-3.5 h-3.5 text-[#155EEF]" />
        <span>Drag glass over text • Click for ripple &amp; glow • Hover near rim</span>
      </div>

      {inspectorOpen && (
        <aside className="fixed top-4 right-4 bottom-24 z-30 w-[300px] max-w-[calc(100vw-2rem)] flex flex-col rounded-3xl border border-slate-900/10 bg-white/88 backdrop-blur-xl shadow-[0_20px_50px_-14px_rgba(15,23,42,0.2)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-900/8 px-4 py-3">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Optical &amp; rdev Props
              </h2>
              <p className="text-[11px] text-slate-500">
                7 Figma Glass controls + live refraction
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInspectorOpen(false)}
              className="p-1.5 rounded-full text-slate-500 hover:bg-slate-900/5 hover:text-slate-900 transition"
              aria-label="Close inspector"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4">
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Material Presets
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {Object.entries(MATERIAL_PRESETS).map(([key, p]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyPreset(key)}
                    className={`rounded-xl px-2.5 py-2 text-left text-[11px] font-medium transition border ${
                      activePreset === key
                        ? "border-[#155EEF] bg-[#155EEF]/10 text-[#155EEF]"
                        : "border-slate-200/80 bg-white/70 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                rdev Refraction Mode
              </div>
              <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
                {RDEV_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateCfg("mode", m.id)}
                    className={`rounded-lg py-1.5 text-[11px] font-medium transition ${
                      config.mode === m.id
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                7 Figma Glass Controls
              </div>
              <ParamSlider label="Refraction" value={config.refraction} min={0} max={1} step={0.01} onChange={(v) => updateCfg("refraction", v)} />
              <ParamSlider label="Depth (Bezel)" value={config.depth} min={4} max={48} step={1} unit="px" onChange={(v) => updateCfg("depth", v)} />
              <ParamSlider label="Dispersion (7-Band Prism)" value={config.dispersion} min={0} max={1} step={0.01} onChange={(v) => updateCfg("dispersion", v)} />
              <ParamSlider label="Frost (Blur)" value={config.frost} min={0} max={1} step={0.01} onChange={(v) => updateCfg("frost", v)} />
              <ParamSlider label="Light Angle" value={config.lightAngle} min={0} max={360} step={1} unit="°" onChange={(v) => updateCfg("lightAngle", v)} />
              <ParamSlider label="Light Intensity" value={config.lightIntensity} min={0} max={1} step={0.01} onChange={(v) => updateCfg("lightIntensity", v)} />
              <ParamSlider label="Splay (Light Spread)" value={config.splay} min={0} max={1} step={0.01} onChange={(v) => updateCfg("splay", v)} />
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-200/80">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Kinematics, Click &amp; Color
              </div>
              <ParamSlider label="Ripple Strength" value={config.rippleStrength} min={0} max={2} step={0.05} unit="×" onChange={(v) => updateCfg("rippleStrength", v)} />
              <ParamSlider label="Wave Distance" value={config.rippleWaveSpacing} min={24} max={110} step={2} unit="px" onChange={(v) => updateCfg("rippleWaveSpacing", v)} />
              <ParamSlider label="Click Light Intensity" value={config.clickGlowIntensity} min={0} max={2} step={0.05} unit="×" onChange={(v) => updateCfg("clickGlowIntensity", v)} />
              <ParamSlider label="Saturation" value={config.saturation} min={100} max={200} step={1} unit="%" onChange={(v) => updateCfg("saturation", v)} />
              <ParamSlider label="Elasticity" value={config.elasticity} min={0} max={1} step={0.01} onChange={(v) => updateCfg("elasticity", v)} />
              <ParamSlider label="Magnetism (Unified)" value={config.magnetism} min={0} max={1} step={0.01} onChange={(v) => updateCfg("magnetism", v)} />

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-medium text-slate-700">overLight (iOS 27 Edge)</span>
                <button
                  type="button"
                  onClick={() => updateCfg("overLight", !config.overLight)}
                  className={`w-9 h-5 rounded-full transition-colors p-0.5 ${config.overLight ? "bg-[#155EEF]" : "bg-slate-300"}`}
                >
                  <span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${config.overLight ? "translate-x-4" : "translate-x-0"}`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-700">Reduce Transparency (A11y)</span>
                <button
                  type="button"
                  onClick={() => updateCfg("reduceTransparency", !config.reduceTransparency)}
                  className={`w-9 h-5 rounded-full transition-colors p-0.5 ${config.reduceTransparency ? "bg-[#155EEF]" : "bg-slate-300"}`}
                >
                  <span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${config.reduceTransparency ? "translate-x-4" : "translate-x-0"}`} />
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-900/8 p-3 bg-white/60">
            <button
              type="button"
              onClick={handleCopyJSX}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0B0D12] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#1C2029] active:scale-[0.98] transition"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied &lt;LiquidGlass/&gt; JSX</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy &lt;LiquidGlass/&gt; JSX</span>
                </>
              )}
            </button>
          </div>
        </aside>
      )}

      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-1.5rem)]">
        <div className="flex items-center gap-1.5 overflow-x-auto rounded-full border border-slate-900/12 bg-white/84 px-2.5 py-2 backdrop-blur-xl shadow-[0_12px_34px_-8px_rgba(15,23,42,0.18)]">
          <div className="flex items-center rounded-full bg-slate-900/6 p-0.5 shrink-0">
            {Object.entries(SHAPE_SPECS).map(([id, spec]) => (
              <button
                key={id}
                type="button"
                onClick={() => setShape(id)}
                className={`rounded-full px-2.5 py-1.5 text-xs font-medium transition ${
                  shape === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {spec.label}
              </button>
            ))}
          </div>

          <div className="h-5 w-px bg-slate-900/10 shrink-0" />

          <div className="flex items-center gap-0.5 shrink-0">
            {BACKDROP_SPECS.map((b) => {
              const Icon = b.icon;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBackdrop(b.id)}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition ${
                    backdrop === b.id
                      ? "bg-[#155EEF] text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900"
                  }`}
                  title={`${b.label} backdrop`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{b.label}</span>
                </button>
              );
            })}
          </div>

          <div className="h-5 w-px bg-slate-900/10 shrink-0" />

          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            className="p-2 rounded-full text-slate-600 hover:bg-slate-900/6 hover:text-slate-900 transition shrink-0"
            title="Recenter glass"
            aria-label="Recenter glass"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setInspectorOpen((o) => !o)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition shrink-0 ${
              inspectorOpen
                ? "bg-[#155EEF] text-white shadow-sm"
                : "bg-slate-900/6 text-slate-800 hover:bg-slate-900/10"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Props</span>
          </button>
        </div>
      </div>
    </div>
  );
}
