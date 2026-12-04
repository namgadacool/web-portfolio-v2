// ============================================================================
// OPTIONAL PROGRESSIVE ENHANCEMENT — CHROMIUM SVG LIQUID REFRACTION FILTER
// Mount once near app root if desired. Only apply `url(#liquid-glass-refract)`
// on Chromium where SVG backdrop-filter is hardware-supported; Safari/WebKit
// cleanly uses the 4-layer CSS Fresnel recipe in `business-tokens.css`.
// ============================================================================

import React from "react";

export const LiquidGlassDefs: React.FC = () => (
  <svg
    aria-hidden="true"
    focusable="false"
    style={{
      position: "fixed",
      width: 0,
      height: 0,
      pointerEvents: "none",
      visibility: "hidden",
    }}
  >
    <defs>
      <filter
        id="liquid-glass-refract"
        x="-8%"
        y="-8%"
        width="116%"
        height="116%"
        colorInterpolationFilters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.012 0.018"
          numOctaves="2"
          seed="7"
          result="softNoise"
        />
        <feGaussianBlur in="softNoise" stdDeviation="3" result="smoothMap" />
        <feDisplacementMap
          in="SourceGraphic"
          in2="smoothMap"
          scale="8"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </defs>
  </svg>
);
