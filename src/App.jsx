import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
  Suspense,
  lazy,
} from 'react';
import { telemetryAdapter } from './lib/telemetryAdapter';
import {
  PROFILE,
  COMPETENCY_TAGS,
  EXPERIENCES,
} from './data/portfolioCatalog';
import { preloadImageUrl } from './lib/mediaPipeline';
import { bindGlobalPointerTracker } from './lib/pointerTracker';
import {
  isAdminPath,
  getModeFromPath,
  parseDeepLinkState,
  getInstantPreviewFlags,
  getDeepLinkQueryParams,
  syncBrowserUrl,
  subscribeHistoryNavigation,
} from './lib/router';

import BusinessModeView from './features/business/BusinessModeView';
import CaseStudyModal from './features/business/CaseStudyModal';
const ResumePreviewModal = lazy(() => import('./features/business/ResumePreviewModal'));
const CreativeModeView = lazy(() => import('./features/creative/CreativeModeView'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));

const SvgIcon = ({ className = 'w-4 h-4', children, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
    {...props}
  >
    {children}
  </svg>
);

const Check = (p) => (
  <SvgIcon {...p}>
    <path d="M20 6 9 17l-5-5" />
  </SvgIcon>
);
const Zap = (p) => (
  <SvgIcon {...p}>
    <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
  </SvgIcon>
);
const Sparkles = (p) => (
  <SvgIcon {...p}>
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    <path d="M20 3v4" />
    <path d="M22 5h-4" />
    <path d="M4 17v2" />
    <path d="M5 18H3" />
  </SvgIcon>
);

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap';

const AppleStyleSystem = React.memo(() => {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!document.querySelector('link[data-lhn-fonts="true"]')) {
      const pre1 = document.createElement('link');
      pre1.rel = 'preconnect';
      pre1.href = 'https://fonts.googleapis.com';
      const pre2 = document.createElement('link');
      pre2.rel = 'preconnect';
      pre2.href = 'https://fonts.gstatic.com';
      pre2.crossOrigin = 'anonymous';
      const sheet = document.createElement('link');
      sheet.rel = 'stylesheet';
      sheet.href = GOOGLE_FONTS_HREF;
      sheet.dataset.lhnFonts = 'true';
      document.head.appendChild(pre1);
      document.head.appendChild(pre2);
      document.head.appendChild(sheet);
    }
  }, []);

  return (
  <style>{`

    :root {
      --canvas: #F5F5F7;
      --ink: #1D1D1F;
      --ink-muted: #6E6E73;
      --accent: #4F46E5;
    }

    html {
      scroll-behavior: smooth;
      font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', system-ui, sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    body {
      margin: 0;
      padding: 0;
      overflow-x: clip;
    }

    .apple-glass {
      background: rgba(255, 255, 255, 0.84);
      backdrop-filter: saturate(160%) blur(12px);
      -webkit-backdrop-filter: saturate(160%) blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow:
        0 8px 28px rgba(15, 23, 42, 0.06),
        inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    .apple-glass-card {
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(255, 255, 255, 0.96);
      box-shadow:
        0 10px 28px rgba(15, 23, 42, 0.05),
        inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    /* Dynamic Expanding Experience Card: lightweight on mobile/touch, 3D tilt & flex-grow on desktop */
    .exp-card-shell {
      position: relative;
    }

    @media (min-width: 1024px) {
      .exp-card-shell {
        flex-grow: var(--exp-grow, 1);
        flex-basis: 0%;
      }
    }

    @media (min-width: 1024px) and (hover: hover) {
      .exp-card-shell {
        transform: perspective(1200px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(var(--ty, 0px));
        transition:
          flex-grow 520ms cubic-bezier(0.22, 1, 0.36, 1),
          transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1),
          border-color 360ms ease;
        will-change: flex-grow, transform;
      }
    }

    .exp-spotlight {
      background: radial-gradient(
        340px circle at var(--mx, 50%) var(--my, 30%),
        var(--spot-color, rgba(99, 102, 241, 0.24)),
        transparent 70%
      );
    }

    @keyframes modalIn {
      from {
        opacity: 0;
        transform: translate3d(0, 10px, 0);
      }
      to {
        opacity: 1;
        transform: translate3d(0, 0, 0);
      }
    }

    .animate-modal-in {
      animation: modalIn 0.21s cubic-bezier(0.22, 1, 0.36, 1) backwards;
    }

    @keyframes toastSlideUp {
      from {
        opacity: 0;
        transform: translate(-50%, 12px);
      }
      to {
        opacity: 1;
        transform: translate(-50%, 0);
      }
    }

    .animate-toast {
      animation: toastSlideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* ======================================================================
       CREATIVE / ENERGETIC STUDIO MODE & CINEMATIC SWITCH PORTAL TRANSITION
    ====================================================================== */
    .font-syne {
      font-family: 'Bricolage Grotesque', 'Plus Jakarta Sans', 'Inter', sans-serif;
    }

    .font-mono-tech {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }

    /* Warm Midnight Studio Canvas with crisp dot-matrix craft paper texture */
    .creative-grid-bg {
      background-color: #0E1017;
      background-image: radial-gradient(rgba(250, 248, 245, 0.07) 1px, transparent 1px);
      background-size: 28px 28px;
    }

    .studio-pop-gradient {
      background: linear-gradient(95deg, #FFD147 0%, #FF8E42 48%, #FF5E3A 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }

    @keyframes marqueeTrack {
      0% { transform: translate3d(0, 0, 0); }
      100% { transform: translate3d(-50%, 0, 0); }
    }

    .animate-marquee {
      display: flex;
      width: max-content;
      will-change: transform;
      animation: marqueeTrack 22s linear infinite;
    }

    .animate-marquee:hover,
    .marquee-paused {
      animation-play-state: paused;
    }

    .stage-paused *,
    .stage-paused {
      animation-play-state: paused !important;
    }

    @media (min-width: 1024px) and (hover: hover) {
      .perf-card {
        transform: translateZ(0);
      }
    }

    .modal-scroll-area {
      overscroll-behavior: contain;
      -webkit-overflow-scrolling: touch;
    }

    /* Typography Wrap Hygiene (prevents orphan words & awkward slogan splits) */
    .text-balance {
      text-wrap: balance;
    }

    .text-pretty {
      text-wrap: pretty;
    }

    /* Vibrant Lively Animations for Typography & Hero Cutout Stages (GPU-only) */
    @keyframes typoFloat {
      0%, 100% {
        transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
      }
      50% {
        transform: translate3d(0, -7px, 0) rotate(-0.6deg) scale(1.02);
      }
    }

    @keyframes stageSheenSweep {
      0% {
        transform: translate3d(-135%, 0, 0) skewX(-20deg);
      }
      45%, 100% {
        transform: translate3d(235%, 0, 0) skewX(-20deg);
      }
    }

    @keyframes kineticRayPulse {
      0%, 100% {
        opacity: 0.35;
        transform: scale(1) rotate(0deg);
      }
      50% {
        opacity: 0.65;
        transform: scale(1.06) rotate(4deg);
      }
    }

    @keyframes heroGradientFlow {
      0%, 100% {
        background-position: 0% 50%;
      }
      50% {
        background-position: 100% 50%;
      }
    }

    /* ======================================================================
       NARRATIVE KEY VISUAL CHOREOGRAPHY (BULLSEYE / NHTS VOYAGE / FTU / F1)
    ====================================================================== */
    @keyframes steelGleamSweep {
      0% {
        transform: translate3d(-120%, 0, 0) skewX(-24deg);
        opacity: 0;
      }
      18% {
        opacity: 0.42;
      }
      45%, 100% {
        transform: translate3d(220%, 0, 0) skewX(-24deg);
        opacity: 0;
      }
    }

    @keyframes mechaThrowStance {
      0%, 100% {
        transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
      }
      15% {
        transform: translate3d(12px, -7px, 0) rotate(3.6deg) scale(1.018);
      }
      29% {
        transform: translate3d(-12px, 4px, 0) rotate(-3.4deg) scale(1.035);
      }
      44% {
        transform: translate3d(-3px, -2px, 0) rotate(-0.8deg) scale(1.01);
      }
      76% {
        transform: translate3d(0, -5px, 0) rotate(0.4deg) scale(1.005);
      }
    }

    @keyframes dartLaunchArc {
      0% {
        opacity: 0;
        transform: translate3d(96%, -40%, 0) rotate(11deg) scale(0.42);
      }
      13% {
        opacity: 0;
        transform: translate3d(84%, -34%, 0) rotate(9deg) scale(0.5);
      }
      19% {
        opacity: 1;
        transform: translate3d(48%, -20%, 0) rotate(5deg) scale(0.76);
      }
      33% {
        opacity: 1;
        transform: translate3d(-3%, 2%, 0) rotate(-3deg) scale(1.04);
      }
      39% {
        opacity: 1;
        transform: translate3d(-4%, 3%, 0) rotate(-4deg) scale(0.98);
      }
      47% {
        opacity: 1;
        transform: translate3d(0, 0, 0) rotate(-2deg) scale(1);
      }
      84% {
        opacity: 1;
        transform: translate3d(0, 0, 0) rotate(-2deg) scale(1);
      }
      95%, 100% {
        opacity: 0;
        transform: translate3d(0, 0, 0) rotate(-2deg) scale(0.95);
      }
    }

    @keyframes dartboardImpactRecoil {
      0%, 32% {
        transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
      }
      36% {
        transform: translate3d(-6px, 5px, 0) scale(1.035) rotate(-1.2deg);
      }
      43% {
        transform: translate3d(-1px, 1px, 0) scale(1.006) rotate(-0.25deg);
      }
      52%, 100% {
        transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
      }
    }

    @keyframes impactShockRing {
      0%, 32% {
        opacity: 0;
        transform: translate(-50%, -50%) rotate(-6deg) scaleX(0.2) scaleY(0.11);
      }
      36% {
        opacity: 0.92;
        transform: translate(-50%, -50%) rotate(-6deg) scaleX(0.75) scaleY(0.42);
      }
      58%, 100% {
        opacity: 0;
        transform: translate(-50%, -50%) rotate(-6deg) scaleX(2.35) scaleY(1.3);
      }
    }

    @keyframes impactSmokePuff {
      0%, 32% {
        opacity: 0;
        transform: translate(-50%, -50%) scale(0.4);
      }
      40% {
        opacity: 0.68;
        transform: translate(-50%, -56%) scale(1.15);
      }
      70%, 100% {
        opacity: 0;
        transform: translate(-50%, -74%) scale(1.9);
      }
    }

    @keyframes nhtsHorizonMajesty {
      0%, 100% {
        transform: scale(1.02) translate3d(0, 0, 0);
      }
      50% {
        transform: scale(1.08) translate3d(-0.8%, -1.2%, 0);
      }
    }

    @keyframes nhtsGodRays {
      0%, 100% {
        opacity: 0.34;
        transform: translate3d(-5%, 0, 0) skewX(-16deg) scaleY(1);
      }
      50% {
        opacity: 0.68;
        transform: translate3d(7%, -2%, 0) skewX(-12deg) scaleY(1.05);
      }
    }

    @keyframes nhtsWindRibbon {
      0% {
        transform: translate3d(-40%, 0, 0);
        opacity: 0;
      }
      22% {
        opacity: 0.65;
      }
      78% {
        opacity: 0.55;
      }
      100% {
        transform: translate3d(135%, -8px, 0);
        opacity: 0;
      }
    }

    @keyframes shipMightySurge {
      0% {
        transform: translate3d(-12px, 8px, 0) rotate(-1.4deg) scale(0.96);
      }
      32% {
        transform: translate3d(5px, -6px, 0) rotate(1.1deg) scale(1.03);
      }
      58% {
        transform: translate3d(14px, 1px, 0) rotate(0.4deg) scale(1.055);
      }
      82% {
        transform: translate3d(2px, -3px, 0) rotate(-0.7deg) scale(1.015);
      }
      100% {
        transform: translate3d(-12px, 8px, 0) rotate(-1.4deg) scale(0.96);
      }
    }

    @keyframes bowSprayBurst {
      0%, 100% {
        opacity: 0.45;
        transform: translate3d(0, 4px, 0) scale(0.92);
      }
      45% {
        opacity: 0.95;
        transform: translate3d(4px, -6px, 0) scale(1.14);
      }
    }

    @keyframes waterWakeGlow {
      0%, 100% {
        opacity: 0.48;
        transform: scaleX(0.92) scaleY(0.95);
      }
      50% {
        opacity: 0.95;
        transform: scaleX(1.14) scaleY(1.08);
      }
    }

    @keyframes popBurstBounce {
      0%, 100% {
        transform: translate3d(0, 0, 0) rotate(-3deg) scale(1);
      }
      50% {
        transform: translate3d(0, -9px, 0) rotate(1deg) scale(1.05);
      }
    }

    @keyframes tooltipPopIn {
      0% {
        opacity: 0;
        transform: translate3d(0, 6px, 0) scale(0.96);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
    }

    @keyframes beaconPulseRing {
      0% {
        transform: scale(0.9);
        opacity: 0.9;
      }
      70% {
        transform: scale(1.75);
        opacity: 0;
      }
      100% {
        transform: scale(1.75);
        opacity: 0;
      }
    }

    .anim-steel-gleam {
      animation: steelGleamSweep 6.4s ease-in-out infinite;
    }

    .anim-mecha-throw {
      animation: mechaThrowStance 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    .anim-dart-launch {
      animation: dartLaunchArc 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    .anim-board-recoil {
      animation: dartboardImpactRecoil 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    .anim-impact-ring {
      animation: impactShockRing 5.2s ease-out infinite;
    }

    .anim-impact-smoke {
      animation: impactSmokePuff 5.2s ease-out infinite;
    }

    .anim-nhts-sky {
      animation: nhtsHorizonMajesty 14s ease-in-out infinite;
    }

    .anim-nhts-prism {
      animation: nhtsGodRays 7.5s ease-in-out infinite;
    }

    .anim-nhts-wind {
      animation: nhtsWindRibbon 5.8s linear infinite;
    }

    .anim-ship-sail {
      animation: shipMightySurge 7.2s cubic-bezier(0.37, 0, 0.25, 1) infinite;
    }

    .anim-bow-spray {
      animation: bowSprayBurst 3.6s ease-in-out infinite;
    }

    .anim-water-wake {
      animation: waterWakeGlow 3.6s ease-in-out infinite;
    }

    .anim-pop-burst {
      animation: popBurstBounce 4.4s ease-in-out infinite;
    }

    .anim-tooltip-in {
      animation: tooltipPopIn 120ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .anim-beacon-ring {
      animation: beaconPulseRing 1.6s cubic-bezier(0.16, 1, 0.3, 1) infinite;
    }

    .animate-typo-float {
      animation: typoFloat 4.8s ease-in-out infinite;
    }

    .animate-stage-sheen {
      animation: stageSheenSweep 5.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    .animate-kinetic-rays {
      animation: kineticRayPulse 7s ease-in-out infinite;
    }

    /* Specular Hover Shining Sweep for All Design Items & Cards (GPU-only) */
    @keyframes designCardShine {
      0% {
        opacity: 0;
        transform: translate3d(-45%, 0, 0) skewX(-22deg);
      }
      18% {
        opacity: 1;
      }
      82% {
        opacity: 0.92;
      }
      100% {
        opacity: 0;
        transform: translate3d(380%, 0, 0) skewX(-22deg);
      }
    }

    .design-shine-surface {
      position: relative;
      overflow: hidden;
    }

    .design-shine-surface::after {
      content: '';
      position: absolute;
      top: -22%;
      left: -62%;
      width: 50%;
      height: 144%;
      background: linear-gradient(
        105deg,
        transparent 16%,
        rgba(255, 255, 255, 0.08) 38%,
        rgba(255, 255, 255, 0.36) 50%,
        rgba(255, 255, 255, 0.08) 62%,
        transparent 84%
      );
      transform: translate3d(-45%, 0, 0) skewX(-22deg);
      opacity: 0;
      pointer-events: none;
      z-index: 25;
      will-change: transform, opacity;
    }

    @media (hover: hover) and (pointer: fine) {
      .group:hover .design-shine-surface::after,
      .design-shine-surface:hover::after {
        animation: designCardShine 760ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
    }

    @media (hover: none), (pointer: coarse) {
      .design-shine-surface::after {
        display: none !important;
      }
    }

    /* In-Game Collectible Item Levitation (Smooth GPU-only Float) */
    @keyframes collectibleFloatA {
      0%, 100% {
        transform: translate3d(0, 0, 0);
      }
      50% {
        transform: translate3d(0, -7px, 0);
      }
    }

    @keyframes collectibleFloatB {
      0%, 100% {
        transform: translate3d(0, -3px, 0);
      }
      50% {
        transform: translate3d(0, 5px, 0);
      }
    }

    .anim-collectible-a {
      animation: collectibleFloatA 5.4s ease-in-out infinite;
    }

    .anim-collectible-b {
      animation: collectibleFloatB 6.1s ease-in-out infinite;
    }

    /* Realistic 3D Book Page-Turn Keyframes */
    @keyframes bookFlipForward {
      0% {
        transform: rotateY(0deg);
      }
      100% {
        transform: rotateY(-180deg);
      }
    }

    @keyframes bookFlipBackward {
      0% {
        transform: rotateY(0deg);
      }
      100% {
        transform: rotateY(180deg);
      }
    }

    @keyframes bookFrontShadow {
      0% {
        opacity: 0;
      }
      48% {
        opacity: 0.42;
      }
      100% {
        opacity: 0.55;
      }
    }

    @keyframes bookBackShadow {
      0% {
        opacity: 0.5;
      }
      52% {
        opacity: 0.34;
      }
      100% {
        opacity: 0;
      }
    }

    @keyframes bookUnderReveal {
      0% {
        opacity: 0.48;
      }
      65% {
        opacity: 0.14;
      }
      100% {
        opacity: 0;
      }
    }

    @keyframes bookOpenReveal {
      0% {
        opacity: 0;
        transform: perspective(2000px) scale(0.94) translateY(8px);
      }
      100% {
        opacity: 1;
        transform: perspective(2000px) scale(1) translateY(0);
      }
    }

    @keyframes ledSlideEnterNext {
      0% {
        opacity: 0.25;
        transform: translate3d(2.5%, 0, 0) scale(1.01);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
    }

    @keyframes ledSlideEnterPrev {
      0% {
        opacity: 0.25;
        transform: translate3d(-2.5%, 0, 0) scale(1.01);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
    }

    .book-stage-perspective {
      perspective: 2600px;
    }

    .book-leaf-3d {
      transform-style: preserve-3d;
      will-change: transform;
    }

    .book-face-front {
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
    }

    .book-face-back {
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      transform: rotateY(180deg);
    }

    .anim-book-flip-next {
      transform-origin: left center;
      animation: bookFlipForward 560ms cubic-bezier(0.34, 0.08, 0.2, 1) forwards;
    }

    .anim-book-flip-prev {
      transform-origin: right center;
      animation: bookFlipBackward 560ms cubic-bezier(0.34, 0.08, 0.2, 1) forwards;
    }

    .anim-book-front-shade {
      animation: bookFrontShadow 560ms cubic-bezier(0.34, 0.08, 0.2, 1) forwards;
    }

    .anim-book-back-shade {
      animation: bookBackShadow 560ms cubic-bezier(0.34, 0.08, 0.2, 1) forwards;
    }

    .anim-book-under-reveal {
      animation: bookUnderReveal 560ms cubic-bezier(0.34, 0.08, 0.2, 1) forwards;
    }

    .anim-book-open {
      animation: bookOpenReveal 420ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .anim-led-next {
      animation: ledSlideEnterNext 360ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .anim-led-prev {
      animation: ledSlideEnterPrev 360ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* Freeze all background animations & transitions while a modal is active */
    .app-bg-frozen,
    .app-bg-frozen *,
    .app-bg-frozen *::before,
    .app-bg-frozen *::after {
      animation-play-state: paused !important;
      transition: none !important;
    }

    .app-bg-frozen {
      pointer-events: none;
    }

    /* Hide background paint layer under fullscreen modals while preserving scrollY */
    .app-bg-hidden {
      visibility: hidden !important;
    }

    /* Isolate layout/paint and defer offscreen rendering per modal chapter for weak/mid devices */
    .modal-chapter-contain {
      contain: layout style;
      content-visibility: auto;
      contain-intrinsic-size: auto 560px;
    }

    @media (prefers-reduced-motion: reduce) {
      .animate-typo-float,
      .animate-stage-sheen,
      .animate-kinetic-rays,
      .animate-marquee,
      .anim-steel-gleam,
      .anim-mecha-throw,
      .anim-dart-launch,
      .anim-board-recoil,
      .anim-impact-ring,
      .anim-impact-smoke,
      .anim-nhts-sky,
      .anim-nhts-prism,
      .anim-nhts-wind,
      .anim-ship-sail,
      .anim-bow-spray,
      .anim-water-wake,
      .anim-pop-burst,
      .anim-beacon-ring,
      .anim-collectible-a,
      .anim-collectible-b {
        animation: none !important;
      }
      .group:hover .design-shine-surface::after,
      .design-shine-surface:hover::after {
        animation: none !important;
      }
    }

    @keyframes portalClipExpand {
      0% {
        clip-path: circle(0px at var(--ox, 50%) var(--oy, 40px));
      }
      100% {
        clip-path: circle(155vmax at var(--ox, 50%) var(--oy, 40px));
      }
    }

    @keyframes portalShockwave {
      0% {
        transform: translate(-50%, -50%) scale(0.15);
        opacity: 0.95;
      }
      100% {
        transform: translate(-50%, -50%) scale(16);
        opacity: 0;
      }
    }

    @keyframes portalLabelPop {
      0% {
        opacity: 0;
        transform: translateY(16px) scale(0.92);
        letter-spacing: 0.22em;
      }
      100% {
        opacity: 1;
        transform: translateY(0) scale(1);
        letter-spacing: 0.14em;
      }
    }

    @keyframes portalProgressBar {
      0% { transform: scaleX(0); }
      100% { transform: scaleX(1); }
    }

    @keyframes modeEntrance {
      0% {
        opacity: 0;
        transform: translateY(14px) scale(0.99);
      }
      100% {
        opacity: 1;
        transform: none;
      }
    }

    @keyframes switchBtnSheen {
      0% { transform: translateX(-140%) skewX(-18deg); }
      100% { transform: translateX(240%) skewX(-18deg); }
    }

    .portal-curtain-in {
      animation: portalClipExpand 520ms cubic-bezier(0.76, 0, 0.24, 1) forwards;
    }

    .portal-curtain-out {
      clip-path: circle(155vmax at var(--ox, 50%) var(--oy, 40px));
      opacity: 0;
      transform: scale(1.04);
      transition:
        opacity 460ms cubic-bezier(0.16, 1, 0.3, 1),
        transform 460ms cubic-bezier(0.16, 1, 0.3, 1);
    }

    .portal-shockwave {
      animation: portalShockwave 640ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .portal-label-in {
      animation: portalLabelPop 360ms cubic-bezier(0.16, 1, 0.3, 1) 110ms both;
    }

    .portal-bar-fill {
      transform-origin: left center;
      animation: portalProgressBar 460ms cubic-bezier(0.22, 1, 0.36, 1) 60ms both;
    }

    /* Using backwards fill so no lingering transform creates a containing block for fixed elements */
    .animate-mode-in {
      animation: modeEntrance 540ms cubic-bezier(0.16, 1, 0.3, 1) backwards;
    }

    .switch-sheen::after {
      content: '';
      position: absolute;
      inset: 0;
      width: 45%;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 255, 255, 0.5),
        transparent
      );
      transform: translateX(-140%) skewX(-18deg);
      pointer-events: none;
    }

    .switch-sheen:hover::after {
      animation: switchBtnSheen 680ms ease forwards;
    }

    @keyframes switchHintCycle {
      0%, 10% {
        opacity: 0;
        transform: translate3d(0, -4px, 0) scale(0.96);
      }
      16%, 54% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
      62%, 100% {
        opacity: 0;
        transform: translate3d(0, -3px, 0) scale(0.97);
      }
    }

    .switch-hint-cycle {
      will-change: transform, opacity;
      animation: switchHintCycle 8.5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }

    /* Mobile & Tablet Touch Ergonomics + Scrollbars + Single-Page Book Animations */
    button, [role="button"] {
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
    }

    /* Keep Native Apple Haptic Touch Link Preview intact, prevent ::selection tint,
       and allow immediate vertical pan-y scrolling right after Haptic Touch dismissal */
    a {
      -webkit-tap-highlight-color: transparent;
      -webkit-touch-callout: default;
      -webkit-user-select: none;
      user-select: none;
      touch-action: pan-y;
    }

    img, picture, svg {
      -webkit-user-select: none;
      user-select: none;
    }

    img::selection,
    a::selection,
    a *::selection {
      background: transparent !important;
    }

    /* Prevent stray focus rings after touch tap or returning from external apps/tabs (e.g. YouTube) */
    a:focus:not(:focus-visible),
    button:focus:not(:focus-visible) {
      outline: none !important;
      box-shadow: none !important;
    }

    /* Crisp, unclipped inset keyboard focus ring strictly on :focus-visible
       (never appears on touch taps or when returning from external tabs like YouTube) */
    .card-focus-dark:focus-visible {
      outline: 2px solid #FFD147;
      outline-offset: -2px;
    }

    .card-focus-light:focus-visible {
      outline: 2px solid #4F46E5;
      outline-offset: -2px;
    }

    .no-scrollbar {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }

    .no-scrollbar::-webkit-scrollbar {
      display: none;
    }

    .safe-bottom {
      padding-bottom: max(0.625rem, env(safe-area-inset-bottom));
    }

    /* Mobile Handbook: grows smoothly larger & glides cleanly right */
    @keyframes bookMobileExpandRight {
      0% {
        opacity: 0.85;
        transform: translate3d(-6%, 4px, 0) scale(0.88);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
    }

    .anim-book-mobile-open {
      transform-origin: center center;
      animation: bookMobileExpandRight 360ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes singlePageTurnNext {
      0% {
        transform: rotateY(0deg);
        opacity: 1;
      }
      72% {
        opacity: 0.94;
      }
      100% {
        transform: rotateY(-122deg);
        opacity: 0;
      }
    }

    @keyframes singlePageTurnPrev {
      0% {
        transform: rotateY(-112deg);
        opacity: 0.25;
      }
      100% {
        transform: rotateY(0deg);
        opacity: 1;
      }
    }

    .anim-single-turn-next {
      transform-origin: left center;
      animation: singlePageTurnNext 360ms cubic-bezier(0.32, 0.08, 0.24, 1) forwards;
    }

    .anim-single-turn-prev {
      transform-origin: left center;
      animation: singlePageTurnPrev 360ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .handbook-scrubber {
      -webkit-appearance: none;
      appearance: none;
      background: rgba(255, 255, 255, 0.14);
      height: 4px;
      border-radius: 9999px;
      outline: none;
    }
    .handbook-scrubber::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 18px;
      height: 18px;
      border-radius: 9999px;
      background: #FFFFFF;
      border: 2px solid #E11D48;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
      cursor: pointer;
    }
    .handbook-scrubber::-moz-range-thumb {
      width: 18px;
      height: 18px;
      border-radius: 9999px;
      background: #FFFFFF;
      border: 2px solid #E11D48;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
      cursor: pointer;
    }

    @media (prefers-reduced-motion: reduce) {
      .switch-hint-cycle {
        animation: none !important;
        opacity: 0.92;
      }
      .anim-book-mobile-open,
      .anim-single-turn-next,
      .anim-single-turn-prev {
        animation: none !important;
      }
    }
  `}</style>
  );
});

// ============================================================================
// 3. REAL A4 PDF GENERATOR & CLEAN IFRAME PRINT ENGINE (RESUME FALLBACK)
// ============================================================================

// Resume PDF and print builders are imported from ./lib/resumePdf.

// ============================================================================
// 4. DYNAMIC HOVER-EXPANDING EXPERIENCE CARD (TOP-ALIGNED + WORKPLACE PHOTO)
// ============================================================================

// BusinessModeView, CaseStudyModal, and ResumePreviewModal live in src/features/business/.

// ============================================================================
// 5B. CINEMATIC RADIAL PORTAL OVERLAY (THE "SWITCH" TRANSITION EFFECT)
// ============================================================================

const SwitchPortalOverlay = React.memo(({ transition }) => {
  if (!transition) return null;

  const isToCreative = transition.targetMode === 'creative';
  const isOut = transition.phase === 'out';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
      style={{
        '--ox': `${transition.originX}px`,
        '--oy': `${transition.originY}px`,
      }}
    >
      <div
        className="portal-shockwave fixed w-28 h-28 rounded-full border-2"
        style={{
          left: `${transition.originX}px`,
          top: `${transition.originY}px`,
          borderColor: isToCreative ? '#FF5E3A' : '#4F46E5',
          boxShadow: isToCreative
            ? '0 0 42px rgba(255, 94, 58, 0.78), inset 0 0 22px rgba(255, 209, 71, 0.5)'
            : '0 0 42px rgba(79, 70, 229, 0.7), inset 0 0 24px rgba(99, 102, 241, 0.45)',
        }}
      />

      <div
        className={`fixed inset-0 flex items-center justify-center ${
          isOut ? 'portal-curtain-out' : 'portal-curtain-in'
        } ${
          isToCreative
            ? 'bg-[#0E1017] text-[#FAF8F5]'
            : 'bg-[#F5F5F7] text-[#1D1D1F]'
        }`}
      >
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: isToCreative
              ? 'radial-gradient(rgba(255,209,71,0.14) 1px, transparent 1px)'
              : 'radial-gradient(rgba(79,70,229,0.11) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background: isToCreative
              ? 'radial-gradient(circle at 50% 50%, rgba(255, 94, 58, 0.22) 0%, rgba(255, 209, 71, 0.1) 36%, transparent 70%)'
              : 'radial-gradient(circle at 50% 50%, rgba(79, 70, 229, 0.14) 0%, rgba(56, 189, 248, 0.09) 38%, transparent 70%)',
          }}
        />

        <div className="relative z-10 flex flex-col items-center text-center px-6 portal-label-in">
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-mono-tech font-semibold tracking-wider mb-4 ${
              isToCreative
                ? 'bg-[#FFD147] text-[#11131C] shadow-[0_0_28px_rgba(255,209,71,0.38)]'
                : 'bg-[#1D1D1F] text-white shadow-[0_10px_30px_rgba(0,0,0,0.16)]'
            }`}
          >
            {isToCreative ? (
              <Zap className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{isToCreative ? 'Mode 02 · /portfolio' : 'Mode 01 · /business'}</span>
          </div>

          <p
            className={`text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight ${
              isToCreative ? 'font-syne text-[#FAF8F5]' : 'text-[#1D1D1F]'
            }`}
          >
            {isToCreative ? 'Design Portfolio' : 'Business Minimal'}
          </p>

          <p
            className={`mt-2 text-xs font-mono-tech tracking-wider ${
              isToCreative ? 'text-[#CBD0E0]' : 'text-[#6E6E73]'
            }`}
          >
            {isToCreative
              ? 'Creative but intentional · Visual Archive'
              : 'Restoring executive view...'}
          </p>

          <div
            className={`mt-6 w-48 sm:w-64 h-1 rounded-full overflow-hidden ${
              isToCreative ? 'bg-white/10' : 'bg-black/10'
            }`}
          >
            <div
              className={`h-full w-full portal-bar-fill ${
                isToCreative
                  ? 'bg-gradient-to-r from-[#FF5E3A] via-[#FF9E44] to-[#FFD147]'
                  : 'bg-[#4F46E5]'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
});

// CreativeModeView, CreativeProjectModal, MediaViewerModal, and interactive stages live in src/features/creative/.

// ============================================================================
// 6. MAIN APPLICATION (ORIGINAL BUSINESS MINIMAL + MODE 2 DESIGN)
// ============================================================================

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(() =>
    typeof window !== 'undefined'
      ? isAdminPath(window.location.pathname, window.location.hash)
      : false
  );
  const [portfolioMode, setPortfolioMode] = useState(() =>
    typeof window !== 'undefined'
      ? getModeFromPath(
          window.location.pathname,
          window.location.hash,
          window.location.search
        )
      : 'business'
  ); // 'business' (/business) | 'creative' (/portfolio)
  const [switchTransition, setSwitchTransition] = useState(null);
  const transitionTimersRef = useRef([]);

  const initialBizDeepLink = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parseDeepLinkState(
            window.location.pathname,
            window.location.search,
            window.location.hash
          )
        : { expId: null, resumeOpen: false },
    []
  );

  const [modalExpId, setModalExpId] = useState(() => initialBizDeepLink.expId);
  const [isInstantBizModal, setIsInstantBizModal] = useState(
    () => getInstantPreviewFlags(initialBizDeepLink).instantBizModal
  );
  const [cvOpen, setCvOpen] = useState(() => initialBizDeepLink.resumeOpen);
  const [copiedKey, setCopiedKey] = useState('');
  const [toast, setToast] = useState('');

  // Highlighted Competency Keyword Filter State
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [matchMode, setMatchMode] = useState('any'); // 'any' | 'all'

  // Bind single lightweight passive pointer tracker so cursor tooltips are instant on first hover
  useEffect(() => {
    bindGlobalPointerTracker();
  }, []);

  // Keep <html> and <body> background matched to active mode to eliminate bottom white strip
  useEffect(() => {
    if (isAdminRoute) return;
    const bg = portfolioMode === 'creative' ? '#0C0E14' : '#F7F7F5';
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
  }, [portfolioMode, isAdminRoute]);

  // Preload workplace photos on initial mount (skipped during Safari Haptic Touch Preview)
  useEffect(() => {
    if (isAdminRoute || isInstantBizModal) return;
    EXPERIENCES.forEach((exp) => {
      if (exp.workplaceImage) preloadImageUrl(exp.workplaceImage);
    });
  }, [isAdminRoute, isInstantBizModal]);

  // Sync browser tab title & favicon (/public/logo.svg) with active mode
  useEffect(() => {
    if (isAdminRoute) return;
    document.title =
      portfolioMode === 'creative'
        ? 'Nam Hoang - Design'
        : `${PROFILE.name} - Business`;

    if (PROFILE.logoUrl) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.type = 'image/svg+xml';
      link.href = PROFILE.logoUrl;
    }
  }, [portfolioMode, isAdminRoute]);

  // Start privacy-friendly visitor analytics on public routes (never tracks /admin)
  useEffect(() => {
    if (isAdminRoute) {
      telemetryAdapter.stop();
      return;
    }
    telemetryAdapter.switchMode(portfolioMode);
  }, [portfolioMode, isAdminRoute]);

  useEffect(() => {
    return () => {
      telemetryAdapter.stop();
    };
  }, []);

  // Normalize root URL (/) while preserving deep-link queries & handle Back/Forward smoothly
  useEffect(() => {
    const cleanPath = window.location.pathname.replace(/\/+$/, '');
    if (
      !isAdminPath(window.location.pathname, window.location.hash) &&
      (cleanPath === '' ||
        (cleanPath !== '/business' && cleanPath !== '/portfolio'))
    ) {
      const dl = parseDeepLinkState(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      syncBrowserUrl(dl.mode, 'replace', getDeepLinkQueryParams(dl));
    }

    const handleRouteChange = () => {
      const nextIsAdmin = isAdminPath(
        window.location.pathname,
        window.location.hash
      );
      setIsAdminRoute(nextIsAdmin);
      if (nextIsAdmin) {
        setModalExpId(null);
        setCvOpen(false);
        return;
      }
      const dl = parseDeepLinkState(
        window.location.pathname,
        window.location.search,
        window.location.hash
      );
      setIsInstantBizModal(false);
      setPortfolioMode((prevMode) => {
        if (prevMode !== dl.mode) {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        return dl.mode;
      });
      if (dl.mode === 'business') {
        setModalExpId(dl.expId);
        setCvOpen(dl.resumeOpen);
      } else {
        setModalExpId(null);
        setCvOpen(false);
      }
    };

    return subscribeHistoryNavigation(handleRouteChange);
  }, []);

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const toastTimerRef = useRef(null);
  const copiedTimerRef = useRef(null);

  const showToast = useCallback((msg, duration = 2200) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), duration);
  }, []);

  const handleCopy = useCallback(
    (value, label, key) => {
      const markCopied = () => {
        setCopiedKey(key);
        telemetryAdapter.trackAction('contact_copy', {
          targetId: key,
          targetLabel: label,
        });
        showToast(`${label} copied to clipboard`, 2200);
        if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = setTimeout(() => setCopiedKey(''), 1800);
      };

      const fallbackCopy = () => {
        try {
          const ta = document.createElement('textarea');
          ta.value = String(value || '');
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          if (ok) {
            markCopied();
          } else {
            showToast(`Could not copy ${label}`, 2200);
          }
        } catch {
          showToast(`Could not copy ${label}`, 2200);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(value)
          .then(markCopied)
          .catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    },
    [showToast]
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    };
  }, []);

  const toggleSelectTag = (tagId) => {
    setSelectedTagIds((prev) => {
      const isAdding = !prev.includes(tagId);
      if (isAdding) {
        const tag = COMPETENCY_TAGS.find((t) => t.id === tagId);
        telemetryAdapter.trackAction('keyword_filter', {
          targetId: tagId,
          targetLabel: tag?.label || tagId,
        });
      }
      return isAdding ? [...prev, tagId] : prev.filter((id) => id !== tagId);
    });
  };

  // Filter experiences by selected highlighted competency keywords
  const filteredExperiences = useMemo(() => {
    const activeTags = COMPETENCY_TAGS.filter((t) =>
      selectedTagIds.includes(t.id)
    );

    if (activeTags.length === 0) return EXPERIENCES;

    return EXPERIENCES.filter((exp) =>
      matchMode === 'all'
        ? activeTags.every((t) => t.roleIds.includes(exp.id))
        : activeTags.some((t) => t.roleIds.includes(exp.id))
    );
  }, [selectedTagIds, matchMode]);

  const activeModalList =
    filteredExperiences.length > 0 ? filteredExperiences : EXPERIENCES;

  const modalIndex = activeModalList.findIndex((e) => e.id === modalExpId);
  const modalExperience = modalIndex >= 0 ? activeModalList[modalIndex] : null;

  useEffect(() => {
    if (!modalExperience) return;
    telemetryAdapter.openItem('experience', {
      targetId: modalExperience.id,
      targetLabel: `${modalExperience.company} — ${modalExperience.role}`,
      openEvent: 'experience_open',
      closeEvent: 'experience_close',
    });
    return () => {
      telemetryAdapter.closeItem('experience');
    };
  }, [modalExperience?.id]);

  useEffect(() => {
    if (cvOpen) {
      telemetryAdapter.trackAction('resume_preview', {
        targetId: 'resume-modal',
        targetLabel: 'Resume Preview Modal',
      });
    }
  }, [cvOpen]);

  const openExperienceModal = useCallback((expId) => {
    setIsInstantBizModal(false);
    setModalExpId(expId);
    syncBrowserUrl('business', 'push', { exp: expId });
  }, []);

  const closeExperienceModal = useCallback(() => {
    setIsInstantBizModal(false);
    setModalExpId(null);
    syncBrowserUrl('business', 'replace');
  }, []);

  const openResumeModal = useCallback(() => {
    setIsInstantBizModal(false);
    setCvOpen(true);
    syncBrowserUrl('business', 'push', { resume: '1' });
  }, []);

  const closeResumeModal = useCallback(() => {
    setIsInstantBizModal(false);
    setCvOpen(false);
    syncBrowserUrl(portfolioMode, 'replace');
  }, [portfolioMode]);

  const handleModalNavigate = useCallback(
    (delta) => {
      if (activeModalList.length <= 1) return;
      setIsInstantBizModal(false);
      setModalExpId((prevId) => {
        const currentIdx = activeModalList.findIndex((e) => e.id === prevId);
        const nextId =
          currentIdx === -1
            ? activeModalList[0]?.id ?? null
            : activeModalList[
                (currentIdx + delta + activeModalList.length) %
                  activeModalList.length
              ].id;
        if (nextId) syncBrowserUrl('business', 'replace', { exp: nextId });
        return nextId;
      });
    },
    [activeModalList]
  );

  const handleSwitchMode = useCallback(
    (e) => {
      if (switchTransition) return;

      let originX = window.innerWidth / 2;
      let originY = 44;
      if (e && e.currentTarget) {
        const rect = e.currentTarget.getBoundingClientRect();
        originX = rect.left + rect.width / 2;
        originY = rect.top + rect.height / 2;
      }

      const targetMode = portfolioMode === 'business' ? 'creative' : 'business';
      telemetryAdapter.trackAction('mode_switch', {
        targetId:
          targetMode === 'creative'
            ? 'business_to_portfolio'
            : 'portfolio_to_business',
        targetLabel:
          targetMode === 'creative'
            ? '/business → /portfolio'
            : '/portfolio → /business',
      });
      setModalExpId(null);
      setCvOpen(false);

      transitionTimersRef.current.forEach((id) => clearTimeout(id));
      transitionTimersRef.current = [];

      setSwitchTransition({
        targetMode,
        originX,
        originY,
        phase: 'in',
      });

      const swapTimer = setTimeout(() => {
        setPortfolioMode(targetMode);
        syncBrowserUrl(targetMode, 'push');
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, 500);

      const revealTimer = setTimeout(() => {
        setSwitchTransition((prev) =>
          prev ? { ...prev, phase: 'out' } : null
        );
      }, 590);

      const cleanupTimer = setTimeout(() => {
        setSwitchTransition(null);
      }, 1080);

      transitionTimersRef.current = [swapTimer, revealTimer, cleanupTimer];
    },
    [portfolioMode, switchTransition]
  );

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);


  if (isAdminRoute) {
    return (
      <>
        <AppleStyleSystem />
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#F5F5F7] text-[#515154] flex items-center justify-center text-xs font-medium">
              Loading admin console...
            </div>
          }
        >
          <AdminDashboard />
        </Suspense>
      </>
    );
  }

  return (
    <>
      <AppleStyleSystem />

      {portfolioMode === 'creative' ? (
        <Suspense
          fallback={
            <div
              className="min-h-screen bg-[#0C0E14]"
              aria-busy="true"
              aria-label="Loading Creative Mode"
            />
          }
        >
          <CreativeModeView
            onSwitchMode={handleSwitchMode}
            isSwitching={Boolean(switchTransition)}
            onCopy={handleCopy}
            copiedKey={copiedKey}
            isExternalOverlayOpen={cvOpen}
          />
        </Suspense>
      ) : (
        !(isInstantBizModal && (modalExperience || cvOpen)) && (
          <div
            className={`animate-mode-in ${
              modalExperience || cvOpen ? 'app-bg-frozen' : ''
            }`}
          >
            <BusinessModeView
              profile={PROFILE}
              competencyTags={COMPETENCY_TAGS}
              filteredExperiences={filteredExperiences}
              selectedTagIds={selectedTagIds}
              matchMode={matchMode}
              onToggleTag={toggleSelectTag}
              onSetMatchMode={setMatchMode}
              onClearTags={() => setSelectedTagIds([])}
              onOpenExperience={openExperienceModal}
              onOpenResume={openResumeModal}
              onSwitchMode={handleSwitchMode}
              onCopy={handleCopy}
              copiedKey={copiedKey}
              scrollToSection={scrollToSection}
              isSwitching={Boolean(switchTransition)}
            />
          </div>
        )
      )}

      {/* Case Study Sheet Modal (Outside animated wrapper so fixed stays viewport-centered) */}
      <CaseStudyModal
        experience={modalExperience}
        currentIndex={modalIndex >= 0 ? modalIndex : 0}
        total={activeModalList.length}
        instant={isInstantBizModal}
        onClose={closeExperienceModal}
        onNavigate={handleModalNavigate}
      />

      {/* Lazy-loaded Printable Resume Modal (Shared across both modes) */}
      {cvOpen && (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 z-50 bg-black/40 sm:bg-black/60"
              aria-busy="true"
              aria-label="Loading resume preview"
            />
          }
        >
          <ResumePreviewModal
            isOpen={cvOpen}
            instant={isInstantBizModal}
            onClose={closeResumeModal}
            tags={COMPETENCY_TAGS}
            onNotify={(msg) => showToast(msg, 2400)}
          />
        </Suspense>
      )}

      {/* Copy Toast Feedback (Shared across both modes) */}
      {toast && (
        <div className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[96] max-w-[calc(100vw-2rem)] px-4 py-2.5 rounded-full bg-[#1D1D1F] border border-white/15 text-white text-xs font-medium shadow-lg flex items-center gap-2 animate-toast">
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* Fullscreen Kinetic Radial Portal Transition Overlay */}
      <SwitchPortalOverlay transition={switchTransition} />
    </>
  );
}