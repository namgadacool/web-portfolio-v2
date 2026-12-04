// ============================================================================
// WEBGL2 LIQUID GLASS — GLSL ES 3.00 SHADER (1-TO-1 DOCUMENT SCENE REFRACTION)
// Samples the exact document-space background (`u_docOrigin` + `u_docSize`)
// with full `crystal` Snell's Law (n=1.50), 7-band spectral prism, C^2 meniscus,
// capillary wave packets, and whisper-light uncropped 4.5% contact shadows.
// ============================================================================

export function roundedBoxSDF2D(px, py, halfW, halfH, radius) {
  const qx = Math.abs(px) - (halfW - radius);
  const qy = Math.abs(py) - (halfH - radius);
  const outD = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inD = Math.min(Math.max(qx, qy), 0);
  return outD + inD - radius;
}

export const VERT_SRC = `#version 300 es
in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

export const FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D u_scene;
uniform vec2 u_res;
uniform vec2 u_docOrigin;
uniform vec2 u_docSize;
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
uniform float u_centerVeil;
uniform vec4 u_surfaceTint;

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

vec2 fragToDocUv(vec2 sampleFragPx) {
  vec2 docCss = u_docOrigin + sampleFragPx / max(u_dpr, 0.5);
  return clamp(docCss / max(u_docSize, vec2(1.0)), vec2(0.001), vec2(0.999));
}

vec3 sampleScene(vec2 sampleFragPx, float frostPx) {
  vec2 cUv = fragToDocUv(sampleFragPx);
  if (frostPx < 0.15) {
    return texture(u_scene, cUv).rgb;
  }
  vec2 texel = (frostPx / max(u_dpr, 0.5)) / max(u_docSize, vec2(1.0));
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

  vec2 maxExtent = u_btnSize * 0.5 * max(u_stretch, vec2(1.0)) + vec2(26.0 * u_dpr);
  vec2 roughRel = abs(fragPx - u_btnPos);
  if (roughRel.x > maxExtent.x || roughRel.y > maxExtent.y) {
    outColor = vec4(0.0);
    return;
  }

  float d = glassSDF(fragPx, true);

  // Whisper-light, uncropped optical contact shadow (reaches <= 16.5px inside 38px pad)
  float shOffset = mix(4.0, 2.0, u_press) * u_dpr;
  float dShadow = glassSDF(fragPx - vec2(0.0, shOffset), false);
  float shadowMask = smoothstep(12.5 * u_dpr, -1.5 * u_dpr, dShadow) * smoothstep(0.0, 2.5 * u_dpr, d);
  float shA = shadowMask * mix(0.042, 0.065, u_overLight);
  vec3 shadowRgb = vec3(0.06, 0.09, 0.18);

  float aa = 1.35;
  float insideAlpha = 1.0 - smoothstep(-aa, aa, d);
  if (insideAlpha <= 0.001) {
    outColor = vec4(shadowRgb * shA, shA);
    return;
  }

  float distIn = max(-d, 0.0);
  float minHalf = min(u_btnSize.x, u_btnSize.y) * 0.5;
  float bezel = clamp(u_depth, 4.0 * u_dpr, max(4.5 * u_dpr, minHalf * 0.92));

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
    acc += sampleScene(fragPx + baseDisp * (1.0 + spread * 1.00), frostPx) * w0;
    acc += sampleScene(fragPx + baseDisp * (1.0 + spread * 0.66), frostPx) * w1;
    acc += sampleScene(fragPx + baseDisp * (1.0 + spread * 0.33), frostPx) * w2;
    acc += sampleScene(fragPx + baseDisp, frostPx) * w3;
    acc += sampleScene(fragPx + baseDisp * (1.0 - spread * 0.33), frostPx) * w4;
    acc += sampleScene(fragPx + baseDisp * (1.0 - spread * 0.66), frostPx) * w5;
    acc += sampleScene(fragPx + baseDisp * (1.0 - spread * 1.00), frostPx) * w6;
    refracted = acc;
  } else {
    refracted = sampleScene(fragPx + baseDisp, frostPx);
  }

  refracted = adjustSat(refracted, mix(u_sat, 1.05, u_reduceTrans));

  float frostTint = u_frost * 0.22 + u_reduceTrans * 0.62;
  refracted = mix(refracted, vec3(0.97, 0.98, 1.0), frostTint * (1.0 - u_overLight * 0.25));

  // Center-only readability plateau on large text cards (0.0 across outer crystal prism bevel!)
  if (u_centerVeil > 0.001) {
    float centerMask = 1.0 - smoothstep(0.0, 0.55, u);
    refracted = mix(refracted, vec3(0.985, 0.99, 1.0), u_centerVeil * centerMask);
  }

  if (u_surfaceTint.a > 0.001) {
    float tintWeight = u_surfaceTint.a * mix(1.0, 0.55, smoothstep(0.58, 0.98, u));
    refracted = mix(refracted, u_surfaceTint.rgb, tintWeight);
  }

  // Crisp subtle refractive inner rim definition even over light backgrounds
  float darkRimBand = smoothstep(0.66, 0.97, u) * (1.0 - smoothstep(0.95, 1.0, u));
  refracted *= (1.0 - darkRimBand * mix(0.075, 0.16, u_overLight));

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
  float linearHoverSheen = smoothstep(-0.2, 1.05, dot(normLocal, u_attrVec)) * u_hover * length(u_attrVec) * 0.13;

  float hairline = smoothstep(2.6 * u_dpr, 0.3 * u_dpr, distIn) * (0.42 + 0.52 * max(dot(n2, light2D), 0.0)) * u_lightInt;

  float clickDist = length(fragPx - u_clickPos) / max(minHalf * 1.45, 1.0);
  float clickCore = exp(-clickDist * clickDist * 1.8) * u_clickGlow;
  float clickHalo = exp(-clickDist * 1.35) * u_clickGlow;
  vec3 glowTint = mix(vec3(0.26, 0.60, 1.0), vec3(0.45, 0.84, 1.0), clickCore);
  vec3 glowCoreCol = mix(glowTint, vec3(1.0, 1.0, 1.0), 0.62);

  vec3 glassCol = refracted;
  glassCol += vec3(1.0, 0.995, 0.985) * (specularRim * 0.86 + blinn * 0.68 + hairline * 0.78 + linearHoverSheen);
  glassCol += vec3(0.92, 0.96, 1.0) * (fresnel * 0.44);

  glassCol += glowCoreCol * (clickCore * 0.34 + clickHalo * 0.14) * u_clickLight;
  glassCol += mix(vec3(0.72, 0.90, 1.0), vec3(1.0), 0.55) * (rippleCrest * 0.28 + rippleRimHit * 0.38) * u_clickLight;
  glassCol += glowTint * (smoothstep(0.68, 0.99, u) * u_clickGlow * 0.42 * u_clickLight);

  glassCol += vec3(0.86, 0.93, 1.0) * (u_press * 0.08 * u_clickLight * (1.0 - u * 0.4));

  float outA = insideAlpha + shA * (1.0 - insideAlpha);
  vec3 outRgb = glassCol * insideAlpha + shadowRgb * shA * (1.0 - insideAlpha);
  outColor = vec4(outRgb, outA);
}
`;
