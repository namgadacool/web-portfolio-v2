import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from 'react';
import {
  Download,
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Copy,
  GraduationCap,
  Award,
  Printer,
  Plus,
  Pencil,
  Trash2,
  Tag,
  SlidersHorizontal,
  RotateCcw,
  Search,
  Zap,
  Sparkles,
  Flame,
  Palette,
  Play,
} from 'lucide-react';

// ============================================================================
// 1. DATA LAYER (SINGLE SOURCE OF TRUTH — EDIT HERE WITHOUT TOUCHING UI CODE)
// ============================================================================

const PROFILE = {
  name: 'Lê Hoàng Nam',
  upperName: 'LÊ HOÀNG NAM',
  initials: 'LN',
  title: 'Digital Marketing & Recruitment Marketing',
  location: 'Ngõ Trạm, Hoàn Kiếm, Hà Nội',
  // Khi deploy bằng Vite/Vercel, bạn chỉ cần bỏ file CV gốc vào thư mục public/
  // rồi điền '/Resume_HoangNamLe.pdf' vào đây để tải thẳng file gốc.
  // Để trống ('') = tự động tạo và tải file PDF A4 chuẩn từ dữ liệu trên web.
  resumePdfUrl: '/Resume_HoangNamLe.pdf',
  resumeFileName: 'Resume_HoangNamLe.pdf',
  summary:
    'Digital Marketing student at Foreign Trade University with experience in social media content execution, campaign planning, editorial development, and event communications. Combines creative production with cross-functional coordination to deliver integrated marketing communications.',
  contact: {
    email: 'namlehoang.work@gmail.com',
    phone: '(+84) 963 276 885',
    address: 'Ngõ Trạm, Hoàn Kiếm, Hà Nội',
  },
  education: [
    {
      school: 'Foreign Trade University',
      degree: 'Major in Digital Marketing',
      period: 'Aug 2023 – Present',
      note: 'Expected Graduation 2027',
      scoreLabel: 'CGPA',
      scoreValue: '3.82 / 4.0',
    },
    {
      school: 'Nguyen Trai High School for the Gifted',
      degree: 'High School Diploma, English Major',
      period: 'Aug 2020 – June 2023',
      note: 'English Specialized Track',
      scoreLabel: 'GPA',
      scoreValue: '9.0 / 10',
    },
  ],
  credentials: [{ label: 'English Proficiency', value: 'IELTS 8.0' }],
};

// Default customizable competency tags linked to experience IDs
const INITIAL_TAGS = [
  {
    id: 'employer-branding',
    label: 'Employer branding & communications',
    roleIds: ['viettel-group'],
  },
  {
    id: 'recruitment-campaigns',
    label: 'Recruitment campaign execution',
    roleIds: ['viettel-group'],
  },
  {
    id: 'social-media-content',
    label: 'Social media content',
    roleIds: ['viettel-group', 'ftu-admissions', 'ftu-community-forum'],
  },
  {
    id: 'event-marketing',
    label: 'Event marketing & communications',
    roleIds: ['viettel-group', 'ftu-admissions'],
  },
  {
    id: 'content-planning',
    label: 'Content planning & development',
    roleIds: ['viettel-group', 'ftu-admissions', 'ftu-community-forum'],
  },
];

const TAGS_STORAGE_KEY = 'lhn_portfolio_custom_tags_v2';

// Core Work Experiences strictly from CV (no unrequested job-interest grouping)
const EXPERIENCES = [
  {
    id: 'viettel-group',
    company: 'Viettel Group',
    subUnit: 'Employer Branding & Talent Acquisition',
    role: 'Employer Branding Intern',
    period: 'Mar 2026 – Oct 2026',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(56, 189, 248, 0.34) 0%, rgba(79, 70, 229, 0.24) 42%, transparent 72%)',
    spotlightColor: 'rgba(99, 102, 241, 0.24)',
    previewSummary:
      'Executed multi-channel recruitment content and end-to-end event communications for Viettel Talent 2026 and Viettel AI Race 2026.',
    channels: ['Facebook', 'LinkedIn', 'YouTube'],
    highlights: ['Viettel Talent 2026', 'Viettel AI Race 2026'],
    whoIWorkFor: {
      organization: 'Viettel Group',
      sector: 'Telecommunications, Technology & Digital Services',
      context:
        'Viettel Group is Vietnam’s leading telecommunications and technology corporation, running flagship national talent acquisition initiatives—including Viettel Talent 2026 and Viettel AI Race 2026—to attract top young tech and business talent.',
    },
    whatIDid: {
      overview:
        'Supported integrated employer branding across social media calendars, creative asset production, and full-cycle event communications.',
      responsibilities: [
        {
          title: 'Recruitment campaign execution',
          detail:
            'Supported content execution for recruitment campaigns and contributed to content calendar planning across major programs, including Viettel Talent 2026 and Viettel AI Race 2026 (Facebook, LinkedIn, and YouTube).',
        },
        {
          title: 'Event marketing & communications',
          detail:
            'Supported the planning and execution of major events within Viettel Talent 2026 and Viettel AI Race 2026, covering pre-event communications, participant coordination, on-site event support, and post-event communications.',
        },
        {
          title: 'Creative content production',
          detail:
            'Produced visual and video assets as needed and collaborated with internal teams to deliver campaign and event materials across digital channels.',
        },
      ],
      deliverables: [
        'Content Calendar Planning',
        'Recruitment Social Assets',
        'Event Comms (Pre / On-site / Post)',
        'Visual & Video Production',
      ],
    },
    whatIsMyImpact: {
      metrics: [
        { value: '2', label: 'Flagship National Programs' },
        { value: '3', label: 'Digital Channels Managed' },
        { value: '[Update]', label: 'Campaign Reach / Applicants' },
      ],
      qualitative:
        'Ensured cohesive brand messaging and reliable cross-functional delivery across recruitment campaigns and live events for Viettel’s flagship youth programs.',
    },
  },
  {
    id: 'ftu-admissions',
    company: 'Foreign Trade University',
    subUnit: 'Office of Training Management',
    role: 'Campus Communications & Event Collaborator',
    period: 'Nov 2024 – Oct 2025',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(99, 102, 241, 0.36) 0%, rgba(168, 85, 247, 0.22) 45%, transparent 72%)',
    spotlightColor: 'rgba(129, 140, 248, 0.24)',
    previewSummary:
      'Coordinated university admissions campaigns, prospective student outreach events, and multimedia promotional content across Facebook, YouTube, and Zalo.',
    channels: ['Facebook', 'YouTube', 'Zalo'],
    highlights: ['Admissions Outreach', 'Multimedia Campaigns'],
    whoIWorkFor: {
      organization: 'Foreign Trade University | Office of Training Management',
      sector: 'Higher Education & Academic Administration',
      context:
        'The Office of Training Management oversees undergraduate admissions, academic information, and official outreach communications connecting Foreign Trade University with prospective students and parents nationwide.',
    },
    whatIDid: {
      overview:
        'Combined on-ground event coordination with official multimedia production to deliver clear, timely admissions communications.',
      responsibilities: [
        {
          title: 'Admissions & outreach',
          detail:
            'Supported university admissions campaigns and outreach events, coordinating event operations and communications to engage prospective students.',
        },
        {
          title: 'Multimedia content',
          detail:
            'Produced visual and video content for university promotional campaigns across official channels (Facebook, YouTube, and Zalo).',
        },
        {
          title: 'Campaign coordination',
          detail:
            'Aligned messaging and coordinated event activities with team members to ensure consistent communications and smooth execution.',
        },
      ],
      deliverables: [
        'Admissions Outreach Events',
        'Promotional Visuals & Videos',
        'Multi-Channel Messaging Alignment',
        'On-site Operations Support',
      ],
    },
    whatIsMyImpact: {
      metrics: [
        { value: '12 mo', label: 'Full Admissions Cycle' },
        { value: '3', label: 'Official University Platforms' },
        { value: '[Update]', label: 'Prospective Students Reached' },
      ],
      qualitative:
        'Maintained consistent official messaging and smooth on-ground operations throughout key university admissions outreach milestones.',
    },
  },
  {
    id: 'ftu-community-forum',
    company: 'FTU Community Forum',
    subUnit: 'Media Department',
    role: 'Deputy of Media Department',
    period: 'Nov 2024 – Oct 2025',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(14, 165, 233, 0.34) 0%, rgba(16, 185, 129, 0.2) 45%, transparent 72%)',
    spotlightColor: 'rgba(14, 165, 233, 0.24)',
    previewSummary:
      'Led content planning, visual/video creative coordination, and cross-team publishing schedules for student community engagement campaigns.',
    channels: ['Facebook', 'YouTube'],
    highlights: ['Media Leadership', 'Community Campaigns'],
    whoIWorkFor: {
      organization: 'Foreign Trade University Community Forum',
      sector: 'Student Media & Digital Community',
      context:
        'Foreign Trade University Community Forum is an active student-run communication platform connecting FTU students through campus news, community engagement initiatives, and promotional campaigns.',
    },
    whatIDid: {
      overview:
        'Stepped into a leadership role coordinating editorial calendars, creative asset development, and cross-team media execution.',
      responsibilities: [
        {
          title: 'Social media campaigns',
          detail:
            'Coordinated content planning and execution for community engagement and promotional campaigns across Facebook and YouTube.',
        },
        {
          title: 'Creative production',
          detail:
            'Coordinated the development of visual and video content to support campaign objectives and core messaging.',
        },
        {
          title: 'Team coordination',
          detail:
            'Worked across teams to manage content delivery, creative assets, and consistent publication schedules.',
        },
      ],
      deliverables: [
        'Social Campaign Roadmaps',
        'Visual & Video Direction',
        'Asset & Schedule Management',
        'Cross-Team Media Coordination',
      ],
    },
    whatIsMyImpact: {
      metrics: [
        { value: '1 yr', label: 'Department Leadership' },
        { value: '2', label: 'Core Social Platforms' },
        { value: '[Update]', label: 'Engagement / Views Growth' },
      ],
      qualitative:
        'Streamlined cross-team creative delivery and maintained consistent publication cadences to strengthen student community engagement.',
    },
  },
];

// ============================================================================
// 1B. PLACEHOLDER DESIGN PORTFOLIO DATA (CREATIVE / ENERGETIC MODE)
// ============================================================================

const CREATIVE_PROJECTS = [
  {
    id: 'pulse-fest-2026',
    number: '01',
    title: 'PULSE FEST 2026',
    category: 'Brand Identity · Stage Motion',
    year: '2026',
    accent: '#D4FF00',
    artworkType: 'acid-grid',
    summary:
      'High-voltage visual identity, kinetic poster system, and LED stage motion graphics crafted for an underground electronic & youth culture festival.',
    brief:
      'Concept showcase: Building a reactive typographic system that scales seamlessly from wristbands and social reels to 18-meter mainstage visuals.',
    deliverables: [
      'Visual Identity',
      'Kinetic Posters',
      'Social Reels',
      'Stage LED Pack',
    ],
    palette: ['#08080A', '#D4FF00', '#3B82F6', '#FFFFFF'],
    spanClass: 'md:col-span-7',
  },
  {
    id: 'kinetic-type-lab',
    number: '02',
    title: 'KINETIC TYPE LAB',
    category: 'Experimental Typography · Posters',
    year: '2026',
    accent: '#FF4D00',
    artworkType: 'hyper-type',
    summary:
      'A 12-part poster playground exploring Swiss grids colliding with distorted neo-grotesque typography, halftone grain, and hyper-orange ink.',
    brief:
      'Concept showcase: Pushing editorial legibility to the edge through rhythmic repetition, stark negative space, and bold print-first textures.',
    deliverables: ['12 Poster Series', 'Variable Type Motion', 'Zine Layout'],
    palette: ['#111114', '#FF4D00', '#F5F5F0', '#27272A'],
    spanClass: 'md:col-span-5',
  },
  {
    id: 'nova-roasters',
    number: '03',
    title: 'NOVA COLD BREW',
    category: 'Packaging · Campaign Art Direction',
    year: '2025',
    accent: '#38BDF8',
    artworkType: 'cobalt-chrome',
    summary:
      'Tactile chrome-foil packaging and bold OOH launch visuals positioning specialty cold brew as an everyday creative fuel for Gen-Z builders.',
    brief:
      'Concept showcase: Ditching muted cafe clichés in favor of electric cobalt gradients, crisp technical typography, and punchy campaign copy.',
    deliverables: [
      'Can Packaging',
      'OOH Key Visuals',
      'Launch Lookbook',
      'Merch Drop',
    ],
    palette: ['#060B19', '#2563EB', '#38BDF8', '#E0F2FE'],
    spanClass: 'md:col-span-5',
  },
  {
    id: 'synth-social-drop',
    number: '04',
    title: 'NOISE // DIGITAL DROP',
    category: 'Social Campaign · Art Direction',
    year: '2025',
    accent: '#FF2E93',
    artworkType: 'magenta-wave',
    summary:
      'Multi-format social launch toolkit blending brutalist stickers, kinetic transitions, and fast-paced editorial storytelling for a streetwear capsule.',
    brief:
      'Concept showcase: Designing modular Figma & motion templates so campaign assets drop at cultural speed without losing visual cohesion.',
    deliverables: [
      'Art Direction',
      'IG / TikTok System',
      'Sticker Pack',
      'Teaser Reel',
    ],
    palette: ['#0E0812', '#FF2E93', '#A855F7', '#FDE047'],
    spanClass: 'md:col-span-7',
  },
];

const CREATIVE_DISCIPLINES = [
  'ART DIRECTION',
  'BRAND WORLDS',
  'KINETIC TYPE',
  'CAMPAIGN VISUALS',
  'MOTION & REELS',
  'PACKAGING',
  'SOCIAL CULTURE',
  'VISUAL SYSTEMS',
];

const CREATIVE_SWATCHES = [
  { name: 'ACID VOLT', hex: '#D4FF00', textDark: true },
  { name: 'HYPER ORANGE', hex: '#FF4D00', textDark: false },
  { name: 'ELECTRIC COBALT', hex: '#2563EB', textDark: false },
  { name: 'MAGENTA POP', hex: '#FF2E93', textDark: false },
  { name: 'OBSIDIAN', hex: '#08080A', textDark: false },
];

// ============================================================================
// 2. HELPERS & GLOBAL DESIGN SYSTEM STYLES
// ============================================================================

const normalizeText = (str) =>
  String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const formatIndex = (idx) => String(idx + 1).padStart(2, '0');

const AppleStyleSystem = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Syne:wght@600;700;800&display=swap');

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

    .apple-glass {
      background: rgba(255, 255, 255, 0.72);
      backdrop-filter: saturate(180%) blur(24px);
      -webkit-backdrop-filter: saturate(180%) blur(24px);
      border: 1px solid rgba(255, 255, 255, 0.85);
      box-shadow:
        0 8px 32px rgba(15, 23, 42, 0.06),
        inset 0 1px 0 rgba(255, 255, 255, 0.9);
    }

    .apple-glass-card {
      background: rgba(255, 255, 255, 0.78);
      backdrop-filter: saturate(160%) blur(20px);
      -webkit-backdrop-filter: saturate(160%) blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow:
        0 10px 30px rgba(15, 23, 42, 0.05),
        inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    /* Dynamic Expanding Experience Card (GPU-accelerated, zero layout jitter) */
    .exp-card-shell {
      position: relative;
      transform: perspective(1200px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(var(--ty, 0px));
      transition:
        flex-grow 520ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 360ms ease;
      will-change: flex-grow, transform;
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
        transform: translateY(18px) scale(0.985);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .animate-modal-in {
      animation: modalIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes toastSlideUp {
      from {
        opacity: 0;
        transform: translate(-50%, 14px);
      }
      to {
        opacity: 1;
        transform: translate(-50%, 0);
      }
    }

    .animate-toast {
      animation: toastSlideUp 0.24s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* ======================================================================
       CREATIVE / ENERGETIC MODE & CINEMATIC SWITCH PORTAL TRANSITION
    ====================================================================== */
    .font-syne {
      font-family: 'Syne', 'Inter', sans-serif;
    }

    .font-mono-tech {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }

    .creative-grid-bg {
      background-color: #08080A;
      background-image:
        linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
      background-size: 48px 48px;
    }

    .text-stroke-white {
      -webkit-text-stroke: 1.5px rgba(255, 255, 255, 0.85);
      color: transparent;
    }

    @keyframes marqueeTrack {
      0% { transform: translate3d(0, 0, 0); }
      100% { transform: translate3d(-50%, 0, 0); }
    }

    .animate-marquee {
      display: flex;
      width: max-content;
      animation: marqueeTrack 22s linear infinite;
    }

    .animate-marquee:hover {
      animation-play-state: paused;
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
        transform: translateY(0) scale(1);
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

    .animate-mode-in {
      animation: modeEntrance 540ms cubic-bezier(0.16, 1, 0.3, 1) both;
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
  `}</style>
);

// ============================================================================
// 3. REAL A4 PDF GENERATOR & CLEAN IFRAME PRINT ENGINE (NO CLIPPED/BLANK PAGES)
// ============================================================================

/**
 * Wraps a JPEG byte stream into a spec-compliant single-page A4 PDF 1.4 file.
 * Byte offsets are calculated on exact Uint8Array lengths so the file opens
 * cleanly in macOS Preview, Chrome, Edge, iOS, Android, and Adobe Acrobat.
 */
function buildSinglePageA4Pdf(jpegBytes, imgWidth, imgHeight) {
  const encoder = new TextEncoder();
  const pageWidth = 595.28; // A4 width in pt
  const pageHeight = 841.89; // A4 height in pt

  const chunks = [];
  let byteOffset = 0;

  const pushStr = (str) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    byteOffset += bytes.length;
  };

  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteOffset += bytes.length;
  };

  const offsets = [0]; // Object 0 is always free

  // PDF 1.4 Header + binary marker
  pushStr('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  // 1: Catalog
  offsets.push(byteOffset);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  offsets.push(byteOffset);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Single A4 Page
  offsets.push(byteOffset);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: High-resolution JPEG Image XObject
  offsets.push(byteOffset);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // 5: Page Content Stream (renders image edge-to-edge on A4 canvas)
  const contentStr = `q\n${pageWidth} 0 0 ${pageHeight} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStr);
  offsets.push(byteOffset);
  pushStr(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushStr('endstream\nendobj\n');

  // Cross-reference table
  const xrefOffset = byteOffset;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  // Trailer
  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  const output = new Uint8Array(byteOffset);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

/**
 * Renders the resume onto a crisp 200-DPI A4 offscreen canvas (preserving full
 * Vietnamese Unicode diacritics) and packages it into a downloadable PDF Blob.
 */
function generateResumePdfBlob(tags) {
  const W = 1654; // 200 DPI A4 width
  const H = 2339; // 200 DPI A4 height
  const marginX = 112;
  const contentW = W - marginX * 2;
  const fontFamily =
    '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Crisp white paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'top';

  const drawWrapped = (text, x, startY, maxWidth, lineHeight) => {
    const words = String(text || '').split(/\s+/);
    let line = '';
    let y = startY;
    for (let i = 0; i < words.length; i += 1) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = words[i];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  };

  const drawSectionHeader = (label, startY) => {
    ctx.fillStyle = '#4F46E5';
    ctx.font = `700 19px ${fontFamily}`;
    ctx.fillText(label, marginX, startY);
    ctx.fillStyle = '#E5E7EB';
    ctx.fillRect(marginX, startY + 28, contentW, 2);
    return startY + 44;
  };

  let y = 100;

  // Header Block
  ctx.fillStyle = '#111827';
  ctx.font = `700 48px ${fontFamily}`;
  ctx.fillText(PROFILE.upperName, marginX, y);
  y += 60;

  ctx.fillStyle = '#4F46E5';
  ctx.font = `600 24px ${fontFamily}`;
  ctx.fillText(PROFILE.title, marginX, y);
  y += 38;

  ctx.fillStyle = '#4B5563';
  ctx.font = `400 20px ${fontFamily}`;
  ctx.fillText(
    `${PROFILE.contact.email}   |   ${PROFILE.contact.phone}   |   ${PROFILE.contact.address}`,
    marginX,
    y
  );
  y += 38;

  ctx.fillStyle = '#1D1D1F';
  ctx.fillRect(marginX, y, contentW, 3);
  y += 32;

  // Professional Summary
  y = drawSectionHeader('PROFESSIONAL SUMMARY', y);
  ctx.fillStyle = '#1F2937';
  ctx.font = `400 21px ${fontFamily}`;
  y = drawWrapped(PROFILE.summary, marginX, y, contentW, 32);
  y += 28;

  // Work Experience
  y = drawSectionHeader('WORK EXPERIENCE', y);

  EXPERIENCES.forEach((exp) => {
    ctx.fillStyle = '#111827';
    ctx.font = `700 23px ${fontFamily}`;
    ctx.fillText(exp.role, marginX, y);

    const roleWidth = ctx.measureText(exp.role).width;
    ctx.fillStyle = '#4B5563';
    ctx.font = `500 22px ${fontFamily}`;
    ctx.fillText(`  —  ${exp.company}`, marginX + roleWidth, y + 1);

    // Right-aligned period
    ctx.fillStyle = '#6B7280';
    ctx.font = `600 19px ${fontFamily}`;
    const periodWidth = ctx.measureText(exp.period).width;
    ctx.fillText(exp.period, marginX + contentW - periodWidth, y + 3);
    y += 36;

    exp.whatIDid.responsibilities.forEach((resp) => {
      const bulletX = marginX + 10;
      const textX = marginX + 32;
      const maxBulletW = contentW - 32;

      ctx.fillStyle = '#4F46E5';
      ctx.font = `700 20px ${fontFamily}`;
      ctx.fillText('•', bulletX, y);

      ctx.fillStyle = '#1F2937';
      ctx.font = `400 20px ${fontFamily}`;
      y = drawWrapped(
        `${resp.title}: ${resp.detail}`,
        textX,
        y,
        maxBulletW,
        30
      );
      y += 8;
    });

    y += 18;
  });

  // Two-column bottom section: Education & Core Competencies
  y += 6;
  const colGap = 56;
  const colW = (contentW - colGap) / 2;
  const rightColX = marginX + colW + colGap;

  // Left Column: Education
  ctx.fillStyle = '#4F46E5';
  ctx.font = `700 19px ${fontFamily}`;
  ctx.fillText('EDUCATION', marginX, y);
  ctx.fillStyle = '#E5E7EB';
  ctx.fillRect(marginX, y + 28, colW, 2);

  let leftY = y + 44;
  PROFILE.education.forEach((edu) => {
    ctx.fillStyle = '#111827';
    ctx.font = `700 21px ${fontFamily}`;
    leftY = drawWrapped(edu.school, marginX, leftY, colW, 28);

    ctx.fillStyle = '#374151';
    ctx.font = `500 19px ${fontFamily}`;
    leftY = drawWrapped(edu.degree, marginX, leftY + 2, colW, 26);

    ctx.fillStyle = '#6B7280';
    ctx.font = `400 18px ${fontFamily}`;
    leftY = drawWrapped(
      `${edu.period}  ·  ${edu.scoreLabel}: ${edu.scoreValue}`,
      marginX,
      leftY + 2,
      colW,
      26
    );
    leftY += 18;
  });

  // Right Column: Core Competencies & Credentials
  ctx.fillStyle = '#4F46E5';
  ctx.font = `700 19px ${fontFamily}`;
  ctx.fillText('CORE COMPETENCIES & CREDENTIALS', rightColX, y);
  ctx.fillStyle = '#E5E7EB';
  ctx.fillRect(rightColX, y + 28, colW, 2);

  let rightY = y + 44;
  const competencyItems = [...tags.map((t) => t.label), 'IELTS: 8.0'];
  competencyItems.forEach((item) => {
    ctx.fillStyle = '#4F46E5';
    ctx.font = `700 20px ${fontFamily}`;
    ctx.fillText('•', rightColX + 6, rightY);

    ctx.fillStyle = '#1F2937';
    ctx.font = `400 20px ${fontFamily}`;
    rightY = drawWrapped(item, rightColX + 28, rightY, colW - 28, 30);
    rightY += 6;
  });

  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
  const base64 = dataUrl.split(',')[1];
  const binaryStr = window.atob(base64);
  const jpegBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i += 1) {
    jpegBytes[i] = binaryStr.charCodeAt(i);
  }

  const pdfBytes = buildSinglePageA4Pdf(jpegBytes, W, H);
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

/**
 * Clean isolated iframe printer (eliminates blank trailing pages & clipped modals).
 */
function printCleanResumeDocument(tags) {
  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(PROFILE.name)} — Resume</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    color: #1D1D1F;
    font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
    font-size: 10.5pt;
    line-height: 1.45;
  }
  .header { border-bottom: 1.5px solid #1D1D1F; padding-bottom: 10px; margin-bottom: 14px; }
  h1 { margin: 0; font-size: 20pt; letter-spacing: -0.02em; }
  .subtitle { margin: 2px 0 6px; color: #4F46E5; font-weight: 600; font-size: 11pt; }
  .meta { font-size: 9.5pt; color: #555; }
  h2 {
    margin: 14px 0 6px;
    font-size: 9pt;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #4F46E5;
    border-bottom: 1px solid #E5E7EB;
    padding-bottom: 3px;
  }
  .role-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-top: 10px; }
  .role-title { font-weight: 700; font-size: 10.5pt; }
  .role-company { font-weight: 400; color: #555; }
  .role-period { font-size: 9.5pt; color: #666; white-space: nowrap; }
  ul { margin: 4px 0 0; padding-left: 16px; }
  li { margin-bottom: 3px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 8px; }
  .edu-item { margin-bottom: 8px; }
  .edu-school { font-weight: 700; }
  .edu-meta { color: #666; font-size: 9.5pt; }
</style>
</head>
<body>
  <div class="header">
    <h1>${esc(PROFILE.upperName)}</h1>
    <div class="subtitle">${esc(PROFILE.title)}</div>
    <div class="meta">${esc(PROFILE.contact.email)} | ${esc(PROFILE.contact.phone)} | ${esc(PROFILE.contact.address)}</div>
  </div>
  <h2>Professional Summary</h2>
  <p style="margin:0;">${esc(PROFILE.summary)}</p>
  <h2>Work Experience</h2>
  ${EXPERIENCES.map(
    (exp) => `
    <div class="role-head">
      <div class="role-title">${esc(exp.role)} <span class="role-company">— ${esc(exp.company)}</span></div>
      <div class="role-period">${esc(exp.period)}</div>
    </div>
    <ul>
      ${exp.whatIDid.responsibilities
        .map(
          (r) =>
            `<li><strong>${esc(r.title)}:</strong> ${esc(r.detail)}</li>`
        )
        .join('')}
    </ul>`
  ).join('')}
  <div class="grid">
    <div>
      <h2>Education</h2>
      ${PROFILE.education
        .map(
          (edu) => `
        <div class="edu-item">
          <div class="edu-school">${esc(edu.school)}</div>
          <div>${esc(edu.degree)}</div>
          <div class="edu-meta">${esc(edu.period)} · ${esc(edu.scoreLabel)}: ${esc(edu.scoreValue)}</div>
        </div>`
        )
        .join('')}
    </div>
    <div>
      <h2>Core Competencies &amp; Credentials</h2>
      <ul>
        ${tags.map((t) => `<li>${esc(t.label)}</li>`).join('')}
        <li>IELTS: 8.0</li>
      </ul>
    </div>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    window.print();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1000);
    }
  }, 150);
}

// ============================================================================
// 4. DYNAMIC HOVER-EXPANDING EXPERIENCE CARD
// ============================================================================

const ExperienceCard = ({
  exp,
  displayNumber,
  isExpanded,
  isCompressed,
  isSingleResult,
  matchedTags,
  onMouseEnter,
  onMouseLeave,
  onOpen,
}) => {
  const cardRef = useRef(null);

  const handlePointerMove = (e) => {
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;

    node.style.setProperty('--mx', `${x.toFixed(1)}px`);
    node.style.setProperty('--my', `${y.toFixed(1)}px`);
    node.style.setProperty('--rx', `${(-py * 4.2).toFixed(2)}deg`);
    node.style.setProperty('--ry', `${(px * 4.2).toFixed(2)}deg`);
    node.style.setProperty('--ty', '-6px');
  };

  const handlePointerLeave = () => {
    const node = cardRef.current;
    if (node) {
      node.style.setProperty('--rx', '0deg');
      node.style.setProperty('--ry', '0deg');
      node.style.setProperty('--ty', '0px');
    }
    onMouseLeave();
  };

  const flexStyle = isSingleResult
    ? { flexGrow: 1, flexBasis: '0%' }
    : {
        flexGrow: isExpanded ? 2.25 : isCompressed ? 0.85 : 1,
        flexBasis: '0%',
      };

  return (
    <article
      ref={cardRef}
      role="button"
      tabIndex={0}
      aria-label={`Open case study for ${exp.role} at ${exp.company}`}
      onMouseEnter={onMouseEnter}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      onFocus={onMouseEnter}
      onBlur={handlePointerLeave}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      style={{
        ...flexStyle,
        '--spot-color': exp.spotlightColor,
      }}
      className={`exp-card-shell group min-w-0 rounded-[28px] overflow-hidden cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-[#4F46E5] min-h-[340px] lg:h-[400px] flex flex-col justify-between p-6 sm:p-7 ${
        isExpanded
          ? 'border border-white/15 shadow-[0_28px_64px_rgba(15,23,42,0.28)]'
          : 'apple-glass-card hover:border-white'
      }`}
    >
      {/* Cross-Fading Dark Liquid Glass Layer (Prevents abrupt color jump) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px] bg-[#161619] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ opacity: isExpanded ? 1 : 0 }}
      />

      {/* Ambient Color Glow inside Dark Glass State */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-500"
        style={{
          background: exp.accentGlow,
          opacity: isExpanded ? 1 : 0,
        }}
      />

      {/* Cursor-Tracking Frosted Spotlight */}
      <div
        aria-hidden="true"
        className="exp-spotlight pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300"
        style={{ opacity: isExpanded ? 1 : 0 }}
      />

      {/* Top Row: Auto-Numbering & Period */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span
          className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[11px] font-mono-tech font-semibold tracking-wider transition-colors duration-300 ${
            isExpanded
              ? 'bg-white/12 text-white border border-white/15'
              : 'bg-black/[0.05] text-[#1D1D1F]'
          }`}
        >
          {displayNumber}
        </span>

        <span
          className={`text-[11px] sm:text-xs font-medium tracking-tight truncate transition-colors duration-300 ${
            isExpanded ? 'text-white/65' : 'text-[#6E6E73]'
          }`}
        >
          {exp.period}
        </span>
      </div>

      {/* Middle & Bottom Content */}
      <div className="relative z-10 mt-6 flex flex-col justify-end flex-1">
        <p
          className={`text-xs font-semibold uppercase tracking-[0.12em] mb-1.5 transition-colors duration-300 ${
            isExpanded ? 'text-indigo-300' : 'text-[#4F46E5]'
          }`}
        >
          {exp.company}
        </p>

        <h3
          className={`text-xl sm:text-2xl font-semibold tracking-tight leading-snug transition-colors duration-300 ${
            isExpanded ? 'text-white' : 'text-[#1D1D1F]'
          }`}
        >
          {exp.role}
        </h3>

        <p
          className={`mt-1 text-xs transition-colors duration-300 ${
            isExpanded ? 'text-white/55' : 'text-[#6E6E73]'
          }`}
        >
          {exp.subUnit}
        </p>

        {/* Condensed Hover Preview Drawer (Reveals smoothly when expanded or on single card) */}
        <div
          className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isExpanded || isSingleResult
              ? 'max-h-[220px] opacity-100 mt-4'
              : 'max-h-0 opacity-0 mt-0 lg:max-h-0 max-lg:max-h-[160px] max-lg:opacity-100 max-lg:mt-4'
          }`}
        >
          <p
            className={`text-xs sm:text-[13.5px] leading-relaxed line-clamp-3 transition-colors duration-300 ${
              isExpanded ? 'text-white/80' : 'text-[#424245]'
            }`}
          >
            {exp.previewSummary}
          </p>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {exp.highlights.map((item) => (
              <span
                key={item}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                  isExpanded
                    ? 'bg-white/10 text-white/90 border border-white/15'
                    : 'bg-black/[0.04] text-[#424245]'
                }`}
              >
                {item}
              </span>
            ))}
            {exp.channels.map((ch) => (
              <span
                key={ch}
                className={`px-2.5 py-1 rounded-full text-[11px] transition-colors ${
                  isExpanded
                    ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/20'
                    : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>

        {/* Matched Custom Tags Pill Indicator (if user filtered by tag) */}
        {matchedTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {matchedTags.map((tag) => (
              <span
                key={tag.id}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                  isExpanded
                    ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                <Tag className="w-2.5 h-2.5" />
                <span>{tag.label}</span>
              </span>
            ))}
          </div>
        )}

        {/* Footer Action Prompt */}
        <div
          className={`mt-5 pt-4 border-t flex items-center justify-between transition-colors duration-300 ${
            isExpanded ? 'border-white/12' : 'border-black/[0.07]'
          }`}
        >
          <span
            className={`text-xs font-medium transition-colors duration-300 ${
              isExpanded ? 'text-white' : 'text-[#424245]'
            }`}
          >
            {isExpanded ? 'Open full case study' : 'View details'}
          </span>
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
              isExpanded
                ? 'bg-white text-[#1D1D1F] translate-x-0.5 -translate-y-0.5'
                : 'bg-black/[0.05] text-[#1D1D1F] group-hover:bg-[#1D1D1F] group-hover:text-white'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </article>
  );
};

// ============================================================================
// 5. CASE STUDY MODAL (3 MANDATORY BLOCKS: WHO / WHAT / IMPACT)
// ============================================================================

const CaseStudyModal = ({
  experience,
  currentIndex,
  total,
  onClose,
  onNavigate,
}) => {
  const scrollRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!experience) return;
    setProgress(0);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && total > 1) onNavigate(1);
      if (e.key === 'ArrowLeft' && total > 1) onNavigate(-1);
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [experience, total, onClose, onNavigate]);

  if (!experience) return null;

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setProgress(max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 100);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${experience.role} at ${experience.company}`}
    >
      {/* Frosted Dark Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-md transition-opacity"
      />

      {/* Apple Sheet Container */}
      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[30px] bg-white/95 backdrop-blur-2xl border border-white shadow-[0_32px_90px_rgba(15,23,42,0.28)] overflow-hidden animate-modal-in">
        {/* Reading Progress Bar */}
        <div className="h-[3px] w-full bg-black/[0.06] shrink-0">
          <div
            className="h-full bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 sm:px-8 py-4 border-b border-black/[0.06] bg-white/85 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="px-2.5 py-1 rounded-full bg-[#1D1D1F] text-white font-mono-tech text-[11px] font-semibold">
              {formatIndex(currentIndex)} / {formatIndex(Math.max(total - 1, 0))}
            </span>
            <div className="truncate">
              <p className="text-xs font-semibold text-[#1D1D1F] truncate">
                {experience.company}
              </p>
              <p className="text-[11px] text-[#6E6E73] truncate">
                {experience.period}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="w-8 h-8 rounded-full bg-black/[0.06] hover:bg-black/[0.12] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Case Study Content */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="overflow-y-auto px-6 sm:px-8 py-7 space-y-8"
        >
          {/* Role Banner */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] mb-2">
              {experience.subUnit}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
              {experience.role}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {experience.channels.map((ch) => (
                <span
                  key={ch}
                  className="px-3 py-1 rounded-full bg-[#F5F5F7] border border-black/[0.06] text-xs font-medium text-[#424245]"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          {/* 01 / WHO I WORK FOR */}
          <section className="rounded-2xl bg-[#F5F5F7] border border-black/[0.05] p-5 sm:p-6">
            <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-2">
              01 / WHO I WORK FOR
            </p>
            <h3 className="text-lg font-semibold text-[#1D1D1F]">
              {experience.whoIWorkFor.organization}
            </h3>
            <p className="text-xs font-medium text-[#6E6E73] mt-0.5 mb-3">
              {experience.whoIWorkFor.sector}
            </p>
            <p className="text-sm text-[#424245] leading-relaxed">
              {experience.whoIWorkFor.context}
            </p>
          </section>

          {/* 02 / WHAT I DID */}
          <section className="space-y-4">
            <div>
              <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-1.5">
                02 / WHAT I DID
              </p>
              <p className="text-sm text-[#424245] leading-relaxed">
                {experience.whatIDid.overview}
              </p>
            </div>

            <div className="space-y-3">
              {experience.whatIDid.responsibilities.map((item, idx) => (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white border border-black/[0.07] p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 w-6 h-6 rounded-full bg-indigo-50 text-[#4F46E5] font-mono-tech text-[11px] font-semibold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-[#1D1D1F]">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs sm:text-sm text-[#515154] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {experience.whatIDid.deliverables.map((d) => (
                <span
                  key={d}
                  className="px-3 py-1 rounded-full bg-indigo-50/80 text-indigo-700 text-xs font-medium"
                >
                  {d}
                </span>
              ))}
            </div>
          </section>

          {/* 03 / WHAT IS MY IMPACT */}
          <section className="rounded-2xl bg-[#161619] text-white p-5 sm:p-6 space-y-5">
            <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-300">
              03 / WHAT IS MY IMPACT
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {experience.whatIsMyImpact.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl bg-white/[0.06] border border-white/10 p-4"
                >
                  <p className="font-mono-tech text-xl sm:text-2xl font-bold text-white">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-[11px] text-white/65 leading-snug">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-sm text-white/80 leading-relaxed border-t border-white/10 pt-4">
              {experience.whatIsMyImpact.qualitative}
            </p>
          </section>
        </div>

        {/* Footer Navigation Between Filtered Roles */}
        {total > 1 && (
          <div className="flex items-center justify-between px-6 sm:px-8 py-3.5 border-t border-black/[0.06] bg-[#FAFAFC] shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-black/[0.04] border border-black/[0.08] text-xs font-medium text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Role</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1D1D1F] hover:bg-[#333336] text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <span>Next Role</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 5A. PRINTABLE RESUME PREVIEW MODAL
// ============================================================================

const ResumePreviewModal = ({ isOpen, onClose, tags, onNotify }) => {
  const [downloadState, setDownloadState] = useState('idle'); // 'idle' | 'generating' | 'done'

  useEffect(() => {
    if (!isOpen) return;
    setDownloadState('idle');
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownloadPdf = () => {
    if (downloadState === 'generating') return;
    setDownloadState('generating');

    try {
      const fileName = PROFILE.resumeFileName || 'Resume_HoangNamLe.pdf';

      // If user configured a real static PDF file in /public, download it directly
      if (PROFILE.resumePdfUrl) {
        const link = document.createElement('a');
        link.href = PROFILE.resumePdfUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // Otherwise build a clean, spec-compliant single-page A4 PDF on the fly
        const pdfBlob = generateResumePdfBlob(tags);
        const blobUrl = URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      }

      setDownloadState('done');
      if (onNotify) onNotify(`Downloaded ${fileName}`);
      setTimeout(() => setDownloadState('idle'), 2000);
    } catch {
      setDownloadState('idle');
      // Safe fallback to clean isolated print dialog
      printCleanResumeDocument(tags);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Resume Preview"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-md"
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[28px] bg-white border border-black/10 shadow-2xl overflow-hidden animate-modal-in">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-black/[0.06] bg-[#FAFAFC]">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#1D1D1F] truncate">
              Resume — {PROFILE.name}
            </p>
            <p className="text-[11px] text-[#6E6E73]">
              A4 Single-Page PDF Ready
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadState === 'generating'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.97] disabled:opacity-60 text-white text-xs font-medium transition-all duration-150 cursor-pointer"
            >
              {downloadState === 'done' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                {downloadState === 'generating'
                  ? 'Creating PDF...'
                  : downloadState === 'done'
                  ? 'PDF Saved'
                  : 'Download PDF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => printCleanResumeDocument(tags)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-black/[0.04] active:scale-[0.97] border border-black/[0.1] text-[#1D1D1F] text-xs font-medium transition-all duration-150 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="w-8 h-8 rounded-full bg-black/[0.06] hover:bg-black/[0.12] active:scale-[0.95] flex items-center justify-center text-[#1D1D1F] transition-all duration-150 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          id="printable-resume"
          className="overflow-y-auto p-6 sm:p-10 text-[#1D1D1F] space-y-6 bg-white"
        >
          <div className="border-b border-black/15 pb-4">
            <h1 className="text-2xl font-bold tracking-tight">
              {PROFILE.upperName}
            </h1>
            <p className="text-sm font-medium text-[#4F46E5] mt-0.5">
              {PROFILE.title}
            </p>
            <p className="text-xs text-[#6E6E73] mt-2">
              {PROFILE.contact.email} | {PROFILE.contact.phone} |{' '}
              {PROFILE.contact.address}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-1.5">
              Professional Summary
            </h2>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#333336]">
              {PROFILE.summary}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-3">
              Work Experience
            </h2>
            <div className="space-y-4">
              {EXPERIENCES.map((exp) => (
                <div key={exp.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {exp.role}{' '}
                      <span className="font-normal text-[#6E6E73]">
                        — {exp.company}
                      </span>
                    </h3>
                    <span className="text-xs text-[#6E6E73]">{exp.period}</span>
                  </div>
                  <ul className="mt-1.5 space-y-1 list-disc pl-4 text-xs text-[#333336] leading-relaxed">
                    {exp.whatIDid.responsibilities.map((r) => (
                      <li key={r.title}>
                        <span className="font-semibold">{r.title}:</span>{' '}
                        {r.detail}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-black/10">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-2">
                Education
              </h2>
              <div className="space-y-2.5">
                {PROFILE.education.map((edu) => (
                  <div key={edu.school} className="text-xs">
                    <p className="font-semibold">{edu.school}</p>
                    <p className="text-[#424245]">{edu.degree}</p>
                    <p className="text-[#6E6E73]">
                      {edu.period} · {edu.scoreLabel}: {edu.scoreValue}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#6E6E73] mb-2">
                Core Competencies &amp; Credentials
              </h2>
              <ul className="space-y-1 text-xs text-[#333336] list-disc pl-4">
                {tags.map((t) => (
                  <li key={t.id}>{t.label}</li>
                ))}
                <li>IELTS: 8.0</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5B. CINEMATIC RADIAL PORTAL OVERLAY (THE "SWITCH" TRANSITION EFFECT)
// ============================================================================

const SwitchPortalOverlay = ({ transition }) => {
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
      {/* Expanding Shockwave Ring originating from the clicked SWITCH button */}
      <div
        className="portal-shockwave fixed w-28 h-28 rounded-full border-2"
        style={{
          left: `${transition.originX}px`,
          top: `${transition.originY}px`,
          borderColor: isToCreative ? '#D4FF00' : '#4F46E5',
          boxShadow: isToCreative
            ? '0 0 42px rgba(212, 255, 0, 0.85), inset 0 0 24px rgba(212, 255, 0, 0.55)'
            : '0 0 42px rgba(79, 70, 229, 0.7), inset 0 0 24px rgba(99, 102, 241, 0.45)',
        }}
      />

      {/* Fullscreen Clip-Path Wipe Curtain */}
      <div
        className={`fixed inset-0 flex items-center justify-center ${
          isOut ? 'portal-curtain-out' : 'portal-curtain-in'
        } ${
          isToCreative
            ? 'bg-[#08080A] text-white'
            : 'bg-[#F5F5F7] text-[#1D1D1F]'
        }`}
      >
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage: isToCreative
              ? 'linear-gradient(to right, rgba(212,255,0,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,255,0,0.065) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(79,70,229,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(79,70,229,0.055) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background: isToCreative
              ? 'radial-gradient(circle at 50% 50%, rgba(212, 255, 0, 0.16) 0%, rgba(59, 130, 246, 0.09) 38%, transparent 70%)'
              : 'radial-gradient(circle at 50% 50%, rgba(79, 70, 229, 0.14) 0%, rgba(56, 189, 248, 0.09) 38%, transparent 70%)',
          }}
        />

        <div className="relative z-10 flex flex-col items-center text-center px-6 portal-label-in">
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-mono-tech font-semibold uppercase tracking-[0.18em] mb-4 ${
              isToCreative
                ? 'bg-[#D4FF00] text-[#08080A] shadow-[0_0_32px_rgba(212,255,0,0.5)]'
                : 'bg-[#1D1D1F] text-white shadow-[0_10px_30px_rgba(0,0,0,0.16)]'
            }`}
          >
            {isToCreative ? (
              <Zap className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>{isToCreative ? 'MODE // 02' : 'MODE // 01'}</span>
          </div>

          <p
            className={`text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight uppercase ${
              isToCreative ? 'font-syne text-white' : 'text-[#1D1D1F]'
            }`}
          >
            {isToCreative ? 'CREATIVE PLAYGROUND' : 'BUSINESS MINIMAL'}
          </p>

          <p
            className={`mt-2 text-xs font-mono-tech uppercase tracking-[0.2em] ${
              isToCreative ? 'text-white/60' : 'text-[#6E6E73]'
            }`}
          >
            {isToCreative
              ? 'LOADING ENERGETIC DESIGN SYSTEM...'
              : 'RESTORING EXECUTIVE EDITORIAL VIEW...'}
          </p>

          <div
            className={`mt-6 w-48 sm:w-64 h-1 rounded-full overflow-hidden ${
              isToCreative ? 'bg-white/10' : 'bg-black/10'
            }`}
          >
            <div
              className={`h-full w-full portal-bar-fill ${
                isToCreative ? 'bg-[#D4FF00]' : 'bg-[#4F46E5]'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5C. GENERATIVE ARTWORK FOR DESIGN PORTFOLIO SHOWCASE CARDS
// ============================================================================

const CreativeArtwork = ({ type, title, number }) => {
  if (type === 'acid-grid') {
    return (
      <div className="relative w-full h-full bg-[#0C0F0A] overflow-hidden select-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 78% 25%, rgba(212,255,0,0.55) 0%, rgba(59,130,246,0.28) 42%, transparent 72%)',
          }}
        />
        <svg
          viewBox="0 0 600 360"
          className="w-full h-full object-cover opacity-95"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern
              id="acidGrid"
              width="36"
              height="36"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 36 0 L 0 0 0 36"
                fill="none"
                stroke="rgba(212,255,0,0.18)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="600" height="360" fill="url(#acidGrid)" />
          <circle
            cx="430"
            cy="155"
            r="105"
            fill="none"
            stroke="#D4FF00"
            strokeWidth="2.5"
            strokeDasharray="10 8"
          />
          <circle cx="430" cy="155" r="64" fill="#D4FF00" />
          <path
            d="M405 155 L455 155 M430 130 L430 180"
            stroke="#08080A"
            strokeWidth="5"
          />
          <text
            x="38"
            y="148"
            fill="#FFFFFF"
            fontFamily="Syne, sans-serif"
            fontWeight="800"
            fontSize="66"
            letterSpacing="-2"
          >
            PULSE
          </text>
          <text
            x="38"
            y="214"
            fill="none"
            stroke="#D4FF00"
            strokeWidth="2"
            fontFamily="Syne, sans-serif"
            fontWeight="800"
            fontSize="66"
            letterSpacing="-2"
          >
            FEST 26
          </text>
          <rect x="38" y="252" width="168" height="30" rx="15" fill="#D4FF00" />
          <text
            x="56"
            y="272"
            fill="#08080A"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fontSize="12"
          >
            STAGE // LIVE VOL.04
          </text>
        </svg>
      </div>
    );
  }

  if (type === 'hyper-type') {
    return (
      <div className="relative w-full h-full bg-[#FF4D00] overflow-hidden select-none">
        <svg
          viewBox="0 0 480 360"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="480" height="360" fill="#FF4D00" />
          <g fill="#0A0A0C" fontFamily="Syne, sans-serif" fontWeight="800">
            <text x="-10" y="96" fontSize="92" letterSpacing="-4">
              TYPE/02
            </text>
            <text
              x="16"
              y="186"
              fontSize="92"
              letterSpacing="-4"
              fill="none"
              stroke="#0A0A0C"
              strokeWidth="3"
            >
              KINETIC
            </text>
            <text x="-6" y="276" fontSize="92" letterSpacing="-4">
              SYSTEM
            </text>
          </g>
          <rect x="28" y="298" width="424" height="2" fill="#0A0A0C" />
          <text
            x="28"
            y="328"
            fill="#0A0A0C"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fontSize="13"
          >
            SWISS BRUTALISM · 12 POSTER ARCHIVE
          </text>
          <circle cx="426" cy="322" r="10" fill="#0A0A0C" />
        </svg>
      </div>
    );
  }

  if (type === 'cobalt-chrome') {
    return (
      <div className="relative w-full h-full bg-[#060C1F] overflow-hidden select-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, #060C1F 0%, #1D4ED8 52%, #38BDF8 100%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 2px, transparent 2px, transparent 18px)',
          }}
        />
        <svg
          viewBox="0 0 480 360"
          className="relative z-10 w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect
            x="155"
            y="48"
            width="170"
            height="264"
            rx="28"
            fill="rgba(8,12,24,0.82)"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="2"
          />
          <rect x="180" y="76" width="120" height="8" rx="4" fill="#38BDF8" />
          <text
            x="240"
            y="168"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Syne, sans-serif"
            fontWeight="800"
            fontSize="40"
            letterSpacing="-1"
          >
            NOVA
          </text>
          <text
            x="240"
            y="196"
            textAnchor="middle"
            fill="#7DD3FC"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="600"
            fontSize="12"
            letterSpacing="3"
          >
            COLD BREW
          </text>
          <line
            x1="184"
            y1="232"
            x2="296"
            y2="232"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="1"
          />
          <text
            x="240"
            y="264"
            textAnchor="middle"
            fill="rgba(255,255,255,0.85)"
            fontFamily="JetBrains Mono, monospace"
            fontSize="11"
          >
            250ML · 180MG CAFFEINE
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#110818] overflow-hidden select-none">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 70% at 25% 30%, rgba(255,46,147,0.55) 0%, rgba(168,85,247,0.3) 45%, transparent 78%)',
        }}
      />
      <svg
        viewBox="0 0 600 360"
        className="relative z-10 w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M0 240 Q150 130 300 220 T600 180 L600 360 L0 360 Z"
          fill="rgba(255,46,147,0.28)"
        />
        <path
          d="M0 275 Q170 185 340 265 T600 225"
          fill="none"
          stroke="#FDE047"
          strokeWidth="3"
        />
        <rect x="36" y="40" width="148" height="28" rx="14" fill="#FF2E93" />
        <text
          x="52"
          y="58"
          fill="#FFFFFF"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="700"
          fontSize="11"
        >
          DROP #{number} // LIVE
        </text>
        <text
          x="36"
          y="165"
          fill="#FFFFFF"
          fontFamily="Syne, sans-serif"
          fontWeight="800"
          fontSize="60"
          letterSpacing="-2"
        >
          {title.split(' ')[0]}
        </text>
        <text
          x="36"
          y="222"
          fill="#FDE047"
          fontFamily="Syne, sans-serif"
          fontWeight="800"
          fontSize="44"
          letterSpacing="-1"
        >
          DIGITAL CAPSULE
        </text>
      </svg>
    </div>
  );
};

// ============================================================================
// 5D. CREATIVE PROJECT LIGHTBOX MODAL
// ============================================================================

const CreativeProjectModal = ({ project, onClose, onCopyColor }) => {
  useEffect(() => {
    if (!project) return;
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onEsc);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md"
      />
      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[28px] bg-[#111115] border border-white/15 text-white shadow-[0_30px_90px_rgba(0,0,0,0.7)] overflow-hidden animate-modal-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#141419]">
          <div className="flex items-center gap-3">
            <span
              className="px-2.5 py-1 rounded-full text-[11px] font-mono-tech font-bold text-[#08080A]"
              style={{ backgroundColor: project.accent }}
            >
              DROP {project.number}
            </span>
            <span className="text-xs font-mono-tech text-white/60 uppercase">
              {project.category} · {project.year}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close creative project"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 sm:p-8 space-y-6">
          <div className="w-full h-56 sm:h-72 rounded-2xl overflow-hidden border border-white/10">
            <CreativeArtwork
              type={project.artworkType}
              title={project.title}
              number={project.number}
            />
          </div>

          <div className="space-y-3">
            <h3 className="font-syne text-2xl sm:text-3xl font-extrabold tracking-tight">
              {project.title}
            </h3>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              {project.summary}
            </p>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 text-xs sm:text-sm text-white/70 leading-relaxed">
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#D4FF00] block mb-1">
                Creative Direction Note (Placeholder)
              </span>
              {project.brief}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4">
              <p className="font-mono-tech text-[11px] uppercase tracking-wider text-white/50 mb-3">
                Deliverables
              </p>
              <div className="flex flex-wrap gap-2">
                {project.deliverables.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-white/90"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4">
              <p className="font-mono-tech text-[11px] uppercase tracking-wider text-white/50 mb-3">
                Color System (Click to Copy)
              </p>
              <div className="flex flex-wrap gap-2">
                {project.palette.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onCopyColor(hex)}
                    className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-black/50 hover:bg-white/10 border border-white/15 text-[11px] font-mono-tech text-white/90 transition-colors cursor-pointer"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/30"
                      style={{ backgroundColor: hex }}
                    />
                    <span>{hex}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5E. ENERGETIC DESIGN PORTFOLIO VIEW (MODE 2)
// ============================================================================

const CreativePortfolioView = ({
  onSwitchMode,
  isSwitching,
  onOpenResume,
  onCopy,
  copiedKey,
}) => {
  const [activeProject, setActiveProject] = useState(null);
  const [vibeIndex, setVibeIndex] = useState(0);

  const vibeHeadlines = [
    { top: 'MAKE IT', bottom: 'UNIGNORABLE.', accent: '#D4FF00' },
    { top: 'DESIGN WITH', bottom: 'HIGH VOLTAGE.', accent: '#FF4D00' },
    { top: 'STORIES THAT', bottom: 'HIT DIFFERENT.', accent: '#38BDF8' },
  ];
  const currentVibe = vibeHeadlines[vibeIndex];

  const scrollCreative = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      id="creative-top"
      className="relative min-h-screen creative-grid-bg text-white selection:bg-[#D4FF00] selection:text-[#08080A] overflow-x-clip animate-mode-in"
    >
      {/* Energetic Ambient Glow Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 right-[-10%] w-[520px] h-[520px] rounded-full blur-[130px] opacity-25 transition-colors duration-500"
        style={{ background: currentVibe.accent }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-[-180px] left-[-8%] w-[460px] h-[460px] rounded-full blur-[140px] opacity-20"
        style={{ background: '#3B82F6' }}
      />

      {/* CREATIVE FLOATING NAVBAR */}
      <header className="sticky top-4 z-40 px-4 flex justify-center pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center justify-between gap-3 sm:gap-6 px-3 sm:px-4 py-2 rounded-full bg-[#111116]/85 backdrop-blur-2xl border border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.6)] max-w-full">
          <button
            type="button"
            onClick={() => scrollCreative('creative-top')}
            className="flex items-center gap-2 pl-1 shrink-0 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-full bg-[#D4FF00] text-[#08080A] font-syne text-[11px] font-extrabold flex items-center justify-center">
              {PROFILE.initials}
            </span>
            <span className="font-mono-tech text-[11px] font-semibold tracking-wider text-white hidden sm:inline">
              NAM // STUDIO
            </span>
          </button>

          <nav className="flex items-center gap-3 sm:gap-5 font-mono-tech text-[11px] sm:text-xs text-white/65">
            <button
              type="button"
              onClick={() => scrollCreative('creative-drops')}
              className="hover:text-[#D4FF00] transition-colors cursor-pointer"
            >
              DROPS
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-lab')}
              className="hover:text-[#D4FF00] transition-colors cursor-pointer"
            >
              PLAYGROUND
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-contact')}
              className="hover:text-[#D4FF00] transition-colors cursor-pointer"
            >
              PING
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isSwitching}
              onClick={onSwitchMode}
              title="Switch back to Business Minimal Portfolio"
              className="switch-sheen group relative overflow-hidden inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#D4FF00] hover:bg-[#E2FF4D] active:scale-[0.96] text-[#08080A] font-mono-tech text-[11px] sm:text-xs font-bold tracking-wider shadow-[0_0_24px_rgba(212,255,0,0.45)] transition-all cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 fill-current transition-transform duration-300 group-hover:rotate-12" />
              <span>SWITCH</span>
            </button>

            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-medium transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Resume</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8">
        {/* KINETIC HERO */}
        <section className="pt-14 sm:pt-20 pb-12 sm:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 font-mono-tech text-[11px] tracking-wider text-white/80">
              <span className="w-2 h-2 rounded-full bg-[#D4FF00] animate-pulse" />
              <span>DESIGN MODE // CONCEPT PLAYGROUND</span>
            </div>

            <button
              type="button"
              onClick={() =>
                setVibeIndex((prev) => (prev + 1) % vibeHeadlines.length)
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/15 font-mono-tech text-[11px] text-white/75 hover:text-white transition-colors cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-[#FF4D00]" />
              <span>REMIX VIBE</span>
            </button>
          </div>

          <h1 className="font-syne text-5xl sm:text-7xl md:text-[84px] font-extrabold tracking-tight leading-[0.94] uppercase">
            <span className="block text-white">{currentVibe.top}</span>
            <span
              className="block transition-colors duration-300"
              style={{ color: currentVibe.accent }}
            >
              {currentVibe.bottom}
            </span>
          </h1>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <p className="lg:col-span-7 text-sm sm:text-base text-white/70 leading-relaxed max-w-xl">
              Welcome to the loud side of{' '}
              <span className="text-white font-semibold">{PROFILE.name}</span> —
              a visual sandbox for bold campaign art direction, kinetic
              typography, brand worlds, and experimental digital craft.
              <span className="text-white/45">
                {' '}
                (Placeholder showcase ready for your real design drops.)
              </span>
            </p>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => scrollCreative('creative-drops')}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#D4FF00] text-[#08080A] font-mono-tech text-xs font-bold tracking-wider uppercase transition-all active:scale-[0.97] cursor-pointer"
              >
                <span>EXPLORE DROPS</span>
                <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
              </button>

              <button
                type="button"
                disabled={isSwitching}
                onClick={onSwitchMode}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/20 text-white font-mono-tech text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer"
              >
                <span>BUSINESS VIEW</span>
                <ArrowUpRight className="w-4 h-4 text-[#D4FF00]" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* KINETIC MARQUEE RIBBON */}
      <div className="relative z-10 my-4 -rotate-1 border-y-2 border-[#08080A] bg-[#D4FF00] text-[#08080A] py-3.5 overflow-hidden shadow-[0_12px_40px_rgba(212,255,0,0.18)]">
        <div className="animate-marquee">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8">
              {CREATIVE_DISCIPLINES.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-8 font-syne text-base sm:text-xl font-extrabold tracking-tight uppercase whitespace-nowrap"
                >
                  <span>{item}</span>
                  <span className="text-sm">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8">
        {/* SELECTED DESIGN DROPS */}
        <section
          id="creative-drops"
          className="pt-16 sm:pt-24 pb-16 scroll-mt-24"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#D4FF00] mb-2">
                01 // SELECTED VISUAL DROPS (DEMO CONTENT)
              </p>
              <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight uppercase">
                FEATURED WORK
              </h2>
            </div>
            <p className="font-mono-tech text-xs text-white/55">
              CLICK ANY CARD TO INSPECT THE DROP ↗
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {CREATIVE_PROJECTS.map((project) => (
              <article
                key={project.id}
                role="button"
                tabIndex={0}
                onClick={() => setActiveProject(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveProject(project);
                  }
                }}
                className={`${project.spanClass} group relative rounded-[28px] bg-[#121217] border border-white/12 hover:border-white/35 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(0,0,0,0.65)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D4FF00]`}
              >
                <div className="relative h-60 sm:h-72 overflow-hidden">
                  <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                    <CreativeArtwork
                      type={project.artworkType}
                      title={project.title}
                      number={project.number}
                    />
                  </div>

                  <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/20 font-mono-tech text-[11px] font-semibold text-white transition-all duration-300 group-hover:bg-[#D4FF00] group-hover:text-[#08080A] group-hover:border-[#D4FF00]">
                    <span>VIEW DROP</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="p-6 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] text-white/55">
                    <span>
                      {project.number} // {project.category.toUpperCase()}
                    </span>
                    <span>{project.year}</span>
                  </div>

                  <h3 className="font-syne text-xl sm:text-2xl font-extrabold tracking-tight text-white group-hover:text-[#D4FF00] transition-colors">
                    {project.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-white/65 leading-relaxed line-clamp-2">
                    {project.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* INTERACTIVE VISUAL PLAYGROUND */}
        <section id="creative-lab" className="py-12 sm:py-16 scroll-mt-24">
          <div className="rounded-[30px] bg-[#111116] border border-white/12 p-6 sm:p-9 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bg-[#D4FF00]/15 text-[#D4FF00] flex items-center justify-center">
                  <Palette className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#D4FF00]">
                    02 // VISUAL SYSTEM PLAYGROUND
                  </p>
                  <h3 className="font-syne text-xl sm:text-2xl font-bold tracking-tight">
                    ENERGY PALETTE &amp; SHOWREEL SLOT
                  </h3>
                </div>
              </div>

              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 font-mono-tech text-[11px] text-white/70">
                <Play className="w-3 h-3 text-[#D4FF00] fill-current" />
                <span>SHOWREEL 2026 · READY FOR VIDEO</span>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {CREATIVE_SWATCHES.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => onCopy(swatch.hex, swatch.name, swatch.hex)}
                  className="group rounded-2xl p-4 h-28 flex flex-col justify-between text-left border border-white/15 transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98] cursor-pointer"
                  style={{
                    backgroundColor: swatch.hex,
                    color: swatch.textDark ? '#08080A' : '#FFFFFF',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] font-bold tracking-wider uppercase opacity-80">
                      {swatch.name}
                    </span>
                    {copiedKey === swatch.hex ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                    )}
                  </div>
                  <span className="font-mono-tech text-sm font-bold">
                    {swatch.hex}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ENERGETIC FOOTER CTA */}
        <footer id="creative-contact" className="pt-8 pb-20 scroll-mt-24">
          <div className="rounded-[32px] bg-gradient-to-br from-[#15151C] via-[#101016] to-[#0B0B0F] border border-white/15 p-7 sm:p-12 overflow-hidden relative">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div>
                <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#D4FF00] mb-3">
                  03 // COLLABORATION &amp; CREATIVE BRIEFS
                </p>
                <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight uppercase leading-[1.02]">
                  LET&apos;S MAKE
                  <span className="block text-stroke-white">
                    SOMETHING LOUD.
                  </span>
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onCopy(PROFILE.contact.email, 'Email', 'creative-email')
                  }
                  className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full bg-[#D4FF00] hover:bg-[#E4FF5C] active:scale-[0.98] text-[#08080A] font-mono-tech text-xs font-bold transition-all cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>{PROFILE.contact.email}</span>
                  {copiedKey === 'creative-email' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 opacity-70" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={isSwitching}
                  onClick={onSwitchMode}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-mono-tech text-xs font-bold tracking-wider uppercase transition-all cursor-pointer"
                >
                  <span>SWITCH TO BUSINESS</span>
                  <ArrowRight className="w-4 h-4 text-[#D4FF00]" />
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono-tech text-[11px] text-white/45">
              <span>
                &copy; {new Date().getFullYear()} {PROFILE.upperName} //
                CREATIVE LAB
              </span>
              <span>HANOI, VIETNAM · PRESS SWITCH ANYTIME</span>
            </div>
          </div>
        </footer>
      </main>

      <CreativeProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onCopyColor={(hex) => onCopy(hex, `Color ${hex}`, hex)}
      />
    </div>
  );
};

// ============================================================================
// 6. MAIN APPLICATION
// ============================================================================

export default function App() {
  const [portfolioMode, setPortfolioMode] = useState('business'); // 'business' | 'creative'
  const [switchTransition, setSwitchTransition] = useState(null);
  const transitionTimersRef = useRef([]);

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [modalExpId, setModalExpId] = useState(null);
  const [cvOpen, setCvOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [toast, setToast] = useState('');

  // Search & Customizable Competency Tags State
  const [searchQuery, setSearchQuery] = useState('');
  const [tags, setTags] = useState(() => {
    try {
      const saved = window.localStorage.getItem(TAGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fall back safely to initial tags
    }
    return INITIAL_TAGS;
  });

  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [matchMode, setMatchMode] = useState('any'); // 'any' | 'all'
  const [isCustomizingTags, setIsCustomizingTags] = useState(false);
  const [newTagLabel, setNewTagLabel] = useState('');
  const [editingTagId, setEditingTagId] = useState(null);
  const [editingTagValue, setEditingTagValue] = useState('');
  const [linkingTagId, setLinkingTagId] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(TAGS_STORAGE_KEY, JSON.stringify(tags));
    } catch {
      // Ignore storage quota errors
    }
  }, [tags]);

  // Smooth scroll helper
  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Copy with toast feedback
  const handleCopy = useCallback((value, label, key) => {
    const triggerToast = () => {
      setCopiedKey(key);
      setToast(`${label} copied to clipboard`);
      setTimeout(() => setCopiedKey(''), 1800);
      setTimeout(() => setToast(''), 2200);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(triggerToast).catch(triggerToast);
    } else {
      triggerToast();
    }
  }, []);

  // Tag management actions
  const toggleSelectTag = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    const cleaned = newTagLabel.trim();
    if (!cleaned) return;
    const id = `custom-${Date.now()}`;
    setTags((prev) => [...prev, { id, label: cleaned, roleIds: [] }]);
    setNewTagLabel('');
    setLinkingTagId(id);
  };

  const handleStartEditTag = (tag) => {
    setEditingTagId(tag.id);
    setEditingTagValue(tag.label);
  };

  const handleSaveEditTag = (tagId) => {
    const cleaned = editingTagValue.trim();
    if (!cleaned) {
      setEditingTagId(null);
      return;
    }
    setTags((prev) =>
      prev.map((t) => (t.id === tagId ? { ...t, label: cleaned } : t))
    );
    setEditingTagId(null);
  };

  const handleDeleteTag = (tagId) => {
    setTags((prev) => prev.filter((t) => t.id !== tagId));
    setSelectedTagIds((prev) => prev.filter((id) => id !== tagId));
    if (linkingTagId === tagId) setLinkingTagId(null);
  };

  const handleToggleRoleLink = (tagId, roleId) => {
    setTags((prev) =>
      prev.map((t) => {
        if (t.id !== tagId) return t;
        const exists = t.roleIds.includes(roleId);
        return {
          ...t,
          roleIds: exists
            ? t.roleIds.filter((r) => r !== roleId)
            : [...t.roleIds, roleId],
        };
      })
    );
  };

  const handleResetTags = () => {
    setTags(INITIAL_TAGS);
    setSelectedTagIds([]);
    setEditingTagId(null);
    setLinkingTagId(null);
    setToast('Competency tags reset to default');
    setTimeout(() => setToast(''), 2000);
  };

  // Filter experiences by keyword search AND selected competency tags
  const filteredExperiences = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery);
    const activeTags = tags.filter((t) => selectedTagIds.includes(t.id));

    return EXPERIENCES.filter((exp) => {
      // 1. Tag matching
      if (activeTags.length > 0) {
        const tagPass =
          matchMode === 'all'
            ? activeTags.every((t) => t.roleIds.includes(exp.id))
            : activeTags.some((t) => t.roleIds.includes(exp.id));
        if (!tagPass) return false;
      }

      // 2. Keyword search across all experience fields + linked custom tags
      if (!normalizedQuery) return true;

      const linkedTagLabels = tags
        .filter((t) => t.roleIds.includes(exp.id))
        .map((t) => t.label);

      const searchableCorpus = normalizeText(
        [
          exp.company,
          exp.subUnit,
          exp.role,
          exp.period,
          exp.previewSummary,
          ...exp.channels,
          ...exp.highlights,
          exp.whoIWorkFor.organization,
          exp.whoIWorkFor.sector,
          exp.whoIWorkFor.context,
          exp.whatIDid.overview,
          ...exp.whatIDid.responsibilities.map(
            (r) => `${r.title} ${r.detail}`
          ),
          ...exp.whatIDid.deliverables,
          exp.whatIsMyImpact.qualitative,
          ...linkedTagLabels,
        ].join(' ')
      );

      return searchableCorpus.includes(normalizedQuery);
    });
  }, [searchQuery, tags, selectedTagIds, matchMode]);

  // Keep modal navigation synchronized with the currently visible (filtered) cards
  const activeModalList =
    filteredExperiences.length > 0 ? filteredExperiences : EXPERIENCES;

  const modalIndex = activeModalList.findIndex((e) => e.id === modalExpId);
  const modalExperience = modalIndex >= 0 ? activeModalList[modalIndex] : null;

  const handleModalNavigate = useCallback(
    (delta) => {
      if (activeModalList.length <= 1) return;
      setModalExpId((prevId) => {
        const currentIdx = activeModalList.findIndex((e) => e.id === prevId);
        if (currentIdx === -1) return activeModalList[0]?.id ?? null;
        const nextIdx =
          (currentIdx + delta + activeModalList.length) %
          activeModalList.length;
        return activeModalList[nextIdx].id;
      });
    },
    [activeModalList]
  );

  // Cinematic Radial Portal Mode Switch (expands directly from clicked SWITCH button)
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
      setModalExpId(null);
      setCvOpen(false);
      setHoveredIndex(null);

      transitionTimersRef.current.forEach((id) => clearTimeout(id));
      transitionTimersRef.current = [];

      // Phase 1: Expand radial portal curtain & shockwave ring from button
      setSwitchTransition({
        targetMode,
        originX,
        originY,
        phase: 'in',
      });

      // Phase 2: Swap entire portfolio theme while viewport is 100% covered
      const swapTimer = setTimeout(() => {
        setPortfolioMode(targetMode);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, 500);

      // Phase 3: Smoothly dissolve portal to unveil new portfolio aesthetic
      const revealTimer = setTimeout(() => {
        setSwitchTransition((prev) =>
          prev ? { ...prev, phase: 'out' } : null
        );
      }, 590);

      // Phase 4: Clean up transition overlay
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

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedTagIds.length > 0;

  return (
    <>
      <AppleStyleSystem />

      {portfolioMode === 'creative' ? (
        <CreativePortfolioView
          onSwitchMode={handleSwitchMode}
          isSwitching={Boolean(switchTransition)}
          onOpenResume={() => setCvOpen(true)}
          onCopy={handleCopy}
          copiedKey={copiedKey}
        />
      ) : (
        <div
          id="top"
          className="relative min-h-screen bg-[#F5F5F7] text-[#1D1D1F] selection:bg-[#4F46E5] selection:text-white overflow-x-clip animate-mode-in"
        >
          {/* Subtle Pastel Blue / Indigo Ambient Radial Glow Behind Frosted Surfaces */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 top-0 h-[560px] opacity-70"
            style={{
              background:
                'radial-gradient(ellipse 65% 50% at 75% 12%, rgba(99, 102, 241, 0.14) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 75%)',
            }}
          />

          {/* ====================================================================
              1. FLOATING LIQUID GLASS NAVBAR
          ==================================================================== */}
          <header className="sticky top-4 z-40 px-4 flex justify-center pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center justify-between gap-2.5 sm:gap-6 px-3 sm:px-4 py-2 rounded-full apple-glass max-w-full">
              <button
                type="button"
                onClick={() => scrollToSection('top')}
                className="flex items-center gap-2.5 pl-1 shrink-0 cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-[#1D1D1F] text-white text-[11px] font-semibold flex items-center justify-center tracking-tight">
                  {PROFILE.initials}
                </span>
                <span className="text-xs sm:text-[13px] font-semibold tracking-tight text-[#1D1D1F] hidden sm:inline">
                  {PROFILE.name}
                </span>
              </button>

              <nav className="flex items-center gap-3 sm:gap-5 text-[11px] sm:text-[13px] font-medium text-[#6E6E73]">
                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  Experience
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('education')}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  Education
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </nav>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  disabled={Boolean(switchTransition)}
                  onClick={handleSwitchMode}
                  title="Switch to Energetic Design Portfolio"
                  className="switch-sheen group relative overflow-hidden inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#0EA5E9] hover:brightness-110 active:scale-[0.96] text-white text-[11px] sm:text-xs font-semibold tracking-wide shadow-[0_6px_18px_rgba(79,70,229,0.32)] transition-all cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 fill-current transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
                  <span>SWITCH</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCvOpen(true)}
                  aria-label="Preview and Download PDF Resume"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.97] text-white text-xs font-medium shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-all duration-150 cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Resume</span>
                </button>
              </div>
            </div>
          </header>

          <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8">
            {/* ====================================================================
                2. MINIMAL APPLE HERO SECTION
            ==================================================================== */}
            <section className="pt-16 sm:pt-24 pb-12 sm:pb-16">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full apple-glass text-xs font-medium text-[#424245] mb-6">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{PROFILE.title}</span>
              </div>

              <h1 className="text-4xl sm:text-6xl md:text-[64px] font-bold tracking-[-0.03em] leading-[1.06] text-[#1D1D1F] max-w-4xl">
                {PROFILE.name}.
                <span className="block text-[#6E6E73] font-semibold mt-1">
                  Integrated marketing, campaigns &amp; brand communications.
                </span>
              </h1>

              <p className="mt-6 text-sm sm:text-base text-[#515154] leading-relaxed max-w-2xl">
                {PROFILE.summary}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.98] text-white text-xs sm:text-sm font-medium shadow-[0_8px_24px_rgba(0,0,0,0.14)] transition-all cursor-pointer"
                >
                  <span>Explore Work Experience</span>
                  <ArrowDown className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full apple-glass hover:bg-white active:scale-[0.98] text-[#1D1D1F] text-xs sm:text-sm font-medium transition-all cursor-pointer"
                >
                  <span>Contact</span>
                </button>
              </div>
            </section>

            {/* ====================================================================
                3. CORE COMPETENCIES + SEARCH BAR + WORK EXPERIENCE
            ==================================================================== */}
            <section id="work" className="py-10 sm:py-14 scroll-mt-24 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-1.5">
                    Selected Track Record
                  </p>
                  <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F]">
                    Work Experience
                  </h2>
                </div>
                <p className="text-xs text-[#6E6E73]">
                  Hover a card to preview · Click for full 3-part breakdown
                </p>
              </div>

              {/* CORE COMPETENCIES, KEYWORD SEARCH & CUSTOMIZABLE TAGS BAR */}
              <div className="rounded-[26px] apple-glass-card p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#424245]">
                      Core Competencies &amp; Filter
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-black/[0.05] text-[11px] font-mono-tech text-[#515154]">
                      {filteredExperiences.length} / {EXPERIENCES.length} roles
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedTagIds.length > 1 && (
                      <div className="inline-flex items-center rounded-full bg-black/[0.05] p-0.5 text-[11px] font-medium">
                        <button
                          type="button"
                          onClick={() => setMatchMode('any')}
                          className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                            matchMode === 'any'
                              ? 'bg-white text-[#1D1D1F] shadow-sm'
                              : 'text-[#6E6E73]'
                          }`}
                        >
                          Match Any
                        </button>
                        <button
                          type="button"
                          onClick={() => setMatchMode('all')}
                          className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                            matchMode === 'all'
                              ? 'bg-white text-[#1D1D1F] shadow-sm'
                              : 'text-[#6E6E73]'
                          }`}
                        >
                          Match All
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setIsCustomizingTags((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        isCustomizingTags
                          ? 'bg-[#1D1D1F] text-white'
                          : 'bg-black/[0.05] hover:bg-black/[0.09] text-[#1D1D1F]'
                      }`}
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>
                        {isCustomizingTags ? 'Done' : 'Customize Tags'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Keyword Search Input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-[#6E6E73] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search keywords across roles (e.g., Viettel, campus, YouTube, Zalo, video, event...)"
                    className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white/90 border border-black/[0.08] focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 outline-none text-xs sm:text-sm text-[#1D1D1F] placeholder:text-[#86868B] transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/[0.06] hover:bg-black/[0.12] flex items-center justify-center text-[#515154] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Suggested / Selectable Competency Tag Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {tags.map((tag) => {
                    const isSelected = selectedTagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleSelectTag(tag.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all active:scale-[0.98] cursor-pointer ${
                          isSelected
                            ? 'bg-[#4F46E5] text-white shadow-[0_6px_16px_rgba(79,70,229,0.28)]'
                            : 'bg-white/90 hover:bg-white text-[#424245] border border-black/[0.08]'
                        }`}
                      >
                        <span>{tag.label}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono-tech ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-black/[0.05] text-[#6E6E73]'
                          }`}
                        >
                          {tag.roleIds.length}
                        </span>
                      </button>
                    );
                  })}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedTagIds([]);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Clear filters</span>
                    </button>
                  )}
                </div>

                {/* Tag Customization Drawer */}
                {isCustomizingTags && (
                  <div className="pt-4 border-t border-black/[0.07] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#515154]">
                        Add, rename, delete tags, or map them to specific roles:
                      </p>
                      <button
                        type="button"
                        onClick={handleResetTags}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset defaults</span>
                      </button>
                    </div>

                    <form
                      onSubmit={handleAddTag}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={newTagLabel}
                        onChange={(e) => setNewTagLabel(e.target.value)}
                        placeholder="Create a new competency tag (e.g., Copywriting, Brand Strategy)..."
                        className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-black/[0.1] focus:border-[#4F46E5] outline-none text-xs sm:text-sm"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1D1D1F] hover:bg-[#333336] text-white text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Tag</span>
                      </button>
                    </form>

                    <div className="space-y-2">
                      {tags.map((tag) => {
                        const isEditing = editingTagId === tag.id;
                        const isLinking = linkingTagId === tag.id;

                        return (
                          <div
                            key={tag.id}
                            className="rounded-xl bg-white/90 border border-black/[0.07] p-3 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              {isEditing ? (
                                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                                  <input
                                    type="text"
                                    value={editingTagValue}
                                    onChange={(e) =>
                                      setEditingTagValue(e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        handleSaveEditTag(tag.id);
                                      }
                                      if (e.key === 'Escape') {
                                        setEditingTagId(null);
                                      }
                                    }}
                                    className="flex-1 px-2.5 py-1 rounded-lg border border-[#4F46E5] text-xs outline-none"
                                    autoFocus
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveEditTag(tag.id)}
                                    className="px-2.5 py-1 rounded-lg bg-[#4F46E5] text-white text-xs font-medium cursor-pointer"
                                  >
                                    Save
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs sm:text-sm font-medium text-[#1D1D1F]">
                                  {tag.label}
                                </span>
                              )}

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setLinkingTagId(isLinking ? null : tag.id)
                                  }
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                                    isLinking
                                      ? 'bg-indigo-100 text-indigo-700'
                                      : 'bg-black/[0.05] text-[#424245] hover:bg-black/[0.09]'
                                  }`}
                                >
                                  {tag.roleIds.length} roles
                                </button>

                                {!isEditing && (
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditTag(tag)}
                                    aria-label={`Rename ${tag.label}`}
                                    className="p-1.5 rounded-lg hover:bg-black/[0.06] text-[#515154] cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleDeleteTag(tag.id)}
                                  aria-label={`Delete ${tag.label}`}
                                  className="p-1.5 rounded-lg hover:bg-red-50 text-[#515154] hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {isLinking && (
                              <div className="flex flex-wrap gap-2 pt-2 border-t border-black/[0.06]">
                                {EXPERIENCES.map((exp) => {
                                  const linked = tag.roleIds.includes(exp.id);
                                  return (
                                    <button
                                      key={exp.id}
                                      type="button"
                                      onClick={() =>
                                        handleToggleRoleLink(tag.id, exp.id)
                                      }
                                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                                        linked
                                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                          : 'bg-[#F5F5F7] text-[#6E6E73] border border-black/[0.06]'
                                      }`}
                                    >
                                      {linked && (
                                        <Check className="w-3 h-3" />
                                      )}
                                      <span>
                                        {exp.company} — {exp.role}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* DYNAMIC HOVER-EXPANDING EXPERIENCE CARDS (AUTO RE-NUMBERED 01, 02...) */}
              {filteredExperiences.length > 0 ? (
                <div className="flex flex-col lg:flex-row gap-4 sm:gap-5 items-stretch">
                  {filteredExperiences.map((exp, idx) => {
                    const matchedTags = tags.filter(
                      (t) =>
                        selectedTagIds.includes(t.id) &&
                        t.roleIds.includes(exp.id)
                    );
                    const isSingleResult = filteredExperiences.length === 1;
                    const isExpanded = hoveredIndex === idx;
                    const isCompressed =
                      hoveredIndex !== null && hoveredIndex !== idx;

                    return (
                      <ExperienceCard
                        key={exp.id}
                        exp={exp}
                        displayNumber={formatIndex(idx)}
                        isExpanded={isExpanded}
                        isCompressed={isCompressed}
                        isSingleResult={isSingleResult}
                        matchedTags={matchedTags}
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        onOpen={() => setModalExpId(exp.id)}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[28px] apple-glass-card p-10 text-center space-y-3">
                  <p className="text-base font-semibold text-[#1D1D1F]">
                    No matching work experience found
                  </p>
                  <p className="text-xs sm:text-sm text-[#6E6E73]">
                    Try another keyword or clear your selected competency tags.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedTagIds([]);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D1D1F] text-white text-xs font-medium cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Show All Roles</span>
                  </button>
                </div>
              )}
            </section>

            {/* ====================================================================
                4. EDUCATION & CREDENTIALS
            ==================================================================== */}
            <section id="education" className="py-12 sm:py-16 scroll-mt-24">
              <div className="mb-7">
                <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-1.5">
                  Academic Foundation
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
                  Education &amp; Credentials
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
                {PROFILE.education.map((edu) => (
                  <div
                    key={edu.school}
                    className="md:col-span-5 rounded-[26px] apple-glass-card p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-medium text-[#6E6E73]">
                        {edu.period}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-[#1D1D1F]">
                        {edu.school}
                      </h3>
                      <p className="text-sm text-[#424245] mt-0.5">
                        {edu.degree}
                      </p>
                      <p className="text-xs text-[#6E6E73] mt-1">{edu.note}</p>
                    </div>

                    <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between">
                      <span className="text-xs font-medium text-[#6E6E73]">
                        {edu.scoreLabel}
                      </span>
                      <span className="font-mono-tech text-sm font-bold text-[#1D1D1F]">
                        {edu.scoreValue}
                      </span>
                    </div>
                  </div>
                ))}

                <div className="md:col-span-2 rounded-[26px] bg-[#161619] text-white p-6 flex flex-col justify-between gap-4 shadow-[0_14px_34px_rgba(15,23,42,0.16)]">
                  <div className="w-10 h-10 rounded-2xl bg-white/10 text-indigo-300 flex items-center justify-center">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/60">
                      Language
                    </p>
                    <p className="font-mono-tech text-2xl font-bold mt-1">
                      IELTS 8.0
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* ====================================================================
                5. CLEAN CONTACT FOOTER (FLAT APPLE BUTTONS — NO AWKWARD WOBBLE)
            ==================================================================== */}
            <footer id="contact" className="pt-8 pb-20 scroll-mt-24">
              <div className="rounded-[30px] apple-glass-card p-7 sm:p-10">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div>
                    <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4F46E5] mb-2">
                      Get in Touch
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
                      Open to meaningful marketing &amp; brand opportunities.
                    </h2>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#6E6E73]">
                      <MapPin className="w-4 h-4" />
                      <span>{PROFILE.contact.address}</span>
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(PROFILE.contact.email, 'Email', 'email')
                      }
                      className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.98] text-white text-xs sm:text-sm font-medium transition-all cursor-pointer"
                    >
                      <Mail className="w-4 h-4 text-white/80" />
                      <span>{PROFILE.contact.email}</span>
                      {copiedKey === 'email' ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-white/60" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(PROFILE.contact.phone, 'Phone', 'phone')
                      }
                      className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-white hover:bg-[#FAFAFC] active:scale-[0.98] border border-black/[0.09] text-[#1D1D1F] text-xs sm:text-sm font-medium transition-all cursor-pointer"
                    >
                      <Phone className="w-4 h-4 text-[#6E6E73]" />
                      <span>{PROFILE.contact.phone}</span>
                      {copiedKey === 'phone' ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#86868B]" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-black/[0.06] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#86868B]">
                  <span>
                    &copy; {new Date().getFullYear()} {PROFILE.name}
                  </span>
                  <span>Designed for clarity &amp; speed</span>
                </div>
              </div>
            </footer>
          </main>

          {/* Case Study Sheet Modal */}
          <CaseStudyModal
            experience={modalExperience}
            currentIndex={modalIndex >= 0 ? modalIndex : 0}
            total={activeModalList.length}
            onClose={() => setModalExpId(null)}
            onNavigate={handleModalNavigate}
          />
        </div>
      )}

      {/* Printable Resume Modal (Shared across both modes) */}
      <ResumePreviewModal
        isOpen={cvOpen}
        onClose={() => setCvOpen(false)}
        tags={tags}
        onNotify={(msg) => {
          setToast(msg);
          setTimeout(() => setToast(''), 2400);
        }}
      />

      {/* Copy Toast Feedback (Shared across both modes) */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[60] px-4 py-2.5 rounded-full bg-[#1D1D1F]/90 backdrop-blur-xl text-white text-xs font-medium shadow-xl flex items-center gap-2 animate-toast">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Fullscreen Kinetic Radial Portal Transition Overlay */}
      <SwitchPortalOverlay transition={switchTransition} />
    </>
  );
}