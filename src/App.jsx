import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
  useCallback,
  Suspense,
  lazy,
} from 'react';
import { createPortal } from 'react-dom';
import { portfolioTracker } from './lib/analytics';

// Code-split admin console so public visitors never download admin UI code
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));

// ============================================================================
// 0. SELF-CONTAINED LUCIDE-STYLE SVG ICONS (IMMUNE TO REACT 18/19 MISMATCHES)
// ============================================================================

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

const Download = (p) => (
  <SvgIcon {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </SvgIcon>
);
const Mail = (p) => (
  <SvgIcon {...p}>
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </SvgIcon>
);
const Phone = (p) => (
  <SvgIcon {...p}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </SvgIcon>
);
const MapPin = (p) => (
  <SvgIcon {...p}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </SvgIcon>
);
const ArrowUpRight = (p) => (
  <SvgIcon {...p}>
    <path d="M7 7h10v10" />
    <path d="M7 17 17 7" />
  </SvgIcon>
);
const ArrowDown = (p) => (
  <SvgIcon {...p}>
    <path d="M12 5v14" />
    <path d="m19 12-7 7-7-7" />
  </SvgIcon>
);
const ArrowRight = (p) => (
  <SvgIcon {...p}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </SvgIcon>
);
const ChevronLeft = (p) => (
  <SvgIcon {...p}>
    <path d="m15 18-6-6 6-6" />
  </SvgIcon>
);
const ChevronRight = (p) => (
  <SvgIcon {...p}>
    <path d="m9 18 6-6-6-6" />
  </SvgIcon>
);
const X = (p) => (
  <SvgIcon {...p}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </SvgIcon>
);
const Check = (p) => (
  <SvgIcon {...p}>
    <path d="M20 6 9 17l-5-5" />
  </SvgIcon>
);
const Copy = (p) => (
  <SvgIcon {...p}>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </SvgIcon>
);
const GraduationCap = (p) => (
  <SvgIcon {...p}>
    <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
    <path d="M22 10v6" />
    <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
  </SvgIcon>
);
const Award = (p) => (
  <SvgIcon {...p}>
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
  </SvgIcon>
);
const Printer = (p) => (
  <SvgIcon {...p}>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" />
    <rect x="6" y="14" width="12" height="8" rx="1" />
  </SvgIcon>
);
const Tag = (p) => (
  <SvgIcon {...p}>
    <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
    <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
  </SvgIcon>
);
const RotateCcw = (p) => (
  <SvgIcon {...p}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </SvgIcon>
);
const Search = (p) => (
  <SvgIcon {...p}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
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
const Flame = (p) => (
  <SvgIcon {...p}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </SvgIcon>
);
const Palette = (p) => (
  <SvgIcon {...p}>
    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
    <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
    <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
  </SvgIcon>
);
const Layers = (p) => (
  <SvgIcon {...p}>
    <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
    <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
    <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
  </SvgIcon>
);
const Maximize2 = (p) => (
  <SvgIcon {...p}>
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" x2="14" y1="3" y2="10" />
    <line x1="3" x2="10" y1="21" y2="14" />
  </SvgIcon>
);
const ExternalLink = (p) => (
  <SvgIcon {...p}>
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </SvgIcon>
);
const FileText = (p) => (
  <SvgIcon {...p}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="M10 9H8" />
    <path d="M16 13H8" />
    <path d="M16 17H8" />
  </SvgIcon>
);
const BookOpen = (p) => (
  <SvgIcon {...p}>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </SvgIcon>
);
const Play = (p) => (
  <SvgIcon {...p}>
    <polygon points="6 3 20 12 6 21 6 3" />
  </SvgIcon>
);
const Pause = (p) => (
  <SvgIcon {...p}>
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </SvgIcon>
);
const Film = (p) => (
  <SvgIcon {...p}>
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="M7 3v18" />
    <path d="M3 7.5h4" />
    <path d="M3 12h18" />
    <path d="M3 16.5h4" />
    <path d="M17 3v18" />
    <path d="M17 7.5h4" />
    <path d="M17 16.5h4" />
  </SvgIcon>
);
const Lock = (p) => (
  <SvgIcon {...p}>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </SvgIcon>
);
const ZoomIn = (p) => (
  <SvgIcon {...p}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" x2="16.65" y1="21" y2="16.65" />
    <line x1="11" x2="11" y1="8" y2="14" />
    <line x1="8" x2="14" y1="11" y2="11" />
  </SvgIcon>
);
const ZoomOut = (p) => (
  <SvgIcon {...p}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" x2="16.65" y1="21" y2="16.65" />
    <line x1="8" x2="14" y1="11" y2="11" />
  </SvgIcon>
);
const Loader2 = (p) => (
  <SvgIcon {...p}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </SvgIcon>
);
const Star = (p) => (
  <SvgIcon {...p}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </SvgIcon>
);
const Link2 = (p) => (
  <SvgIcon {...p}>
    <path d="M9 17H7A5 5 0 0 1 7 7h2" />
    <path d="M15 7h2a5 5 0 1 1 0 10h-2" />
    <line x1="8" x2="16" y1="12" y2="12" />
  </SvgIcon>
);

// ============================================================================
// 1. DATA LAYER (SINGLE SOURCE OF TRUTH — EDIT HERE WITHOUT TOUCHING UI CODE)
// ============================================================================

const PROFILE = {
  name: 'Lê Hoàng Nam',
  upperName: 'LÊ HOÀNG NAM',
  initials: 'LN',
  logoUrl: '/logo.svg',
  title: 'Digital Marketing & Recruitment Marketing',
  location: 'Ngõ Trạm, Hoàn Kiếm, Hà Nội',
  // Đã liên kết trực tiếp với file public/Resume_HoangNamLe.pdf trên máy bạn.
  // Khi chạy trên máy/Vercel sẽ tải thẳng bản CV gốc; ở chế độ sandbox tự fallback sang PDF A4.
  resumePdfUrl: '/Resume_HoangNamLe.pdf',
  resumeFileName: 'Resume_HoangNamLe.pdf',
  summary:
    'Digital Marketing student at Foreign Trade University with experience in social media content execution, campaign planning, editorial development, and event communications. Combines creative production with cross-functional coordination to deliver integrated marketing communications.',
  contact: {
    email: 'namlehoang.work@gmail.com',
    phone: '(+84) 963 276 885',
    address: 'Ngõ Trạm, Hoàn Kiếm, Hà Nội',
    linkedin: 'https://www.linkedin.com/in/namhoang-in',
    linkedinLabel: 'linkedin.com/in/namhoang-in',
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

// Competency tags linked to experience IDs (read-only on UI — manage here or via backend)
const COMPETENCY_TAGS = [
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

// Core Work Experiences strictly from CV (no unrequested job-interest grouping)
const EXPERIENCES = [
  {
    id: 'viettel-group',
    company: 'Viettel Group',
    subUnit: 'Employer Branding & Talent Acquisition',
    role: 'Employer Branding Intern',
    period: 'Mar 2026 – Oct 2026',
    workplaceImage: '/image_workplace/viettel.jpg',
    workplaceCaption: 'Viettel Group — Talent Program Auditorium',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(56, 189, 248, 0.34) 0%, rgba(79, 70, 229, 0.24) 42%, transparent 72%)',
    spotlightColor: 'rgba(99, 102, 241, 0.24)',
    previewSummary:
      'Co-executed 134 recruitment assets (24.9M+ views & impressions) and end-to-end event communications for Viettel Talent 2026 and Viettel AI Race 2026.',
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
        {
          value: '24.9M+',
          label: 'Views & Impressions',
          subtext: 'Viettel Careers FB & LinkedIn',
        },
        {
          value: '+52.6K',
          label: 'New Followers',
          subtext: '97.1% organic · 6.20% LinkedIn ER',
        },
        {
          value: '12,000+',
          label: 'Viettel Talent 2026 Apps',
          subtext: '14.9M+ views · 800+ selected',
        },
        {
          value: '2,863',
          label: 'AI Race 2026 Contestants',
          subtext: '2.23x YoY · 39 press/TV features',
        },
      ],
      highlights: [
        {
          label: 'Core Employer Branding Ecosystem (FB & LinkedIn)',
          detail:
            'Co-executed 134 content assets across Viettel Careers (Facebook) and Viettel Group (LinkedIn), driving 24.9M+ views & impressions, 388.5K+ page visits, 186.3K+ clicks, and +52.6K followers (97.1% organic; 6.20% organic ER on LinkedIn).',
        },
        {
          label: 'Viettel Talent 2026',
          detail:
            'Supported multi-wave recruitment communications generating 14.9M+ views and converting interest into 12,000+ applications with 800+ fellows selected nationwide.',
        },
        {
          label: 'Viettel AI Race 2026 & Live Event Execution',
          detail:
            'Delivered 5.16M+ campaign views and 39 press/TV features to attract 2,863 contestants (2.23x YoY), alongside end-to-end event planning, stage screening videos, and live technical/LED execution.',
        },
      ],
      qualitative:
        'Quantified performance spotlights our primary acquisition ecosystem (Viettel Careers on Facebook and Viettel Group on LinkedIn), complemented by supporting YouTube event films and live stage/LED production.',
    },
  },
  {
    id: 'ftu-admissions',
    company: 'Foreign Trade University',
    subUnit: 'Office of Training Management',
    role: 'Campus Communications & Event Collaborator',
    period: 'Nov 2024 – Oct 2025',
    workplaceImage: '/image_workplace/qldt.jpg',
    workplaceCaption: 'FTU Office of Training Management — Admissions Outreach Booth',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(99, 102, 241, 0.36) 0%, rgba(168, 85, 247, 0.22) 45%, transparent 72%)',
    spotlightColor: 'rgba(129, 140, 248, 0.24)',
    previewSummary:
      'Managed official admissions communications (3.06M+ views, 45.3K+ link clicks) and co-organized FTU Open Day 2025 for 1,000+ on-site attendees.',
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
        {
          value: '3.06M+',
          label: 'Admissions Fanpage Views',
          subtext: 'Tuyển sinh ĐH Ngoại thương',
        },
        {
          value: '567.5K+',
          label: 'Page Visits',
          subtext: '18.57% visit-to-view rate',
        },
        {
          value: '45.3K+',
          label: 'Application Link Clicks',
          subtext: '1.48% CTR · 90.9% May–Aug peak',
        },
        {
          value: '1,000+',
          label: 'FTU Open Day Attendees',
          subtext: 'Co-organized on-campus event',
        },
      ],
      highlights: [
        {
          label: 'Official Admissions Fanpage Growth',
          detail:
            'Managed content execution on Tuyển sinh Trường Đại học Ngoại thương to 3.06M+ views, 567.5K+ page visits (18.57% Visit/View), and 45.3K+ outbound link clicks (1.48% CTR).',
        },
        {
          label: 'Peak Enrollment Conversion',
          detail:
            'Concentrated 90.9% of total link clicks during the May–August admissions peak, routing prospective students directly to official application portals.',
        },
        {
          label: 'On-Campus Outreach (FTU Open Day 2025)',
          detail:
            'Co-organized FTU Open Day 2025, engaging 1,000+ in-person prospective students and parents alongside aligned updates on YouTube and Zalo.',
        },
      ],
      qualitative:
        'Digital metrics reflect the official Facebook admissions hub—our primary driver of applicant portal traffic—supported by cross-channel communications on YouTube, Zalo, and live campus events.',
    },
  },
  {
    id: 'ftu-community-forum',
    company: 'FTU Community Forum',
    subUnit: 'Media Department',
    role: 'Deputy of Media Department',
    period: 'Nov 2024 – Oct 2025',
    workplaceImage: '/image_workplace/nhts2025.jpeg',
    workplaceCaption: 'FTU Community Forum — Organizing Crew at NHTS 2025',
    accentGlow:
      'radial-gradient(circle at 82% 18%, rgba(14, 165, 233, 0.34) 0%, rgba(16, 185, 129, 0.2) 45%, transparent 72%)',
    spotlightColor: 'rgba(14, 165, 233, 0.24)',
    previewSummary:
      'Led creative & content operations to 6.24M+ organic views and +11.1K followers, scaling quarterly views by 4.55x and followers by 4.60x.',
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
        {
          value: '6.24M+',
          label: 'Organic Fanpage Views',
          subtext: '100% organic community reach',
        },
        {
          value: '641.3K+',
          label: 'Page Visits',
          subtext: '10.62% visit-to-view rate',
        },
        {
          value: '+11.1K',
          label: 'New Organic Followers',
          subtext: '4.60x quarterly follower growth',
        },
        {
          value: '4.55x',
          label: 'Quarterly Views Scaling',
          subtext: 'Sustained YoY cadence lift',
        },
      ],
      highlights: [
        {
          label: 'Flagship Community Platform (FTU Forum Fanpage)',
          detail:
            'Led creative and editorial execution on Diễn đàn sinh viên Trường Đại học Ngoại thương FTU Forum to 6.24M+ organic views, 641.3K+ visits (10.62% Visit/View), and +11.1K followers.',
        },
        {
          label: 'Quarterly Growth Acceleration',
          detail:
            'Established structured content calendars and visual direction across the media team, scaling quarterly views by 4.55x and quarterly follower acquisition by 4.60x.',
        },
      ],
      qualitative:
        'Quantified results capture our flagship Facebook community page—the central hub for student engagement—supplemented by supporting video and cross-platform visual deliverables.',
    },
  },
];

// ============================================================================
// 1B. REAL DESIGN PORTFOLIO DATA - NAM HOANG (CURATED ARCHIVE)
// 100% English copy for clean Syne typography, factual scope, zero em-dashes.
// ============================================================================

const DESIGN_PROFILE = {
  studioTag: 'Nam Hoang · 24-26',
  philosophyLine1: 'Creative but intentional.',
  philosophyLine2: 'Playful but professional.',
  about:
    "I'm Nam, a Digital Marketing student at FTU. Curious by nature, creative by habit, and always up for ideas that are anything but boring.",
  attitudes: ['Commitment', 'Open-mindedness', 'Adaptability'],
  tools: [
    {
      code: 'Ai',
      name: 'Illustrator',
      rating: 4.5,
      role: 'Vector key visuals, custom type, and print layouts',
      accent: '#FF9A00',
    },
    {
      code: 'Ps',
      name: 'Photoshop',
      rating: 4,
      role: 'Photo compositing, lighting polish, and mockups',
      accent: '#31A8FF',
    },
    {
      code: 'Pr',
      name: 'Premiere Pro',
      rating: 3,
      role: 'Event recaps, narrative pacing, and video editing',
      accent: '#9999FF',
    },
    {
      code: '3D',
      name: 'Blender',
      rating: 2.5,
      role: 'Experimental 3D visuals and spatial graphics',
      accent: '#F5792A',
    },
  ],
};

const DESIGN_FILTER_CATEGORIES = [
  { id: 'all', label: 'All works' },
  { id: 'branding-kv', label: 'Branding & KV' },
  { id: 'social', label: 'Social' },
  { id: 'posm-print', label: 'POSM & Print' },
  { id: 'decks-editorial', label: 'Decks & Handbooks' },
];

const CREATIVE_PROJECTS = [
  {
    id: 'viettel-ai-race-2026',
    number: '01',
    orgBadge: 'Viettel Group',
    title: 'Viettel AI Race 2026',
    subtitle: 'Social Campaign Rollout & 6-Slide Press Deck',
    client: 'Viettel Group · Employer Branding',
    role: 'Social Media Rollout · Press Deck (KV Adaptation)',
    year: '2026',
    categories: ['social', 'decks-editorial'],
    accent: '#EE0033',
    accentSecondary: '#FF8A80',
    coverSrc: '/viettel/viettelairace2026-kv.png',
    coverFit: 'cover',
    coverBg: '#120306',
    coverLabel: 'Viettel AI Race 2026 - Campaign Visual Context',
    summary:
      'Social media rollout and a 6-slide press briefing deck adapted from the official Viettel AI Race 2026 visual identity ("Together\u00A0we\u00A0can\u00A0change") - turning dense competition specs into clear, scannable visuals.',
    conceptNote:
      'Working from the official campaign key visual (developed by the KV team), I adapted that high-speed identity across every social post, registration ad, milestone recap, and the 6-slide media briefing deck - keeping GPU perks, problem tracks, deadlines, and prize tiers crisp at a glance.',
    deliverables: [
      'Social Ads & Posts',
      'Infographic Cards',
      'Milestone Recap',
      '6-Slide Press Deck',
    ],
    palette: ['#EE0033', '#99001F', '#FF4D6D', '#FFFFFF', '#0D0406'],
    chapters: [
      {
        index: '01',
        title: 'Social Campaign Rollout - Live Facebook Previews',
        description:
          'Interactive mobile (1:1 posts) and MacBook (16:9 notices) Facebook feed simulation. Let it auto-glide, scroll manually, or click any post to inspect full-size.',
        layout: 'facebook-mockups',
        fbPage: {
          name: 'Viettel Careers',
          badge: 'VC',
          accent: '#EE0033',
          urlPath: 'facebook.com/ViettelCareers',
          mobileLabel: 'Mobile Feed · Square Posts (1:1)',
          desktopLabel: 'MacBook Feed · Widescreen Notices (16:9)',
        },
        assets: [
          {
            device: 'mobile',
            src: '/viettel/viettelairace2026-ads_post.jpg',
            title: 'Registration Ad - 780M\u00A0VND Prize Pool',
            caption:
              'Square acquisition visual highlighting the NLP, CV, and LLM tracks alongside the QR code and 30/07/2026 deadline.',
            fbTime: 'Sponsored · Global',
            fbText:
              'Viettel AI Race 2026 is open for registration - 780M\u00A0VND total prize pool across NLP, CV, and LLM tracks. Deadline: 30/07/2026.',
            fbStats: { likes: '1.8K', comments: '142', shares: '316' },
            fit: 'cover',
            bg: '#120306',
          },
          {
            device: 'mobile',
            src: '/viettel/viettelairace2026-post1.jpg',
            title: 'Team Benefits - Semi-Finals & Finals',
            caption:
              'Two-column breakdown covering NVIDIA\u00A0H200\u00A0GPU access, real Viettel datasets, and sponsored travel for the Da\u00A0Nang finals.',
            fbTime: '2d · Public',
            fbText:
              'Perks for teams advancing to Semi-Finals & Finals: dedicated NVIDIA\u00A0H200\u00A0GPU, real Viettel datasets, and fully sponsored Da\u00A0Nang hackathon trip.',
            fbStats: { likes: '1.2K', comments: '89', shares: '204' },
            fit: 'cover',
            bg: '#120306',
          },
          {
            device: 'mobile',
            src: '/viettel/viettelairace2026-post5.jpg',
            title: 'Journey Recap - From\u00A0The\u00A0Start',
            caption:
              'Preliminary milestone card visualizing 2,893 contestants, 1,628 teams, 138 national/international awardees, and 14\u00A0countries.',
            fbTime: '5d · Public',
            fbText:
              'Looking back from the start: 2,893 contestants, 1,628 teams, 138 awardees, and participants from 14\u00A0countries.',
            fbStats: { likes: '2.1K', comments: '164', shares: '278' },
            fit: 'cover',
            bg: '#120306',
          },
          {
            device: 'mobile',
            src: '/viettel/viettelairace2026-post4.jpg',
            title: 'Weekly Top-1 Reward Announcement',
            caption:
              'Bold 3D display lettering spotlighting weekly leaderboard prizes for Week\u00A002 and Week\u00A003 of the preliminary round.',
            fbTime: '1w · Public',
            fbText:
              'Leaderboard boost rewards for Top\u00A01 teams in Week\u00A002 (16/07) and Week\u00A003 (23/07) of the Preliminary Round.',
            fbStats: { likes: '940', comments: '67', shares: '112' },
            fit: 'cover',
            bg: '#120306',
          },
          {
            device: 'desktop',
            src: '/viettel/viettelairace2026-post3.jpg',
            title: 'Official Q&A & Support Channels',
            caption:
              'Widescreen guide directing contestants to the Competition Forum, Facebook Group, and Viettel Careers Fanpage.',
            fbTime: '3d · Public',
            fbText:
              'Need technical or rule support? Reach the organizing team via our 3 official channels: competition.viettel.com, Viettel AI Race Group, or Viettel Careers Fanpage.',
            fbStats: { likes: '760', comments: '54', shares: '138' },
            fit: 'cover',
            bg: '#120306',
          },
          {
            device: 'desktop',
            src: '/viettel/viettelairace2026-post2.jpg',
            title: 'Competition Rules Notice',
            caption:
              'Clean white announcement card framed by the campaign visual system for quick, readable rule clarifications.',
            fbTime: '6d · Public',
            fbText:
              'Official Notice: Data standardization and medical entity recognition methods fall within the exam evaluation scope and will not be answered further to ensure fairness.',
            fbStats: { likes: '615', comments: '41', shares: '95' },
            fit: 'cover',
            bg: '#120306',
          },
        ],
      },
      {
        index: '02',
        title: 'Press Conference Slide Deck (6\u00A0Slides)',
        description:
          'Widescreen briefing deck I designed for the Viettel AI Race 2026 press launch.',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            renderMode: 'led-deck',
            docKind: 'Stage LED Deck',
            pageCount: 6,
            src: '/viettel/viettelairace2026-slides_show_hopbao.pdf',
            title: 'Viettel AI Race 2026 - Press Conference Deck',
            caption:
              '6-slide widescreen presentation deck crafted for the Viettel AI Race 2026 press conference.',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
        ],
      },
    ],
  },
  {
    id: 'viettel-talent-ecosystem',
    number: '02',
    orgBadge: 'Viettel Group',
    title: 'Viettel Talent 2026',
    subtitle: '30-Page Handbook, Closing Slides & Event Films',
    client: 'Viettel Group · VDT & VFC Programs',
    role: '30-Page Handbook · Stage Slides · Event Films',
    year: '2026',
    categories: ['posm-print', 'decks-editorial'],
    accent: '#E11D48',
    accentSecondary: '#FDA4AF',
    coverSrc: '/viettel/vietteltalent2026-kv.jpg',
    coverFit: 'cover',
    coverBg: '#FFFFFF',
    coverLabel: 'Viettel Talent 2026 - Campaign Visual Context',
    summary:
      'Editorial handbook (30\u00A0pages), VFC closing ceremony stage slides, and two event films produced within the Viettel Talent 2026 ecosystem ("Innovate\u00A0at\u00A0the\u00A0core").',
    conceptNote:
      'Building on the official Viettel Talent 2026 key visual (created by the campaign KV team), I designed the 30-page official handbook, crafted the 3-slide VFC closing deck, and led two event films - keeping dense syllabi, speaker rosters, and multi-year initiative tables effortless to read.',
    deliverables: [
      '30-Page Handbook',
      'Closing Stage Slides',
      'Event Films',
    ],
    palette: ['#EE0033', '#E11D48', '#1F2937', '#F3F4F6', '#FFFFFF'],
    chapters: [
      {
        index: '01',
        title: 'Official Program Handbook (30\u00A0Pages)',
        description:
          'Interactive 30-page printed publication introducing Viettel Digital Talent and Viettel Future Changemakers.',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            renderMode: 'handbook',
            docKind: '30-Page Handbook',
            pageCount: 30,
            src: '/viettel/vietteltalent-handbook.pdf',
            title: 'Viettel Talent 2026 - Official Program Handbook',
            caption:
              '30-page editorial handbook covering Viettel Digital Talent and Viettel Future Changemakers curricula, mentors, and initiatives.',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
      {
        index: '02',
        title: 'VFC 2024 Closing Ceremony Slides (3\u00A0Slides)',
        description:
          'Widescreen stage slides designed for the Viettel Future Changemakers Closing Ceremony.',
        layout: 'single',
        assets: [
          {
            type: 'pdf',
            renderMode: 'led-deck',
            docKind: 'Stage LED Deck',
            pageCount: 3,
            src: '/viettel/begiangvfc2024-slides_show.pdf',
            title: 'Viettel Future Changemakers - Closing Ceremony Slides',
            caption:
              '3-slide widescreen LED stage deck created for the Viettel Future Changemakers Closing Ceremony.',
            span: 'sm:col-span-2',
            aspect: 'aspect-[16/9]',
          },
        ],
      },
      {
        index: '03',
        title: 'Event Films & Stage Screenings',
        description:
          'Two films produced for Viettel Future Changemakers and Viettel Talent - one handled 100% solo, and one led on script and post-production direction.',
        layout: 'bento',
        assets: [
          {
            type: 'video',
            id: 'vfc-2024-changemakers-recap',
            orgBadge: 'Viettel Group',
            program: 'Viettel Future Changemakers 2024',
            ownershipBadge: '100% ownership',
            role: 'Full production & editing',
            year: '2024',
            orientation: 'landscape',
            url: 'https://youtu.be/MNxHJ_w-h0g?si=8FPaYPopqhGlsa6B',
            title: 'Changemakers Competition Recap',
            caption:
              'Event recap for Changemakers Competition (VFC\u00A02024), handled 100% end-to-end from pacing and story cut to final edit.',
            deliverables: ['100% ownership', 'Event recap', 'Editing'],
            accent: '#EE0033',
            accentSecondary: '#FDA4AF',
          },
          {
            type: 'video',
            id: 'viettel-talent-2026-phase1-closing',
            orgBadge: 'Viettel Group',
            program: 'Viettel Talent 2026 · Phase 1 Closing',
            ownershipBadge: 'Script & post-prod direction',
            role: 'Scriptwriting & post-production direction',
            year: '2026',
            orientation: 'landscape',
            url: 'https://youtu.be/NzCFq5sJGWA',
            title: 'Viettel Talent 2026 - Phase\u00A01 Closing Film',
            caption:
              'Screening video shown at the Viettel Talent 2026 Phase\u00A01 Closing Ceremony. Wrote the script and guided post-production direction.',
            deliverables: ['Scriptwriting', 'Post-prod direction', 'Stage film'],
            accent: '#E11D48',
            accentSecondary: '#F4EF81',
          },
        ],
      },
    ],
  },
  {
    id: 'bullseye-in-s19ht',
    number: '03',
    orgBadge: 'FTU Forum',
    title: 'Bullseye in S19HT',
    subtitle: 'Collab KV (Character & Dart), Print POSM & Social',
    client: 'Foreign Trade University Student Forum',
    role: 'Collab KV (Character & Dart) · Solo POSM & Social',
    year: '2024',
    categories: ['branding-kv', 'posm-print', 'social'],
    accent: '#E71024',
    accentSecondary: '#F4EF81',
    coverSrc: '/forum/bullseye-kv-back.jpg',
    coverFit: 'cover',
    coverBg: '#09090D',
    coverLabel: 'Bullseye in S19HT - Recruitment Campaign Key Visual',
    summary:
      'Mecha-meets-darts identity for FTU Forum Gen\u00A019 recruitment. I collaborated on the key visual by illustrating the mecha mascot and missile dart, then solo-crafted the flyers, stickers, keychains, and social rollout.',
    conceptNote:
      'Basically a childhood anime daydream turned into a real club campaign. On the collaborative key visual, I illustrated the RX-78-inspired mecha mascot and missile dart; beyond the KV, I designed the print POSM, merch, and social campaign assets end-to-end.',
    deliverables: [
      'Mecha Character (KV)',
      'Missile Dart (KV)',
      'Tri-Fold Flyer',
      'Stickers & Keychains',
      'Social & Booth Assets',
    ],
    palette: ['#E71024', '#EEBA4C', '#F4EF81', '#1D3557', '#0A0B0E'],
    chapters: [
      {
        index: '01',
        title: 'Live KV Narrative - The Breakthrough Throw',
        description:
          'Hover any layer to spotlight it and read its craft note right beside it, or click to zoom.',
        layout: 'narrative',
        sceneType: 'bullseye-throw',
        bgSrc: '/forum/bullseye-background.png',
        assets: [
          {
            slot: 'mecha',
            src: '/forum/bullseye-kv-nhanvat.png',
            title: 'Mecha Mascot Character',
            caption:
              'My vector illustration inspired by the 1979 Gundam RX-78, customized with subtle FTU Forum emblem cues and posed mid-throw.',
            creditBadge: 'My craft · Character',
            creditHighlight: true,
          },
          {
            slot: 'dart',
            src: '/forum/bullseye-kv-phitieu.png',
            title: 'Missile-Style Dart',
            caption:
              'My projectile illustration blending dart geometry with mecha missile thrusters and motion streaks for velocity.',
            creditBadge: 'My craft · Dart',
            creditHighlight: true,
          },
          {
            slot: 'dartboard',
            src: '/forum/bullseye-kv-dartboard.png',
            title: 'Shattered Dartboard',
            caption:
              'Fractured target board absorbing the direct hit - anchoring the breakthrough spirit of Gen 19 recruitment.',
            creditBadge: 'Collab KV',
          },
          {
            slot: 'title',
            src: '/forum/bullseye-kv-text.png',
            title: 'Event Wordmark - Gaoranger Vibe',
            caption:
              'Super Sentai Gaoranger-inspired title lockup with a stylized dart replacing the apostrophe.',
            creditBadge: 'Collab KV · Type',
          },
        ],
      },
      {
        index: '02',
        title: 'Key Visuals & Digital Rollout',
        description:
          'Completed campaign key visuals and digital social rollout. Hover any frame for notes or click to zoom.',
        layout: 'hover-bleed',
        assets: [
          {
            src: '/forum/bullseye-kv-back.jpg',
            title: 'Widescreen Recruitment Cover',
            caption:
              'Collaborative campaign banner uniting my mecha mascot and dart with the shattered dartboard and recruitment timeline.',
            creditBadge: 'Collab KV · 16:9',
            fit: 'cover',
            bg: '#08080C',
            span: 'sm:col-span-2 lg:col-span-8',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/bullseye-kv-avt.jpg',
            title: 'Square Key Visual & Event Avatar',
            caption:
              'Compact square lockup tailored for social announcements and event profile thumbnails.',
            creditBadge: 'Collab KV · 1:1',
            fit: 'cover',
            bg: '#08080C',
            span: 'sm:col-span-2 lg:col-span-4',
            aspect: 'aspect-square lg:aspect-auto lg:h-full',
          },
          {
            src: '/forum/bullseye-socialpost.png',
            title: 'Social Media & Campus Booth Highlights',
            caption:
              'Instagram feed visuals, interview schedule cards, application reminders, and live campus booth snapshots I designed solo.',
            creditBadge: 'Solo design · Digital',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 20%, rgba(29,53,87,0.52) 0%, rgba(231,16,36,0.22) 55%, #08090D 100%)',
            span: 'sm:col-span-2 lg:col-span-12',
            aspect: 'aspect-[16/8.2]',
          },
        ],
      },
      {
        index: '03',
        title: 'Offline Print POSM & Merch (Solo)',
        description:
          'Auto-trimmed print and merch collectibles grounded on one baseline at realistic physical scale. Hover any item for notes or click to zoom.',
        layout: 'item-showcase',
        sceneType: 'bullseye-armory',
        assets: [
          {
            slot: 'flyer',
            src: '/forum/bullseye-flyer.png',
            title: 'Tri-Fold Recruitment Flyer',
            scaleTag: 'A4 Tri-Fold Print',
            caption:
              'Folded print guide covering annual club activities, four department intros, and interview milestones.',
            creditBadge: 'Solo design',
          },
          {
            slot: 'sticker',
            src: '/forum/bullseye-sticker.png',
            title: 'Die-Cut Sticker Pack',
            scaleTag: 'Zip-Lock Collectible',
            caption:
              'Mecha emblem and wordmark decals packaged in matte zip-lock sleeves for booth giveaways.',
            creditBadge: 'Solo design',
          },
          {
            slot: 'keychain',
            src: '/forum/bullseye-keychain.png',
            title: 'Acrylic Dart Keychains',
            scaleTag: '5cm Acrylic Charm',
            caption:
              'Dual-colorway (orange and crimson) charms adapted directly from my missile-dart illustration.',
            creditBadge: 'Solo design',
            creditHighlight: true,
          },
        ],
      },
    ],
  },
  {
    id: 'nhts-ftu-2025',
    number: '04',
    orgBadge: 'FTU',
    title: 'FTU Open Day 2025',
    subtitle: 'Voyage\u00A0to\u00A0the\u00A0Open\u00A0Sea - Solo Event Identity',
    client: 'Foreign Trade University · FTU Open Day 2025',
    role: 'Solo Key Visual · Event Branding · Handbook · POSM',
    year: '2025',
    categories: ['branding-kv', 'posm-print'],
    accent: '#38BDF8',
    accentSecondary: '#F97316',
    coverSrc: '/forum/nhts2025-kv-back.jpg',
    coverFit: 'cover',
    coverBg: '#080B12',
    coverLabel: 'FTU Open Day 2025 - Solo Key Visual Cover',
    summary:
      'My first solo large-scale key visual for FTU Open Day 2025 - centered on a container ship setting sail across backdrops, a printed handbook, stationery, and event merch.',
    conceptNote:
      'A personal milestone (and a few late nights that were worth it). The container ship reflects FTU’s global outlook, with colorful containers standing for its diverse majors and core values. Bold Gotham Black lettering anchors the system across every campus touchpoint.',
    deliverables: [
      'Solo Key Visual',
      'Admissions Handbook',
      'Backdrop & Banners',
      'Street Flags & Gift Bags',
      'Stationery & Avatar Frame',
    ],
    palette: ['#EF4444', '#F97316', '#3B82F6', '#38BDF8', '#F8FAFC'],
    chapters: [
      {
        index: '01',
        title: 'Live KV Narrative - Voyage\u00A0to\u00A0the\u00A0Open\u00A0Sea',
        description:
          'Sunlit ocean voyage built on the official bridge-and-sky backdrop as the container ship surges forward. Hover either layer to read its note right beside it.',
        layout: 'narrative',
        sceneType: 'nhts-voyage',
        bgSrc: '/forum/nhts2025-background.png',
        assets: [
          {
            slot: 'ship',
            src: '/forum/nhts2025-kv-ship.png',
            title: 'Container Ship Vector Illustration',
            caption:
              'Solo vector illustration of the crimson ocean vessel carrying colorful cargo blocks representing FTU’s diverse majors and core values.',
            creditBadge: 'Solo KV · Vessel',
            creditHighlight: true,
          },
          {
            slot: 'title',
            src: '/forum/nhts2025-kv-text.png',
            title: '3D Crystal Ring Typography',
            caption:
              'Gotham Black title lockup energized with coral-to-orange gradients and iridescent semi-circular crystal rings.',
            creditBadge: 'Solo KV · Type',
            creditHighlight: true,
          },
        ],
      },
      {
        index: '02',
        title: 'Key Visuals & Digital Rollout',
        description:
          'Final widescreen and square key visuals paired with the online registration portal and social avatar activation.',
        layout: 'hover-bleed',
        assets: [
          {
            src: '/forum/nhts2025-kv-back.jpg',
            title: 'Widescreen Event Key Visual',
            caption:
              'Full event banner combining the crimson container ship, bridge skyline, and 30/03/2025 schedule lockup.',
            creditBadge: 'Solo KV · 16:9',
            fit: 'cover',
            bg: '#080B12',
            span: 'sm:col-span-2 lg:col-span-8',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/nhts2025-kv-avt.jpg',
            title: 'Square Key Visual & Event Avatar',
            caption:
              'Centered square crop with official FTU crests for event announcements and social profiles.',
            creditBadge: 'Solo KV · 1:1',
            fit: 'cover',
            bg: '#080B12',
            span: 'sm:col-span-2 lg:col-span-4',
            aspect: 'aspect-square lg:aspect-auto lg:h-full',
          },
          {
            src: '/forum/nhts2025-laptop.png',
            title: 'Digital Widescreen Portal',
            caption:
              'Clean screen adaptation used across online registration portals and event previews.',
            creditBadge: 'Digital rollout',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 42%, rgba(56,189,248,0.24) 0%, rgba(59,130,246,0.14) 50%, #070A12 100%)',
            span: 'sm:col-span-1 lg:col-span-6',
            aspect: 'aspect-[16/10]',
          },
          {
            src: '/forum/nhts2025-avatarframe.png',
            title: 'Event Avatar Frame',
            caption:
              'Iridescent geometric frame used by organizers and volunteers ahead of event day.',
            creditBadge: 'Social activation',
            fit: 'cover',
            bg: '#0A0A0D',
            span: 'sm:col-span-1 lg:col-span-6',
            aspect: 'aspect-[16/10]',
          },
        ],
      },
      {
        index: '03',
        title: 'Offline Venue Signage, Handbook & Merch',
        description:
          'All physical touchpoints auto-trimmed to true object bounds and arranged by real-world scale - from campus signage down to printed handbook and handheld gift bags.',
        layout: 'item-showcase',
        sceneType: 'nhts-ecosystem',
        assets: [
          {
            slot: 'banner',
            src: '/forum/nhts2025-banner.png',
            title: 'Overhead Venue Banner',
            scaleTag: 'Large-Format Overhead Span',
            caption:
              'Panoramic suspended venue banner balancing the container ship artwork, check-in schedule, and partner logos across the campus courtyard.',
            creditBadge: 'Venue signage',
            creditHighlight: true,
          },
          {
            slot: 'backdrop',
            src: '/forum/nhts2025-backdrop.png',
            title: 'L-Shaped Check-In Backdrop',
            scaleTag: 'Main Photo Wall',
            caption:
              'Two-wall photo backdrop separating the ship artwork from event times so check-in photos stay clean and readable.',
            creditBadge: 'Venue POSM',
          },
          {
            slot: 'flagbanner',
            src: '/forum/nhts2025-flagbanner.png',
            title: 'Double-Sided Street Pole Flags',
            scaleTag: 'Tall Campus Avenue Flags',
            caption:
              'Vertical street flags featuring student ambassadors and FTU core values: Integrity, Resilience, Innovation, and Excellence.',
            creditBadge: 'Campus flags',
          },
          {
            slot: 'brochure_front',
            src: '/forum/nhts2025-brochure_front.png',
            title: 'Handbook Front Cover',
            scaleTag: 'Printed Guidebook · Cover',
            caption:
              'Institutional header framing the ship illustration with crisp print typography.',
            creditBadge: 'Editorial print',
          },
          {
            slot: 'brochure_open',
            src: '/forum/nhts2025-brochure_open.png',
            title: 'Handbook Interior Spread',
            scaleTag: 'Printed Guidebook · Spread',
            caption:
              'Two-column reading grid with campus aerial photography and clean blue section dividers.',
            creditBadge: 'Editorial layout',
            creditHighlight: true,
          },
          {
            slot: 'brochure_back',
            src: '/forum/nhts2025-brochure_back.png',
            title: 'Handbook Back Cover',
            scaleTag: 'Printed Guidebook · Back',
            caption:
              'Continuation of the bridge horizon paired with editorial credits and a playful FTU mark.',
            creditBadge: 'Editorial print',
          },
          {
            slot: 'bag_front',
            src: '/forum/nhts2025-bag_front.png',
            title: 'Paper Gift Bag - Front',
            scaleTag: 'Handheld Event Bag',
            caption:
              'Key visual layout adapted cleanly around the rope handles for guest welcome kits.',
            creditBadge: 'Event merch',
          },
          {
            slot: 'bag_back',
            src: '/forum/nhts2025-bag_back.png',
            title: 'Paper Gift Bag - Back',
            scaleTag: 'Handheld Event Bag',
            caption:
              'Clean horizon artwork anchored by the Foreign Trade University logo.',
            creditBadge: 'Event merch',
          },
          {
            slot: 'stationery',
            src: '/forum/nhts2025-stationeryset.png',
            title: 'POSM & Stationery Flatlay',
            scaleTag: 'Complete Tabletop Kit',
            caption:
              'Campus map, stamp cards, printed handbook, event flyer, custom NHTS tape, and mascot keychain.',
            creditBadge: 'Stationery flatlay',
          },
        ],
      },
    ],
  },
  {
    id: 'ftu-admissions-social',
    number: '05',
    orgBadge: 'FTU',
    title: 'FTU Admissions Social Suite',
    subtitle: 'Brand Visuals & 2024-2025 Enrollment Posts',
    client: 'Foreign Trade University · Admissions',
    role: 'Visual System · Social Media · Brand Type',
    year: '2024-2025',
    categories: ['social', 'branding-kv'],
    accent: '#EF4444',
    accentSecondary: '#FCA5A5',
    coverSrc: '/forum/ftu-branding1.png',
    coverFit: 'cover',
    coverBg: '#160707',
    coverLabel: 'FTU Crimson Billboard Expression & Social Suite',
    summary:
      'Brand visuals and social posts for FTU’s 2024-2025 enrollment season - moving comfortably between formal announcements and upbeat freshman community content.',
    conceptNote:
      'Admissions updates can easily feel dry, so the goal was keeping deadlines and methods crystal clear while holding onto FTU’s signature crimson energy across both official notices and playful K64 welcome cards.',
    deliverables: [
      'Billboard Mockup',
      '3D Pop Wordmark',
      'Official Notice Templates',
      'Countdown & Webinar Cards',
      'K64 Group Launch',
    ],
    palette: ['#DC2626', '#EF4444', '#FCA5A5', '#FFFFFF', '#18181B'],
    chapters: [
      {
        index: '01',
        title: 'Live Brand Expression - Street to Pop-Art',
        description:
          'Layered stage pairing the outdoor crimson billboard with the kinetic 3D pop-art wordmark burst. Hover either piece to read its note.',
        layout: 'narrative',
        sceneType: 'ftu-brand-burst',
        assets: [
          {
            slot: 'billboard',
            src: '/forum/ftu-branding1.png',
            title: 'Outdoor Billboard Mockup',
            caption:
              'Layered outlined and italic display type set against FTU’s signature crimson gradient in real architectural light.',
            creditBadge: 'OOH expression',
          },
          {
            slot: 'popwordmark',
            src: '/forum/ftu-branding2.png',
            title: '3D Pop-Art Wordmark',
            caption:
              'Comic-style extruded FTU badge built to inject upbeat energy into student outreach touchpoints.',
            creditBadge: 'Custom 3D type',
            creditHighlight: true,
          },
        ],
      },
      {
        index: '02',
        title: '2025 Enrollment Social Suite - Live Facebook Previews',
        description:
          'Interactive mobile and MacBook Facebook feed simulation featuring all six 2025 enrollment posts. Auto-scrolls smoothly or scroll freely yourself - click any post to zoom.',
        layout: 'facebook-mockups',
        fbPage: {
          name: 'Tuyển sinh Đại học Ngoại thương',
          badge: 'FTU',
          accent: '#DC2626',
          urlPath: 'facebook.com/FTUAdmissions',
          mobileLabel: 'Mobile Feed · Outreach & Events',
          desktopLabel: 'MacBook Feed · Official Notices',
        },
        assets: [
          {
            device: 'mobile',
            src: '/forum/ftu-social1.png',
            title: 'K64 Incoming Group Launch - Brave\u00A0The\u00A0Storm',
            caption:
              'Playful textured crimson card welcoming the 2007 cohort into FTU’s official freshman community.',
            fbTime: '1d · Public',
            fbText:
              'Welcome K64 (2007 cohort)! Join the official Foreign Trade University freshman community - Brave\u00A0The\u00A0Storm.',
            fbStats: { likes: '2.4K', comments: '312', shares: '420' },
            fit: 'cover',
            bg: '#09090C',
          },
          {
            device: 'mobile',
            src: '/forum/ftu-social2.png',
            title: 'Portal Closing 1-Week Countdown',
            caption:
              'High-urgency frosted crimson layout spotlighting the PT\u00A01, 3, 4 registration deadline.',
            fbTime: '4d · Public',
            fbText:
              'Only 1 week left before the PT\u00A01, 3, 4 undergraduate registration portal closes. Double-check your application details today!',
            fbStats: { likes: '1.5K', comments: '198', shares: '385' },
            fit: 'cover',
            bg: '#09090C',
          },
          {
            device: 'mobile',
            src: '/forum/ftu-social5.png',
            title: 'Admissions Consultation Webinar',
            caption:
              'Date-forward card hierarchy optimizing webinar registration clarity across Facebook and Zalo.',
            fbTime: '1w · Public',
            fbText:
              'Join our live 2025 Admissions Consultation Webinar with FTU faculty and advisors to answer all your major and application questions.',
            fbStats: { likes: '1.1K', comments: '124', shares: '190' },
            fit: 'cover',
            bg: '#09090C',
          },
          {
            device: 'desktop',
            src: '/forum/ftu-social6.png',
            title: '2025 Undergraduate Admission Methods',
            caption:
              '3D geometric crystal accents framing key admission method disclosures with bold readability.',
            fbTime: '2d · Public',
            fbText:
              'Official overview of Foreign Trade University 2025 undergraduate admission methods, eligibility criteria, and timeline.',
            fbStats: { likes: '3.2K', comments: '410', shares: '890' },
            fit: 'cover',
            bg: '#09090C',
          },
          {
            device: 'desktop',
            src: '/forum/ftu-social3.png',
            title: 'Trial Registration System Launch',
            caption:
              'High-contrast inverted pill tags drawing immediate eye focus to critical system open status.',
            fbTime: '5d · Public',
            fbText:
              'The trial online registration portal is now open. Applicants can log in and practice submitting documents ahead of the official window.',
            fbStats: { likes: '1.9K', comments: '246', shares: '510' },
            fit: 'cover',
            bg: '#09090C',
          },
          {
            device: 'desktop',
            src: '/forum/ftu-social4.png',
            title: 'Official 2025 Admissions Disclosure',
            caption:
              'Clean white-centered editorial card with metallic institution pill for formal announcements.',
            fbTime: '2w · Public',
            fbText:
              'Official 2025 Undergraduate Admissions Information published by the Office of Training Management - Foreign Trade University.',
            fbStats: { likes: '2.7K', comments: '285', shares: '740' },
            fit: 'cover',
            bg: '#09090C',
          },
        ],
      },
    ],
  },
  {
    id: 'ctv-nhts-station-63',
    number: '06',
    orgBadge: 'FTU',
    title: 'Station 63 - Crew Recruitment',
    subtitle: 'F1 Pit-Stop Key Visual for FTU\u00A0Open\u00A0Day\u00A02024',
    client: 'FTU Open Day 2024 · Crew Recruitment',
    role: 'Concept · Vector Illustration · Key Visual',
    year: '2024',
    categories: ['branding-kv'],
    accent: '#FACC15',
    accentSecondary: '#EF4444',
    coverSrc: '/forum/kv-ctv_back.png',
    coverFit: 'cover',
    coverImgClass: 'scale-[1.24]',
    coverBg: '#09090D',
    coverLabel: 'Top-Down Formula 1 Pit Stop Recruitment Key Visual',
    summary:
      'A top-down Formula\u00A01 pit-stop concept ("Station\u00A063") built to recruit event collaborators for FTU\u00A0Open\u00A0Day\u00A02024 - illustrated in Illustrator and finished in Photoshop.',
    conceptNote:
      'Running a campus-wide open day feels a lot like a 2-second pit stop: everyone has a role and timing is everything. Framing the crew from above at "Station\u00A063" (a nod to cohort K63) made recruitment feel far more fun than a plain text poster.',
    deliverables: [
      'Top-Down Vector Art',
      'Widescreen Event Cover',
      'Square Avatar Crop',
      'Custom Racing Title',
    ],
    palette: ['#E11D48', '#FACC15', '#3B82F6', '#1E1B2E', '#FFFFFF'],
    chapters: [
      {
        index: '01',
        title: 'Final Key Visual Composites',
        description:
          'Finished widescreen cover and square avatar adaptations for FTU\u00A0Open\u00A0Day\u00A02024 crew recruitment. Hover either format for notes or click to zoom.',
        layout: 'hover-bleed',
        assets: [
          {
            src: '/forum/kv-ctv_back.png',
            title: 'Widescreen Event Cover (16:9)',
            caption:
              'Track-inspired banner pairing the Station\u00A063 pit scene with the event recruitment layout.',
            creditBadge: 'Solo KV · 16:9',
            creditHighlight: true,
            fit: 'cover',
            imgClassName: 'scale-[1.22]',
            bg: '#09090D',
            span: 'sm:col-span-2 lg:col-span-8',
            aspect: 'aspect-[16/9]',
          },
          {
            src: '/forum/kv-ctv_avt.png',
            title: 'Square Pit-Box Avatar (1:1)',
            caption:
              'Centered overhead pit-box crop accented with checkered flags for square social feeds.',
            creditBadge: 'Solo KV · 1:1',
            fit: 'cover',
            imgClassName: 'scale-[1.28]',
            bg: '#09090D',
            span: 'sm:col-span-2 lg:col-span-4',
            aspect: 'aspect-square lg:aspect-auto lg:h-full',
          },
        ],
      },
      {
        index: '02',
        title: 'Key Visual Craft Breakdown',
        description:
          'Core vector assets illustrated in Illustrator and polished in Photoshop. Hover each element for notes or click to inspect.',
        layout: 'hover-bleed',
        assets: [
          {
            src: '/forum/kv-ctv_xeduachinh.png',
            title: 'Station\u00A063 Pit Box & Red F1 Car',
            caption:
              'Top-down vector illustration of the main crimson race car, Station\u00A063 fuel rig, and six synchronized pit crew members.',
            creditBadge: 'Solo KV · Centerpiece',
            creditHighlight: true,
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 42%, rgba(250,204,21,0.22) 0%, rgba(225,29,72,0.2) 48%, #100C18 100%)',
            span: 'sm:col-span-1 lg:col-span-6',
            aspect: 'aspect-[4/3.6]',
          },
          {
            src: '/forum/kv-ctv_text.png',
            title: 'Custom Racing Event Wordmark',
            caption:
              'Bold italic racing typography flanked by fading checkered flags.',
            creditBadge: 'Solo KV · Type',
            fit: 'stage',
            stageBg:
              'radial-gradient(circle at 50% 50%, rgba(239,68,68,0.28) 0%, rgba(250,204,21,0.12) 52%, #100C18 100%)',
            span: 'sm:col-span-1 lg:col-span-6',
            aspect: 'aspect-[4/3.6]',
          },
        ],
      },
    ],
  },
];

// Standalone single-piece visuals and side projects - image + 1 short line each
const OTHER_CREATIVE_PROJECTS = [
  {
    id: 'ves-scholarship',
    orgBadge: 'Viettel Group',
    category: 'Key Visual Banner',
    year: '2026',
    title: 'Viettel Excellence Scholarship',
    oneLiner:
      'Viettel Excellence Scholarship - Hero banner for 15\u00A0international and 60\u00A0domestic scholarship grants (2026).',
    caption:
      'Hero banner for Viettel Excellence Scholarship, featuring 15\u00A0international and 60\u00A0domestic scholarship grants.',
    src: '/viettel/ves_scholarship-banner.jpg',
    bg: '#F8FAFC',
    accent: '#EE0033',
    accentSecondary: '#FDA4AF',
  },
];

// Dedicated Video Production Archive (Supports 16:9 Landscape & 9:16 Vertical Shorts/Reels)
const CREATIVE_VIDEOS = [
  {
    id: 'vfc-2024-changemakers-recap',
    orgBadge: 'Viettel Group',
    program: 'Viettel Future Changemakers 2024',
    ownershipBadge: '100% ownership',
    role: 'Full video production & editing',
    year: '2024',
    orientation: 'landscape',
    url: 'https://youtu.be/MNxHJ_w-h0g?si=8FPaYPopqhGlsa6B',
    title: 'Changemakers Competition Recap',
    subtitle: 'Viettel Future Changemakers 2024',
    caption:
      'Event recap for Changemakers Competition (VFC 2024), handled 100% end-to-end - from structuring the storyline and pacing to editing and final delivery.',
    deliverables: ['100% ownership', 'Event recap', 'Editing & pacing'],
    accent: '#EE0033',
    accentSecondary: '#FDA4AF',
  },
  {
    id: 'viettel-talent-2026-phase1-closing',
    orgBadge: 'Viettel Group',
    program: 'Viettel Talent 2026 · Phase 1 Closing',
    ownershipBadge: 'Script & post-prod direction',
    role: 'Scriptwriting & post-production direction',
    year: '2026',
    orientation: 'landscape',
    url: 'https://youtu.be/NzCFq5sJGWA',
    title: 'Viettel Talent 2026 - Phase 1 Closing Film',
    subtitle: 'Stage Screening Video',
    caption:
      'Screening film shown at the Viettel Talent 2026 Phase 1 Closing Ceremony. Wrote the narrative script and guided post-production direction through final edit.',
    deliverables: [
      'Scriptwriting',
      'Post-prod direction',
      'Stage screening',
    ],
    accent: '#E11D48',
    accentSecondary: '#F4EF81',
  },
];

const CREATIVE_DISCIPLINES = [
  'Brand Identity',
  'Key Visuals',
  'Vector Illustration',
  'Editorial Layout',
  'Event POSM',
  'Social Systems',
  'Typography',
  'Video & Motion',
];

// ============================================================================
// 2. HELPERS & GLOBAL DESIGN SYSTEM STYLES
// ============================================================================

const formatIndex = (idx) => String(idx + 1).padStart(2, '0');

// Strict client-side URL & local asset path guards (prevents javascript:/data: or protocol-relative injection)
const isSafeHttpUrl = (url) => {
  if (!url) return false;
  try {
    const parsed = new URL(String(url).trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const isSafeAssetPath = (path) => {
  const s = String(path || '').trim();
  return s.startsWith('/') && !s.startsWith('//') && !s.includes('..');
};

// ============================================================================
// 2A. ZERO-LAG IMAGE PRELOAD & DECODE CACHE (PREVENTS POP-IN & SCROLL STUTTER)
// ============================================================================

const loadedImageUrls = new Set();
const inflightImagePreloads = new Set();
const trimmedImageUrlCache = new Map();
const trimmedImagePromiseCache = new Map();

const getImageCandidates = (src) => {
  if (!src) return [];
  const list = [src];
  if (/\.png$/i.test(src)) {
    list.push(src.replace(/\.png$/i, '.jpg'));
    list.push(src.replace(/\.png$/i, '.webp'));
  } else if (/\.jpeg$/i.test(src)) {
    list.push(src.replace(/\.jpeg$/i, '.jpg'));
    list.push(src.replace(/\.jpeg$/i, '.png'));
  } else if (/\.jpg$/i.test(src)) {
    list.push(src.replace(/\.jpg$/i, '.png'));
    list.push(src.replace(/\.jpg$/i, '.webp'));
  }
  return list;
};

const preloadImageUrl = (src) => {
  if (
    typeof window === 'undefined' ||
    !src ||
    loadedImageUrls.has(src) ||
    inflightImagePreloads.has(src)
  ) {
    return;
  }
  inflightImagePreloads.add(src);
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    loadedImageUrls.add(src);
    inflightImagePreloads.delete(src);
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  };
  img.onerror = () => {
    inflightImagePreloads.delete(src);
  };
  img.src = src;
};

// Serialized idle queue so canvas auto-trimming NEVER blocks modal open or scrolling on low-end CPUs
const trimJobQueue = [];
let isTrimWorkerActive = false;

const scheduleIdleWork = (fn, timeout = 500) => {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    return window.requestIdleCallback(fn, { timeout });
  }
  return setTimeout(fn, 32);
};

const flushTrimQueue = () => {
  if (isTrimWorkerActive || trimJobQueue.length === 0) return;
  isTrimWorkerActive = true;
  const nextJob = trimJobQueue.shift();
  scheduleIdleWork(() => {
    nextJob(() => {
      isTrimWorkerActive = false;
      if (trimJobQueue.length > 0) {
        setTimeout(flushTrimQueue, 16);
      }
    });
  }, 600);
};

// Automatically trims transparent or uniform solid margins around cutout mockups
// Ultra-lightweight (<1ms scan on 240px strided grid, queued 1-at-a-time during idle)
const getAutoTrimmedImageUrl = (src) => {
  if (typeof window === 'undefined' || !src) return Promise.resolve(src);
  if (trimmedImageUrlCache.has(src)) {
    return Promise.resolve(trimmedImageUrlCache.get(src));
  }
  if (trimmedImagePromiseCache.has(src)) {
    return trimmedImagePromiseCache.get(src);
  }

  const task = new Promise((resolve) => {
    trimJobQueue.push((done) => {
      const finish = (resultUrl) => {
        resolve(resultUrl);
        done();
      };

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        try {
          const natW = img.naturalWidth || img.width;
          const natH = img.naturalHeight || img.height;
          if (!natW || !natH) {
            finish(src);
            return;
          }

          // Ultra-fast strided scan canvas (capped at 240px -> ~100x faster on weak CPUs)
          const scanMax = 240;
          const scanScale = Math.min(1, scanMax / Math.max(natW, natH));
          const sw = Math.max(1, Math.round(natW * scanScale));
          const sh = Math.max(1, Math.round(natH * scanScale));

          const scanCanvas = document.createElement('canvas');
          scanCanvas.width = sw;
          scanCanvas.height = sh;
          const sctx = scanCanvas.getContext('2d', { willReadFrequently: true });
          if (!sctx) {
            finish(src);
            return;
          }
          sctx.drawImage(img, 0, 0, sw, sh);
          const { data } = sctx.getImageData(0, 0, sw, sh);

          const cornerIdx = [
            0,
            (sw - 1) * 4,
            (sh - 1) * sw * 4,
            ((sh - 1) * sw + (sw - 1)) * 4,
          ];
          const hasTransparentCorners = cornerIdx.some(
            (i) => data[i + 3] < 24
          );

          let bgR = 0;
          let bgG = 0;
          let bgB = 0;
          let useSolidBgTrim = false;

          if (!hasTransparentCorners) {
            bgR = data[cornerIdx[0]];
            bgG = data[cornerIdx[0] + 1];
            bgB = data[cornerIdx[0] + 2];
            const allCornersMatch = cornerIdx.every(
              (i) =>
                Math.abs(data[i] - bgR) +
                  Math.abs(data[i + 1] - bgG) +
                  Math.abs(data[i + 2] - bgB) <=
                24
            );
            if (allCornersMatch) {
              useSolidBgTrim = true;
            }
          }

          if (!hasTransparentCorners && !useSolidBgTrim) {
            trimmedImageUrlCache.set(src, src);
            finish(src);
            return;
          }

          let minX = sw;
          let minY = sh;
          let maxX = -1;
          let maxY = -1;
          const stride = 2;

          for (let y = 0; y < sh; y += stride) {
            const row = y * sw;
            for (let x = 0; x < sw; x += stride) {
              const idx = (row + x) * 4;
              let isContent = false;
              if (hasTransparentCorners) {
                isContent = data[idx + 3] >= 18;
              } else {
                const diff =
                  Math.abs(data[idx] - bgR) +
                  Math.abs(data[idx + 1] - bgG) +
                  Math.abs(data[idx + 2] - bgB);
                isContent = diff > 28;
              }
              if (isContent) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }

          if (maxX <= minX || maxY <= minY) {
            trimmedImageUrlCache.set(src, src);
            finish(src);
            return;
          }

          const trimW = maxX - minX + stride;
          const trimH = maxY - minY + stride;
          const areaRatio = (trimW * trimH) / (sw * sh);

          if (areaRatio > 0.94 || areaRatio < 0.08) {
            trimmedImageUrlCache.set(src, src);
            finish(src);
            return;
          }

          // Map bounding box back to crisp pixels with safety bleed for stride
          const pad = Math.max(4, Math.ceil(stride / scanScale) + 2);
          const sx = Math.max(0, Math.floor(minX / scanScale) - pad);
          const sy = Math.max(0, Math.floor(minY / scanScale) - pad);
          const ex = Math.min(natW, Math.ceil((maxX + stride) / scanScale) + pad);
          const ey = Math.min(natH, Math.ceil((maxY + stride) / scanScale) + pad);
          const cropW = Math.max(1, ex - sx);
          const cropH = Math.max(1, ey - sy);

          const outMax = 960;
          const outScale = Math.min(1, outMax / Math.max(cropW, cropH));
          const outCanvas = document.createElement('canvas');
          outCanvas.width = Math.max(1, Math.round(cropW * outScale));
          outCanvas.height = Math.max(1, Math.round(cropH * outScale));
          const octx = outCanvas.getContext('2d');
          if (!octx) {
            finish(src);
            return;
          }

          octx.drawImage(
            img,
            sx,
            sy,
            cropW,
            cropH,
            0,
            0,
            outCanvas.width,
            outCanvas.height
          );

          if (typeof outCanvas.toBlob === 'function') {
            outCanvas.toBlob(
              (blob) => {
                if (blob) {
                  const blobUrl = URL.createObjectURL(blob);
                  trimmedImageUrlCache.set(src, blobUrl);
                  loadedImageUrls.add(blobUrl);
                  finish(blobUrl);
                } else {
                  finish(src);
                }
              },
              'image/png'
            );
          } else {
            const dataUrl = outCanvas.toDataURL('image/png');
            trimmedImageUrlCache.set(src, dataUrl);
            loadedImageUrls.add(dataUrl);
            finish(dataUrl);
          }
        } catch {
          trimmedImageUrlCache.set(src, src);
          finish(src);
        }
      };
      img.onerror = () => finish(src);
      img.src = src;
    });
    flushTrimQueue();
  });

  trimmedImagePromiseCache.set(src, task);
  return task;
};

// Staggered, bandwidth-friendly preloader (never floods network/decoder on click)
const preloadProjectImages = (project) => {
  if (!project) return;
  const immediate = [];
  const deferred = [];

  if (project.coverSrc) immediate.push(project.coverSrc);
  (project.chapters || []).forEach((chapter, chIdx) => {
    if (chapter.bgSrc) {
      if (chIdx === 0) immediate.push(chapter.bgSrc);
      else deferred.push(chapter.bgSrc);
    }
    (chapter.assets || []).forEach((asset, aIdx) => {
      if (asset.src && asset.type !== 'pdf' && asset.type !== 'video') {
        if (chIdx === 0 && aIdx < 5) {
          immediate.push(asset.src);
        } else {
          deferred.push(asset.src);
        }
      }
    });
  });

  immediate.forEach((u) => preloadImageUrl(u));

  if (deferred.length > 0) {
    let idx = 0;
    const pumpNextBatch = () => {
      const batchEnd = Math.min(idx + 3, deferred.length);
      for (; idx < batchEnd; idx += 1) {
        preloadImageUrl(deferred[idx]);
      }
      if (idx < deferred.length) {
        scheduleIdleWork(pumpNextBatch, 1000);
      }
    };
    scheduleIdleWork(pumpNextBatch, 800);
  }
};

// Extracts clean 11-char YouTube video ID from youtu.be, watch?v=, shorts/, or embed/ URLs
const extractYouTubeId = (urlOrId) => {
  const raw = String(urlOrId || '').trim();
  if (!raw) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
  const match = raw.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : '';
};

// Detects hidden direct-link /admin route (zero links from public pages)
const isAdminPath = (pathname = '', hash = '') => {
  const cleanPath = String(pathname || '').toLowerCase().replace(/\/+$/, '');
  const cleanHash = String(hash || '').toLowerCase().replace(/\/+$/, '');
  return (
    cleanPath === '/admin' ||
    cleanPath.startsWith('/admin/') ||
    cleanHash === '#/admin' ||
    cleanHash === '#admin'
  );
};

// Maps URL paths (/business vs /portfolio) to active portfolio mode
const getModeFromPath = (pathname = '', hash = '', search = '') => {
  const cleanPath = String(pathname || '').toLowerCase().replace(/\/+$/, '');
  const cleanHash = String(hash || '').toLowerCase();
  const cleanSearch = String(search || '').toLowerCase();
  if (
    cleanPath === '/portfolio' ||
    cleanPath.startsWith('/portfolio/') ||
    cleanPath === '/design' ||
    cleanPath.startsWith('/design/') ||
    cleanHash === '#portfolio' ||
    cleanHash === '#/portfolio' ||
    cleanSearch.includes('mode=portfolio') ||
    cleanSearch.includes('view=portfolio')
  ) {
    return 'creative';
  }
  return 'business';
};

// Safely updates browser URL (/business or /portfolio) without crashing in sandboxed iframes
const syncBrowserUrl = (mode, method = 'push') => {
  if (typeof window === 'undefined') return;
  const targetPath = mode === 'creative' ? '/portfolio' : '/business';
  try {
    const currentClean = window.location.pathname.replace(/\/+$/, '');
    if (currentClean === targetPath) return;
    if (method === 'replace') {
      window.history.replaceState({ mode }, '', targetPath);
    } else {
      window.history.pushState({ mode }, '', targetPath);
    }
  } catch {
    // Sandboxed preview environments may disallow pushState; fall back to hash
    try {
      window.location.hash = targetPath;
    } catch {
      // Ignore restricted frame errors
    }
  }
};

// Precision Half-Star Rating Display (renders exact 4.5, 4.0, 3.0, 2.5 stars)
const StarRating = ({ rating = 5, accent = '#FFD147' }) => {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div
      className="inline-flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {stars.map((idx) => {
        const fillPercent =
          rating >= idx ? 100 : rating >= idx - 0.5 ? 50 : 0;
        return (
          <span
            key={idx}
            className="relative inline-block w-3.5 h-3.5 shrink-0"
          >
            <Star className="w-3.5 h-3.5 text-white/15 fill-white/10" />
            {fillPercent > 0 && (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${fillPercent}%` }}
              >
                <Star
                  className="w-3.5 h-3.5"
                  style={{ color: accent, fill: accent }}
                />
              </span>
            )}
          </span>
        );
      })}
      <span className="ml-1.5 font-mono-tech text-[11px] font-semibold text-white/75">
        {Number(rating).toFixed(1)}
      </span>
    </div>
  );
};

// Personal Brand Logo (loads /public/logo.svg with crisp monogram fallback)
const BrandLogo = ({ mode = 'business' }) => {
  const [failed, setFailed] = useState(false);

  if (!failed && PROFILE.logoUrl) {
    return (
      <span
        className={`w-7 h-7 rounded-full overflow-hidden flex items-center justify-center shrink-0 ${
          mode === 'creative'
            ? 'bg-white/10 ring-1 ring-white/15'
            : 'bg-black/[0.04] ring-1 ring-black/[0.08]'
        }`}
      >
        <img
          src={PROFILE.logoUrl}
          alt={PROFILE.name}
          onError={() => setFailed(true)}
          className="w-5 h-5 object-contain"
        />
      </span>
    );
  }

  return (
    <span
      className={`w-7 h-7 rounded-full text-[11px] flex items-center justify-center shrink-0 ${
        mode === 'creative'
          ? 'bg-[#FF5E3A] text-[#11131C] font-syne font-extrabold'
          : 'bg-[#1D1D1F] text-white font-semibold tracking-tight'
      }`}
    >
      {PROFILE.initials}
    </span>
  );
};


// Global pointer coordinate store (always warm, zero React re-renders on pointermove)
const sharedPointerPos = { x: 0, y: 0, initialized: false };
let globalPointerTrackerBound = false;

const bindGlobalPointerTracker = () => {
  if (typeof window === 'undefined' || globalPointerTrackerBound) return;
  globalPointerTrackerBound = true;
  window.addEventListener(
    'pointermove',
    (e) => {
      sharedPointerPos.x = e.clientX;
      sharedPointerPos.y = e.clientY;
      sharedPointerPos.initialized = true;
    },
    { passive: true }
  );
};

const updatePointerFromEvent = (e) => {
  if (!e) return;
  if (typeof e.clientX === 'number' && typeof e.clientY === 'number') {
    sharedPointerPos.x = e.clientX;
    sharedPointerPos.y = e.clientY;
    sharedPointerPos.initialized = true;
  }
};

const updatePointerFromElement = (el) => {
  if (!el || typeof el.getBoundingClientRect !== 'function') return;
  const rect = el.getBoundingClientRect();
  sharedPointerPos.x = rect.left + rect.width * 0.55;
  sharedPointerPos.y = rect.top + rect.height * 0.35;
  sharedPointerPos.initialized = true;
};

// Reactive media-query hook for Mobile & Tablet (< 1024px) UX adaptations
const useCompactTouchViewport = () => {
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 1023px)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = (e) => setIsCompact(e.matches);
    setIsCompact(mq.matches);
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  return isCompact;
};

// ============================================================================
// IPHONE-STYLE HAPTIC TOUCH (LONG-PRESS PEEK & POP) SYSTEM — BOTH PAGES
// Zero conflict with vertical/horizontal scrolling; cancels on >10px movement
// ============================================================================

const hapticPeekListeners = new Set();
const hapticGestureState = {
  pressTimer: null,
  triggerTimer: null,
  startX: 0,
  startY: 0,
  activeEl: null,
  triggeredAt: 0,
};

const openHapticPeek = (payload) => {
  if (!payload) return;
  hapticPeekListeners.forEach((fn) => fn(payload));
};

const closeHapticPeek = () => {
  hapticPeekListeners.forEach((fn) => fn(null));
};

const cancelActiveHapticGesture = () => {
  if (hapticGestureState.pressTimer) {
    clearTimeout(hapticGestureState.pressTimer);
    hapticGestureState.pressTimer = null;
  }
  if (hapticGestureState.triggerTimer) {
    clearTimeout(hapticGestureState.triggerTimer);
    hapticGestureState.triggerTimer = null;
  }
  if (hapticGestureState.activeEl) {
    hapticGestureState.activeEl.classList.remove('haptic-pressing');
    hapticGestureState.activeEl = null;
  }
};

const wasHapticRecentlyTriggered = () =>
  Date.now() - hapticGestureState.triggeredAt < 520;

const createHapticTouchProps = (getPayload, { onClick } = {}) => ({
  onTouchStart: (e) => {
    if (!e.touches || e.touches.length !== 1) {
      cancelActiveHapticGesture();
      return;
    }
    cancelActiveHapticGesture();
    const touch = e.touches[0];
    const targetEl = e.currentTarget;
    hapticGestureState.startX = touch.clientX;
    hapticGestureState.startY = touch.clientY;
    hapticGestureState.activeEl = targetEl;

    // Tactile iOS "sink" build-up while finger holds still
    hapticGestureState.pressTimer = setTimeout(() => {
      if (hapticGestureState.activeEl === targetEl) {
        targetEl.classList.add('haptic-pressing');
      }
    }, 115);

    // Pop Peek preview at 380ms
    hapticGestureState.triggerTimer = setTimeout(() => {
      const payload = typeof getPayload === 'function' ? getPayload() : getPayload;
      cancelActiveHapticGesture();
      if (!payload) return;
      hapticGestureState.triggeredAt = Date.now();
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(14);
        } catch {
          // Ignore unsupported vibration API
        }
      }
      openHapticPeek(payload);
    }, 380);
  },
  onTouchMove: (e) => {
    if (!hapticGestureState.triggerTimer && !hapticGestureState.pressTimer) return;
    const touch = e.touches?.[0];
    if (!touch) {
      cancelActiveHapticGesture();
      return;
    }
    const dx = Math.abs(touch.clientX - hapticGestureState.startX);
    const dy = Math.abs(touch.clientY - hapticGestureState.startY);
    if (dx > 10 || dy > 10) {
      cancelActiveHapticGesture();
    }
  },
  onTouchEnd: () => {
    cancelActiveHapticGesture();
  },
  onTouchCancel: () => {
    cancelActiveHapticGesture();
  },
  onContextMenu: (e) => {
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        window.matchMedia('(max-width: 1023px)').matches)
    ) {
      e.preventDefault();
    }
  },
  onClick: (e) => {
    if (wasHapticRecentlyTriggered()) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (onClick) onClick(e);
  },
});

// Native Apple iOS Haptic Touch Peek & Action Sheet Overlay
const HapticPeekModal = ({ peek, onClose }) => {
  const swipeYRef = useRef(null);

  useEffect(() => {
    if (!peek) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [Boolean(peek), onClose]);

  if (!peek || typeof document === 'undefined') return null;

  const isDark = peek.theme !== 'light';
  const accent = peek.accent || (isDark ? '#FF5E3A' : '#4F46E5');
  const accentSecondary = peek.accentSecondary || (isDark ? '#FFD147' : '#4F46E5');
  const actions = (peek.actions || []).filter(Boolean);

  const handleCardPop = () => {
    const primary = actions[0];
    if (!primary) return;
    onClose();
    if (primary.href && isSafeHttpUrl(primary.href)) {
      window.open(primary.href, '_blank', 'noopener,noreferrer');
    }
    if (primary.onAction) {
      setTimeout(() => primary.onAction(), 40);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Preview: ${peek.title}`}
      onClick={onClose}
      onTouchStart={(e) => {
        swipeYRef.current = e.touches?.[0]?.clientY ?? null;
      }}
      onTouchEnd={(e) => {
        if (swipeYRef.current === null) return;
        const endY = e.changedTouches?.[0]?.clientY ?? swipeYRef.current;
        const dy = endY - swipeYRef.current;
        swipeYRef.current = null;
        if (dy > 75) onClose();
      }}
      className="fixed inset-0 z-[110] flex flex-col items-center justify-center p-4 sm:p-6 bg-black/72 backdrop-blur-xl animate-haptic-backdrop select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[400px] sm:max-w-[440px] flex flex-col gap-3"
      >
        {/* Spring-Popped iOS Preview Card (Tap to Pop into full view) */}
        <div
          role={actions[0] ? 'button' : undefined}
          tabIndex={actions[0] ? 0 : undefined}
          onClick={actions[0] ? handleCardPop : undefined}
          onKeyDown={(e) => {
            if (actions[0] && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              handleCardPop();
            }
          }}
          className={`anim-haptic-card rounded-[26px] overflow-hidden border shadow-[0_28px_80px_rgba(0,0,0,0.55)] ${
            actions[0] ? 'cursor-pointer active:scale-[0.985] transition-transform' : ''
          } ${
            isDark
              ? 'bg-[#151824] border-white/15 text-[#FAF8F5]'
              : 'bg-white border-black/[0.08] text-[#1D1D1F]'
          }`}
        >
          {/* Optional Visual / Thumbnail Header */}
          {peek.image && (
            <div
              className={`relative w-full overflow-hidden ${
                peek.imageAspect || 'aspect-[16/9]'
              } ${isDark ? 'bg-[#090B11]' : 'bg-[#F5F5F7]'}`}
            >
              <img
                src={peek.image}
                alt={peek.title}
                className={`w-full h-full ${
                  peek.imageFit === 'contain'
                    ? 'object-contain p-3'
                    : 'object-cover'
                }`}
              />
              {peek.badge && (
                <span
                  className="absolute top-3 left-3 px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold shadow-md"
                  style={{
                    backgroundColor: isDark ? accentSecondary : '#1D1D1F',
                    color: isDark ? '#11131C' : '#FFFFFF',
                  }}
                >
                  {peek.badge}
                </span>
              )}
              {peek.metaRight && (
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 font-mono-tech text-[10px] text-white/90">
                  {peek.metaRight}
                </span>
              )}
            </div>
          )}

          {/* Rich Peek Body */}
          <div className="p-5 space-y-3">
            {!peek.image && (peek.badge || peek.metaRight) && (
              <div className="flex items-center justify-between gap-2">
                {peek.badge && (
                  <span
                    className="px-2.5 py-0.5 rounded-full font-mono-tech text-[10px] font-bold"
                    style={{
                      backgroundColor: isDark ? accentSecondary : '#EEF2FF',
                      color: isDark ? '#11131C' : '#4F46E5',
                    }}
                  >
                    {peek.badge}
                  </span>
                )}
                {peek.metaRight && (
                  <span
                    className={`font-mono-tech text-[10.5px] ${
                      isDark ? 'text-[#949BB2]' : 'text-[#6E6E73]'
                    }`}
                  >
                    {peek.metaRight}
                  </span>
                )}
              </div>
            )}

            <div>
              {peek.eyebrow && (
                <p
                  className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.12em] mb-1 truncate"
                  style={{ color: isDark ? accentSecondary : accent }}
                >
                  {peek.eyebrow}
                </p>
              )}
              <h3
                className={`text-lg sm:text-xl font-bold leading-snug text-balance ${
                  isDark ? 'font-syne text-[#FAF8F5]' : 'text-[#1D1D1F]'
                }`}
              >
                {peek.title}
              </h3>
              {peek.subtitle && (
                <p
                  className={`mt-0.5 text-xs font-medium ${
                    isDark ? 'text-[#A9B0C6]' : 'text-[#6E6E73]'
                  }`}
                >
                  {peek.subtitle}
                </p>
              )}
            </div>

            {peek.description && (
              <p
                className={`text-xs sm:text-[13px] leading-relaxed line-clamp-4 text-pretty ${
                  isDark ? 'text-[#CBD0E0]' : 'text-[#424245]'
                }`}
              >
                {peek.description}
              </p>
            )}

            {/* Key Impact Metrics Grid (for Work Experience & Education peeks) */}
            {peek.metrics && peek.metrics.length > 0 && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                {peek.metrics.slice(0, 4).map((m) => (
                  <div
                    key={m.label}
                    className={`rounded-xl px-3 py-2 border ${
                      isDark
                        ? 'bg-white/[0.05] border-white/10'
                        : 'bg-[#F5F5F7] border-black/[0.05]'
                    }`}
                  >
                    <p
                      className={`font-mono-tech text-sm font-bold ${
                        isDark ? 'text-[#FFD147]' : 'text-[#1D1D1F]'
                      }`}
                    >
                      {m.value}
                    </p>
                    <p
                      className={`text-[10.5px] leading-tight mt-0.5 truncate ${
                        isDark ? 'text-white/70' : 'text-[#6E6E73]'
                      }`}
                    >
                      {m.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Deliverables / Tags + Optional Color Palette */}
            {((peek.tags && peek.tags.length > 0) ||
              (peek.palette && peek.palette.length > 0)) && (
              <div
                className={`pt-2.5 border-t flex flex-wrap items-center justify-between gap-2 ${
                  isDark ? 'border-white/10' : 'border-black/[0.07]'
                }`}
              >
                {peek.tags && peek.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {peek.tags.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono-tech ${
                          isDark
                            ? 'bg-white/[0.08] text-[#DDE2F0]'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {peek.palette && peek.palette.length > 0 && (
                  <div className="flex items-center -space-x-1 ml-auto">
                    {peek.palette.slice(0, 5).map((hex) => (
                      <span
                        key={hex}
                        className="w-3.5 h-3.5 rounded-full border border-black/30"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* iOS Context-Menu Action Sheet Below Preview */}
        <div
          className={`anim-haptic-actions rounded-[20px] overflow-hidden border divide-y shadow-[0_18px_46px_rgba(0,0,0,0.45)] ${
            isDark
              ? 'bg-[#1B1F2E]/96 border-white/14 divide-white/10 text-[#FAF8F5]'
              : 'bg-white/96 border-black/[0.08] divide-black/[0.07] text-[#1D1D1F]'
          }`}
        >
          {actions.map((act, idx) => {
            const isPrimary = idx === 0;
            const commonCls = `w-full px-4 py-3.5 flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold transition-colors active:opacity-70 cursor-pointer ${
              isDark ? 'hover:bg-white/[0.07]' : 'hover:bg-black/[0.04]'
            }`;

            if (act.href && isSafeHttpUrl(act.href)) {
              return (
                <a
                  key={act.label}
                  href={act.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (act.onAction) act.onAction();
                    onClose();
                  }}
                  className={commonCls}
                >
                  <span style={isPrimary && isDark ? { color: accentSecondary } : undefined}>
                    {act.label}
                  </span>
                  <ExternalLink className="w-4 h-4 opacity-75 shrink-0" />
                </a>
              );
            }

            return (
              <button
                key={act.label}
                type="button"
                onClick={() => {
                  onClose();
                  if (act.onAction) {
                    setTimeout(() => act.onAction(), 30);
                  }
                }}
                className={commonCls}
              >
                <span style={isPrimary && isDark ? { color: accentSecondary } : undefined}>
                  {act.label}
                </span>
                {act.icon === 'copy' ? (
                  <Copy className="w-4 h-4 opacity-75 shrink-0" />
                ) : act.icon === 'zoom' ? (
                  <Maximize2 className="w-4 h-4 opacity-75 shrink-0" />
                ) : (
                  <ArrowUpRight className="w-4 h-4 opacity-75 shrink-0" />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onClose}
            className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-xs font-medium cursor-pointer ${
              isDark
                ? 'text-[#949BB2] hover:bg-white/[0.05]'
                : 'text-[#6E6E73] hover:bg-black/[0.03]'
            }`}
          >
            <span>Close Preview</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

// Viewport-safe, GPU-only cursor-following floating info box (Desktop fine-pointer >= 1024px only)
const CursorFollowTooltip = ({
  visible,
  badge,
  actionLabel = 'Click to view',
  title,
  caption,
  accentSecondary = '#FFD147',
}) => {
  const outerRef = useRef(null);
  const sizeRef = useRef({ w: 276, h: 122 });
  const rafRef = useRef(null);

  const positionTooltip = useCallback((cx, cy) => {
    const node = outerRef.current;
    if (!node || typeof window === 'undefined') return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const { w, h } = sizeRef.current;
    const offset = 16;
    const margin = 12;

    let x = cx + offset;
    let y = cy + offset;

    if (x + w > vw - margin) {
      x = cx - w - offset;
    }
    if (y + h > vh - margin) {
      y = cy - h - offset;
    }

    x = Math.max(margin, Math.min(x, vw - w - margin));
    y = Math.max(margin, Math.min(y, vh - h - margin));

    node.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(
      y
    )}px, 0)`;
  }, []);

  // Measure actual rendered box & snap to cursor before paint (zero jump from offscreen)
  useLayoutEffect(() => {
    if (!visible) return;
    const node = outerRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      sizeRef.current = { w: rect.width, h: rect.height };
    }
    const initX = sharedPointerPos.initialized
      ? sharedPointerPos.x
      : window.innerWidth / 2;
    const initY = sharedPointerPos.initialized
      ? sharedPointerPos.y
      : window.innerHeight / 2;
    positionTooltip(initX, initY);
  }, [visible, title, caption, badge, positionTooltip]);

  // Smooth rAF cursor tracking with zero React state re-renders
  useEffect(() => {
    if (!visible) return;
    const handleMove = (e) => {
      if (e.pointerType === 'touch') return;
      sharedPointerPos.x = e.clientX;
      sharedPointerPos.y = e.clientY;
      sharedPointerPos.initialized = true;
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        positionTooltip(sharedPointerPos.x, sharedPointerPos.y);
      });
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [visible, positionTooltip]);

  if (
    !visible ||
    !title ||
    typeof document === 'undefined' ||
    (typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 1023px)').matches)
  ) {
    return null;
  }

  return createPortal(
    <div
      ref={outerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        transform: 'translate3d(-9999px, -9999px, 0)',
      }}
      className="pointer-events-none z-[95] will-change-transform"
    >
      <div
        role="status"
        className="w-[248px] sm:w-[286px] rounded-xl bg-[#181B26] border border-[#FAF8F5]/18 p-3.5 text-left shadow-[0_14px_34px_rgba(0,0,0,0.58)] anim-tooltip-in"
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          {badge && (
            <span
              className="px-2 py-0.5 rounded-full font-mono-tech text-[9.5px] font-bold text-[#11131C] shrink-0"
              style={{ backgroundColor: accentSecondary }}
            >
              {badge}
            </span>
          )}
          <span className="font-mono-tech text-[9.5px] text-[#949BB2] ml-auto shrink-0">
            {actionLabel}
          </span>
        </div>
        <p className="font-syne text-xs sm:text-[13px] font-bold text-[#FAF8F5] leading-snug text-balance">
          {title}
        </p>
        {caption && (
          <p className="mt-1 text-[11.5px] text-[#CBD0E0] leading-relaxed text-pretty">
            {caption}
          </p>
        )}
      </div>
    </div>,
    document.body
  );
};


// Periodic gently-pulsing hint pill below SWITCH button (fades in, stays, fades out, repeats)
const SwitchHintBubble = ({ text, mode = 'business', hidden = false }) => {
  if (hidden || !text) return null;
  const isCreative = mode === 'creative';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-full right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 mt-2.5 z-50 transition-opacity duration-200 group-hover/switch:opacity-0"
    >
      <div
        className={`switch-hint-cycle relative whitespace-nowrap px-3 py-1.5 rounded-full text-[11px] font-medium shadow-md ${
          isCreative
            ? 'bg-[#1B1F2E] text-[#FFD147] border border-[#FFD147]/40 font-mono-tech'
            : 'bg-[#1D1D1F] text-white border border-white/15'
        }`}
      >
        <span
          className={`absolute -top-1 right-6 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 w-2 h-2 rotate-45 ${
            isCreative
              ? 'bg-[#1B1F2E] border-l border-t border-[#FFD147]/40'
              : 'bg-[#1D1D1F] border-l border-t border-white/15'
          }`}
        />
        <span className="relative z-10">{text}</span>
      </div>
    </div>
  );
};

const AppleStyleSystem = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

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
      overflow-x: hidden;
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
      font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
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

    .perf-card {
      transform: translateZ(0);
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

    .group:hover .design-shine-surface::after,
    .design-shine-surface:hover::after {
      animation: designCardShine 760ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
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
    button, a, [role="button"] {
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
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

    /* iPhone Haptic Touch Tactile Feedback & Spring Peek Animations */
    .haptic-target {
      -webkit-touch-callout: none;
      -webkit-user-select: none;
      user-select: none;
    }

    .haptic-pressing {
      transform: scale(0.962) !important;
      transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1) !important;
    }

    @keyframes hapticBackdropIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes hapticPeekSpring {
      0% {
        opacity: 0;
        transform: translate3d(0, 16px, 0) scale(0.88);
      }
      65% {
        opacity: 1;
        transform: translate3d(0, -2px, 0) scale(1.015);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
    }

    @keyframes hapticActionsSlide {
      0% {
        opacity: 0;
        transform: translate3d(0, 12px, 0) scale(0.95);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
    }

    .animate-haptic-backdrop {
      animation: hapticBackdropIn 180ms ease-out forwards;
    }

    .anim-haptic-card {
      animation: hapticPeekSpring 280ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .anim-haptic-actions {
      animation: hapticActionsSlide 240ms cubic-bezier(0.16, 1, 0.3, 1) 55ms both;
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
      .anim-single-turn-prev,
      .anim-haptic-card,
      .anim-haptic-actions {
        animation: none !important;
      }
    }
  `}</style>
);

// ============================================================================
// 3. REAL A4 PDF GENERATOR & CLEAN IFRAME PRINT ENGINE (RESUME FALLBACK)
// ============================================================================

function buildSinglePageA4Pdf(jpegBytes, imgWidth, imgHeight) {
  const encoder = new TextEncoder();
  const pageWidth = 595.28;
  const pageHeight = 841.89;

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

  const offsets = [0];

  pushStr('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  offsets.push(byteOffset);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets.push(byteOffset);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  offsets.push(byteOffset);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  offsets.push(byteOffset);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  const contentStr = `q\n${pageWidth} 0 0 ${pageHeight} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStr);
  offsets.push(byteOffset);
  pushStr(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushStr('endstream\nendobj\n');

  const xrefOffset = byteOffset;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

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

function generateResumePdfBlob(tags) {
  const W = 1654;
  const H = 2339;
  const marginX = 112;
  const contentW = W - marginX * 2;
  const fontFamily =
    '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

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

  y = drawSectionHeader('PROFESSIONAL SUMMARY', y);
  ctx.fillStyle = '#1F2937';
  ctx.font = `400 21px ${fontFamily}`;
  y = drawWrapped(PROFILE.summary, marginX, y, contentW, 32);
  y += 28;

  y = drawSectionHeader('WORK EXPERIENCE', y);

  EXPERIENCES.forEach((exp) => {
    ctx.fillStyle = '#111827';
    ctx.font = `700 23px ${fontFamily}`;
    ctx.fillText(exp.role, marginX, y);

    const roleWidth = ctx.measureText(exp.role).width;
    ctx.fillStyle = '#4B5563';
    ctx.font = `500 22px ${fontFamily}`;
    ctx.fillText(`  —  ${exp.company}`, marginX + roleWidth, y + 1);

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

  y += 6;
  const colGap = 56;
  const colW = (contentW - colGap) / 2;
  const rightColX = marginX + colW + colGap;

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

function printCleanResumeDocument(tags) {
  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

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
  // Sandbox blocks any script execution inside the print iframe while allowing printing
  iframe.setAttribute('sandbox', 'allow-modals allow-same-origin');
  iframe.setAttribute('aria-hidden', 'true');

  let printed = false;
  const triggerPrint = () => {
    if (printed) return;
    printed = true;
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1000);
    }
  };

  iframe.onload = () => setTimeout(triggerPrint, 80);
  iframe.srcdoc = html;
  document.body.appendChild(iframe);
  setTimeout(triggerPrint, 450);
}

// ============================================================================
// 4. DYNAMIC HOVER-EXPANDING EXPERIENCE CARD (TOP-ALIGNED + WORKPLACE PHOTO)
// ============================================================================

const WorkplacePhoto = ({ src, alt, className = '', fallbackGradient = '' }) => {
  const candidates = useMemo(() => getImageCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const activeSrc = candidates[candidateIdx];
  const [loaded, setLoaded] = useState(() =>
    Boolean(activeSrc && loadedImageUrls.has(activeSrc))
  );

  useEffect(() => {
    setCandidateIdx(0);
  }, [src]);

  useEffect(() => {
    setLoaded(Boolean(activeSrc && loadedImageUrls.has(activeSrc)));
  }, [activeSrc]);

  if (!activeSrc) {
    return (
      <div
        className={`w-full h-full flex items-end p-3 ${className}`}
        style={{
          background:
            fallbackGradient ||
            'linear-gradient(135deg, rgba(79,70,229,0.16) 0%, rgba(14,165,233,0.12) 100%)',
        }}
      >
        <span className="font-mono-tech text-[10px] text-black/45 truncate">
          {src}
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading="eager"
      decoding="async"
      onLoad={() => {
        loadedImageUrls.add(activeSrc);
        setLoaded(true);
      }}
      onError={() => setCandidateIdx((prev) => prev + 1)}
      className={`w-full h-full object-cover transition-opacity duration-300 ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
};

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
  const hoverIntentRef = useRef(null);
  const moveRafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (hoverIntentRef.current) clearTimeout(hoverIntentRef.current);
      if (moveRafRef.current !== null) window.cancelAnimationFrame(moveRafRef.current);
    };
  }, []);

  const handleIntentEnter = (e) => {
    if (e?.pointerType === 'touch') return;
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches) return;
    if (hoverIntentRef.current) clearTimeout(hoverIntentRef.current);
    hoverIntentRef.current = setTimeout(() => {
      onMouseEnter();
    }, 45);
  };

  const handlePointerMove = (e) => {
    if (e?.pointerType === 'touch') return;
    if (!isExpanded || moveRafRef.current !== null) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    moveRafRef.current = window.requestAnimationFrame(() => {
      moveRafRef.current = null;
      const node = cardRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const px = x / rect.width - 0.5;
      const py = y / rect.height - 0.5;

      node.style.setProperty('--mx', `${x.toFixed(1)}px`);
      node.style.setProperty('--my', `${y.toFixed(1)}px`);
      node.style.setProperty('--rx', `${(-py * 3).toFixed(2)}deg`);
      node.style.setProperty('--ry', `${(px * 3).toFixed(2)}deg`);
      node.style.setProperty('--ty', '-5px');
    });
  };

  const handlePointerLeave = () => {
    if (hoverIntentRef.current) {
      clearTimeout(hoverIntentRef.current);
      hoverIntentRef.current = null;
    }
    if (moveRafRef.current !== null) {
      window.cancelAnimationFrame(moveRafRef.current);
      moveRafRef.current = null;
    }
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

  const hapticProps = createHapticTouchProps(
    () => ({
      theme: 'light',
      eyebrow: `${exp.company} · ${exp.subUnit}`,
      title: exp.role,
      subtitle: exp.period,
      badge: `Role ${displayNumber}`,
      image: exp.workplaceImage,
      description: exp.previewSummary,
      metrics: exp.whatIsMyImpact?.metrics || [],
      tags: [...(exp.highlights || []), ...(exp.channels || [])],
      actions: [
        {
          label: 'Open Full Case Study',
          onAction: onOpen,
        },
      ],
    }),
    { onClick: onOpen }
  );

  return (
    <article
      ref={cardRef}
      role="button"
      tabIndex={0}
      aria-label={`Open case study for ${exp.role} at ${exp.company}`}
      onPointerEnter={handleIntentEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onBlur={handlePointerLeave}
      {...hapticProps}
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
      className={`exp-card-shell haptic-target group min-w-0 rounded-[26px] sm:rounded-[28px] overflow-hidden cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-[#4F46E5] active:scale-[0.985] lg:active:scale-100 lg:h-[495px] flex flex-col p-5 sm:p-7 ${
        isExpanded
          ? 'border border-white/15 shadow-[0_28px_64px_rgba(15,23,42,0.28)]'
          : 'apple-glass-card hover:border-white'
      }`}
    >
      {/* Cross-Fading Dark Liquid Glass Layer */}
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
      <div className="relative z-10 flex items-center justify-between gap-3 shrink-0">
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

      {/* Top-Aligned Title Block (Strictly Aligned Top-to-Top Across All Panels) */}
      <div className="relative z-10 mt-4 sm:mt-5 flex flex-col justify-start shrink-0 lg:min-h-[108px]">
        <p
          className={`text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] mb-1.5 transition-colors duration-300 ${
            isExpanded ? 'text-indigo-300' : 'text-[#4F46E5]'
          }`}
        >
          {exp.company}
        </p>

        <h3
          className={`text-xl sm:text-[22px] font-semibold tracking-tight leading-snug transition-colors duration-300 ${
            isExpanded ? 'text-white' : 'text-[#1D1D1F]'
          }`}
        >
          {exp.role}
        </h3>

        <p
          className={`mt-1.5 text-xs leading-relaxed transition-colors duration-300 ${
            isExpanded ? 'text-white/55' : 'text-[#6E6E73]'
          }`}
        >
          {exp.subUnit}
        </p>
      </div>

      {/* Workplace Photo Frame (Aligned Below Header Across All Cards) */}
      {exp.workplaceImage && (
        <div
          className={`relative z-10 mt-4 w-full rounded-[18px] overflow-hidden border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 ${
            isExpanded
              ? 'h-32 sm:h-36 border-white/15 shadow-[0_12px_30px_rgba(0,0,0,0.45)]'
              : 'h-44 sm:h-48 lg:h-40 border-black/[0.06] shadow-[0_4px_14px_rgba(15,23,42,0.06)]'
          }`}
        >
          <WorkplacePhoto
            src={exp.workplaceImage}
            alt={exp.workplaceCaption || `${exp.company} workplace`}
            fallbackGradient={exp.accentGlow}
            className={`transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isExpanded ? 'scale-[1.04]' : 'group-hover:scale-[1.03]'
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
          />
        </div>
      )}

      {/* Middle Expandable Preview Drawer + Bottom Action Bar */}
      <div className="relative z-10 flex flex-col justify-end flex-1 mt-4 lg:mt-3">
        <div
          className={`transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isExpanded || isSingleResult
              ? 'overflow-hidden max-h-[175px] opacity-100 mt-1 pb-1'
              : 'lg:overflow-hidden lg:max-h-0 lg:opacity-0 lg:mt-0 max-lg:max-h-none max-lg:opacity-100 max-lg:mt-0'
          }`}
        >
          <p
            className={`text-[13px] leading-relaxed line-clamp-3 lg:line-clamp-2 transition-colors duration-300 ${
              isExpanded ? 'text-white/80' : 'text-[#424245]'
            }`}
          >
            {exp.previewSummary}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {exp.highlights.map((item) => (
              <span
                key={item}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium leading-none transition-colors ${
                  isExpanded
                    ? 'bg-white/10 text-white/90 border border-white/15'
                    : 'bg-black/[0.045] text-[#424245]'
                }`}
              >
                {item}
              </span>
            ))}
            {exp.channels.map((ch) => (
              <span
                key={ch}
                className={`px-2.5 py-1 rounded-full text-[11px] leading-none transition-colors ${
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

        {/* Matched Custom Tags Pill Indicator */}
        {matchedTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {matchedTags.map((tag) => (
              <span
                key={tag.id}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium leading-none ${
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

        {/* Footer Action Prompt (Generous mt-5 on mobile/tablet so divider line never touches pills) */}
        <div
          className={`mt-5 lg:mt-auto pt-4 border-t flex items-center justify-between transition-colors duration-300 ${
            isExpanded ? 'border-white/12' : 'border-black/[0.08]'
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
// 5. CASE STUDY MODAL (BUSINESS MINIMAL — 3 MANDATORY BLOCKS + WORKPLACE PHOTO)
// ============================================================================

const CaseStudyModal = ({
  experience,
  currentIndex,
  total,
  onClose,
  onNavigate,
}) => {
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const progressBarRef = useRef(null);
  const maxScrollRef = useRef(0);
  const rafIdRef = useRef(null);

  const syncScrollMetrics = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    maxScrollRef.current = Math.max(0, el.scrollHeight - el.clientHeight);
    if (progressBarRef.current) {
      const ratio =
        maxScrollRef.current > 0
          ? Math.min(1, Math.max(0, el.scrollTop / maxScrollRef.current))
          : 1;
      progressBarRef.current.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
    }
  }, []);

  useEffect(() => {
    if (!experience) return;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'translate3d(0,0,0) scaleX(0)';
    }
    const raf = window.requestAnimationFrame(syncScrollMetrics);
    return () => window.cancelAnimationFrame(raf);
  }, [experience?.id, syncScrollMetrics]);

  useEffect(() => {
    if (!experience) return;
    const scroller = scrollRef.current;
    const inner = contentRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncScrollMetrics);
    ro.observe(scroller);
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [experience?.id, syncScrollMetrics]);

  useEffect(() => {
    if (!experience) return;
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
  }, [Boolean(experience), total, onClose, onNavigate]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const handleScroll = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      const el = scrollRef.current;
      const bar = progressBarRef.current;
      if (!el || !bar) return;
      const max =
        maxScrollRef.current || Math.max(0, el.scrollHeight - el.clientHeight);
      const ratio = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 1;
      bar.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
    });
  }, []);

  if (!experience) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-3"
      role="dialog"
      aria-modal="true"
      aria-label={`${experience.role} at ${experience.company}`}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 transition-opacity"
      />

      <div className="relative z-10 w-full max-w-[1280px] h-[100dvh] sm:h-[96dvh] flex flex-col rounded-none sm:rounded-[24px] bg-white border border-white shadow-[0_32px_90px_rgba(15,23,42,0.28)] overflow-hidden animate-modal-in">
        {/* 120fps GPU Reading Progress Bar */}
        <div className="h-[3px] w-full bg-black/[0.06] shrink-0 overflow-hidden">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left will-change-transform bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9]"
            style={{ transform: 'translate3d(0,0,0) scaleX(0)' }}
          />
        </div>

        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-3 border-b border-black/[0.06] bg-white shrink-0">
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
          className="modal-scroll-area flex-1 overflow-y-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-8"
        >
          <div ref={contentRef} className="max-w-[1160px] mx-auto space-y-8">
            {/* Role Banner (Side-by-Side on Desktop for Maximum Screen Efficiency) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className={experience.workplaceImage ? 'lg:col-span-5' : 'lg:col-span-12'}>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4F46E5] mb-2">
                  {experience.subUnit}
                </p>
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1D1D1F] leading-tight">
                  {experience.role}
                </h2>
                <p className="mt-3 text-sm text-[#515154] leading-relaxed">
                  {experience.previewSummary}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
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

              {/* Real Workplace Photo Banner */}
              {experience.workplaceImage && (
                <figure className="lg:col-span-7 rounded-2xl overflow-hidden border border-black/[0.07] bg-[#F5F5F7]">
                  <div className="w-full aspect-[16/9] overflow-hidden">
                    <WorkplacePhoto
                      src={experience.workplaceImage}
                      alt={
                        experience.workplaceCaption ||
                        `${experience.company} workplace`
                      }
                      fallbackGradient={experience.accentGlow}
                    />
                  </div>
                  {experience.workplaceCaption && (
                    <figcaption className="px-4 py-2 text-[11px] font-medium text-[#6E6E73] bg-[#FAFAFC] border-t border-black/[0.05]">
                      {experience.workplaceCaption}
                    </figcaption>
                  )}
                </figure>
              )}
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

              <div
                className={`grid gap-3 ${
                  experience.whatIsMyImpact.metrics.length >= 4
                    ? 'grid-cols-2 lg:grid-cols-4'
                    : 'grid-cols-1 sm:grid-cols-3'
                }`}
              >
                {experience.whatIsMyImpact.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl bg-white/[0.06] border border-white/10 p-4 flex flex-col justify-between"
                  >
                    <p className="font-mono-tech text-xl sm:text-2xl font-bold text-white tracking-tight">
                      {metric.value}
                    </p>
                    <div className="mt-1.5">
                      <p className="text-xs font-medium text-white/85 leading-snug">
                        {metric.label}
                      </p>
                      {metric.subtext && (
                        <p className="mt-0.5 font-mono-tech text-[10px] text-indigo-200/75 leading-snug">
                          {metric.subtext}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {experience.whatIsMyImpact.highlights &&
                experience.whatIsMyImpact.highlights.length > 0 && (
                  <ul className="space-y-2.5 pt-1">
                    {experience.whatIsMyImpact.highlights.map((item) => (
                      <li
                        key={item.label}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-white/85 leading-relaxed"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0"
                        />
                        <span>
                          <strong className="font-semibold text-white">
                            {item.label}:
                          </strong>{' '}
                          {item.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

              <p className="text-xs sm:text-sm text-white/65 leading-relaxed border-t border-white/10 pt-4">
                {experience.whatIsMyImpact.qualitative}
              </p>
            </section>
          </div>
        </div>

        {/* Footer Navigation Between Filtered Roles */}
        {total > 1 && (
          <div className="safe-bottom flex items-center justify-between px-4 sm:px-8 py-3 border-t border-black/[0.06] bg-[#FAFAFC] shrink-0">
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
  const [downloadState, setDownloadState] = useState('idle');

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

  const handleDownloadPdf = async () => {
    if (downloadState === 'generating') return;
    setDownloadState('generating');

    try {
      const fileName = PROFILE.resumeFileName || 'Resume_HoangNamLe.pdf';
      let usedStaticPdf = false;

      if (isSafeAssetPath(PROFILE.resumePdfUrl)) {
        try {
          const res = await fetch(PROFILE.resumePdfUrl, { method: 'HEAD' });
          const contentType = res.headers.get('content-type') || '';
          if (res.ok && contentType.toLowerCase().includes('pdf')) {
            const link = document.createElement('a');
            link.href = PROFILE.resumePdfUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            usedStaticPdf = true;
          }
        } catch {
          // Fall back cleanly to generated A4 PDF in sandbox preview
        }
      }

      if (!usedStaticPdf) {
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
      portfolioTracker.trackEvent('resume_download', {
        targetId: 'resume-pdf',
        targetLabel: fileName,
      });
      if (onNotify) onNotify(`Downloaded ${fileName}`);
      setTimeout(() => setDownloadState('idle'), 2000);
    } catch {
      setDownloadState('idle');
      printCleanResumeDocument(tags);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Resume Preview"
    >
      <div onClick={onClose} className="fixed inset-0 bg-black/60" />

      <div className="relative z-10 w-full max-w-[1060px] h-[100dvh] sm:h-[96dvh] flex flex-col rounded-none sm:rounded-[24px] bg-white border border-black/10 shadow-2xl overflow-hidden animate-modal-in">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-3 border-b border-black/[0.06] bg-[#FAFAFC] shrink-0">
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
              onClick={() => {
                portfolioTracker.trackEvent('resume_print', {
                  targetId: 'resume-print',
                  targetLabel: 'Resume Print',
                });
                printCleanResumeDocument(tags);
              }}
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
          className="modal-scroll-area overflow-y-auto p-6 sm:p-10 text-[#1D1D1F] space-y-6 bg-white"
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
};

// ============================================================================
// 5C. SMART DESIGN ASSET DISPLAY (REAL IMAGE + STUDIO STAGE + BESPOKE FALLBACK)
// ============================================================================

const DesignAssetImage = ({
  src,
  alt,
  projectId,
  accent = '#E71024',
  accentSecondary = '#F4EF81',
  fit = 'cover',
  bg = '#07070A',
  stageBg = '',
  floatMotion = false,
  eager = false,
  priority = false,
  imgClassName = '',
  className = '',
}) => {
  const candidates = useMemo(() => getImageCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const activeSrc = candidates[candidateIdx];
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(() =>
    Boolean(activeSrc && loadedImageUrls.has(activeSrc))
  );

  useEffect(() => {
    setCandidateIdx(0);
  }, [src]);

  useEffect(() => {
    if (activeSrc && (loadedImageUrls.has(activeSrc) || imgRef.current?.complete)) {
      loadedImageUrls.add(activeSrc);
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [activeSrc]);

  useEffect(() => {
    if (priority && imgRef.current) {
      imgRef.current.setAttribute('fetchpriority', 'high');
    }
  }, [priority, activeSrc]);

  const handleImgLoad = () => {
    if (activeSrc) loadedImageUrls.add(activeSrc);
    setLoaded(true);
  };

  const imgLoading = eager || priority ? 'eager' : 'lazy';
  const fadeClass = loaded
    ? 'opacity-100'
    : 'opacity-0 transition-opacity duration-200';

  if (activeSrc) {
    if (fit === 'natural') {
      return (
        <div
          className={`relative w-full overflow-hidden ${className}`}
          style={{ backgroundColor: bg }}
        >
          <img
            ref={imgRef}
            src={activeSrc}
            alt={alt}
            loading={imgLoading}
            decoding="async"
            onLoad={handleImgLoad}
            onError={() => setCandidateIdx((prev) => prev + 1)}
            className={`w-full h-auto block ${fadeClass} ${imgClassName}`}
          />
        </div>
      );
    }

    if (fit === 'stage' || fit === 'typo') {
      const backdropStyle = stageBg
        ? { background: stageBg }
        : {
            backgroundColor: bg,
            backgroundImage: `radial-gradient(circle at 50% 42%, ${accent}40 0%, ${accentSecondary}16 44%, #09090E 100%)`,
          };

      return (
        <div
          className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}
          style={backdropStyle}
        >
          {fit === 'typo' && (
            <>
              <div
                aria-hidden="true"
                className="animate-kinetic-rays pointer-events-none absolute inset-[-20%]"
                style={{
                  background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, ${accent}30 40deg, transparent 90deg, ${accentSecondary}24 160deg, transparent 220deg, ${accent}22 300deg, transparent 360deg)`,
                }}
              />
              <div
                aria-hidden="true"
                className="animate-stage-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent"
              />
            </>
          )}
          <img
            ref={imgRef}
            src={activeSrc}
            alt={alt}
            loading={imgLoading}
            decoding="async"
            onLoad={handleImgLoad}
            onError={() => setCandidateIdx((prev) => prev + 1)}
            className={`relative z-10 max-w-[96%] max-h-[95%] w-auto h-auto object-contain ${
              fit === 'typo' || floatMotion ? 'animate-typo-float' : ''
            } ${fadeClass} ${imgClassName}`}
          />
        </div>
      );
    }

    return (
      <div
        className={`relative w-full h-full overflow-hidden ${className}`}
        style={{ backgroundColor: bg }}
      >
        <img
          ref={imgRef}
          src={activeSrc}
          alt={alt}
          loading={imgLoading}
          decoding="async"
          onLoad={handleImgLoad}
          onError={() => setCandidateIdx((prev) => prev + 1)}
          className={`w-full h-full ${
            fit === 'contain' ? 'object-contain p-3 sm:p-5' : 'object-cover'
          } ${fadeClass} ${imgClassName}`}
        />
      </div>
    );
  }

  // Bespoke fallback card shown only in preview sandboxes without /public assets
  const fileName = src ? src.split('/').pop() : '';

  return (
    <div
      className={`relative w-full h-full min-h-[200px] overflow-hidden select-none flex flex-col justify-between p-5 sm:p-6 ${className}`}
      style={{
        backgroundColor: '#0A0A0E',
        backgroundImage: `radial-gradient(circle at 82% 22%, ${accent}38 0%, ${accentSecondary}16 42%, transparent 72%)`,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono-tech font-semibold tracking-wide text-[#08080A]"
          style={{ backgroundColor: accentSecondary }}
        >
          Local asset
        </span>
        <span className="font-mono-tech text-[10px] text-white/55 truncate max-w-[200px]">
          {src}
        </span>
      </div>

      <div className="relative z-10 mt-auto pt-6">
        <p className="font-syne text-base sm:text-lg font-bold text-white leading-snug max-w-md">
          {alt}
        </p>
        <p className="mt-1 font-mono-tech text-[11px] text-white/50">
          {fileName} · renders automatically from your public/ folder
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// 5D. FULLSCREEN IMAGE LIGHTBOX INSPECTOR
// ============================================================================

const DesignLightbox = ({
  assets,
  currentIndex,
  project,
  onClose,
  onNavigate,
}) => {
  const touchStartRef = useRef(null);
  const isOpen =
    currentIndex !== null && Boolean(assets && assets[currentIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && assets.length > 1) onNavigate(1);
      if (e.key === 'ArrowLeft' && assets.length > 1) onNavigate(-1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, assets?.length, onClose, onNavigate]);

  if (!isOpen) return null;

  const asset = assets[currentIndex];

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col bg-black/96 text-white animate-modal-in"
      role="dialog"
      aria-modal="true"
      aria-label={asset.title}
    >
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-2.5 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <p className="font-mono-tech text-[10.5px] tracking-wide text-white/55 truncate">
            {project?.title} · {asset.chapterTitle}
          </p>
          <p className="text-sm font-semibold text-white truncate">
            {asset.title}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="px-2.5 py-1 rounded-full bg-white/10 font-mono-tech text-xs text-white/85">
            {currentIndex + 1} / {assets.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen image"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        onTouchStart={(e) => {
          const t = e.touches?.[0];
          if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const t = e.changedTouches?.[0];
          if (!t) {
            touchStartRef.current = null;
            return;
          }
          const dx = t.clientX - touchStartRef.current.x;
          const dy = t.clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.15 && assets.length > 1) {
            onNavigate(dx < 0 ? 1 : -1);
          } else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.4) {
            onClose();
          }
        }}
        className="relative flex-1 flex items-center justify-center p-2 sm:p-4 min-h-0 touch-none"
      >
        {assets.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous image"
            className="absolute left-3 sm:left-5 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/70 hover:bg-white hover:text-[#08080A] border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="w-full max-w-[96vw] h-full max-h-[86dvh] rounded-xl overflow-hidden border border-white/10 bg-black flex items-center justify-center">
          <DesignAssetImage
            src={asset.src}
            alt={asset.title}
            projectId={project?.id}
            accent={project?.accent}
            accentSecondary={project?.accentSecondary}
            fit="contain"
            bg="#000000"
            eager
            priority
          />
        </div>

        {assets.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next image"
            className="absolute right-3 sm:right-5 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/70 hover:bg-white hover:text-[#08080A] border border-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="safe-bottom px-4 sm:px-6 py-2.5 border-t border-white/10 bg-black/80 text-center shrink-0">
        <p className="text-xs sm:text-sm text-white/75 max-w-2xl mx-auto text-pretty">
          {asset.caption}
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// 5D-2. VIEW-ONLY PDF.JS CANVAS ENGINE, LIVE COVER PREVIEW & READER MODAL
// (Renders decks & handbooks strictly to canvas — zero browser download/print UI)
// ============================================================================

const PDFJS_CDN_SCRIPT =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const PDFJS_CDN_WORKER =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfJsLoadPromise = null;
const pdfDocPromiseCache = new Map();

const loadPdfJs = () => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_CDN_WORKER;
    return Promise.resolve(window.pdfjsLib);
  }
  if (pdfJsLoadPromise) return pdfJsLoadPromise;

  pdfJsLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-pdfjs="true"]');
    if (existing) {
      existing.addEventListener('load', () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_CDN_WORKER;
          resolve(window.pdfjsLib);
        } else {
          reject(new Error('PDF.js failed to initialize'));
        }
      });
      existing.addEventListener('error', () =>
        reject(new Error('Failed to load PDF.js'))
      );
      return;
    }

    const script = document.createElement('script');
    script.src = PDFJS_CDN_SCRIPT;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.referrerPolicy = 'no-referrer';
    script.dataset.pdfjs = 'true';
    script.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_CDN_WORKER;
        resolve(window.pdfjsLib);
      } else {
        pdfJsLoadPromise = null;
        reject(new Error('PDF.js global missing'));
      }
    };
    script.onerror = () => {
      pdfJsLoadPromise = null;
      reject(new Error('PDF.js CDN load error'));
    };
    document.head.appendChild(script);
  });

  return pdfJsLoadPromise;
};

const getCachedPdfDocument = (src) => {
  if (!isSafeAssetPath(src)) {
    return Promise.reject(new Error('Blocked unsafe PDF source path'));
  }
  if (pdfDocPromiseCache.has(src)) return pdfDocPromiseCache.get(src);

  const promise = loadPdfJs()
    .then((pdfjsLib) =>
      pdfjsLib.getDocument({
        url: src,
        isEvalSupported: false,
        disableAutoFetch: false,
        disableStream: false,
      }).promise
    )
    .catch((err) => {
      pdfDocPromiseCache.delete(src);
      throw err;
    });

  pdfDocPromiseCache.set(src, promise);
  return promise;
};

// Offscreen PDF page texture cache so 3D flipbooks & LED screens never collide on a single canvas
const pdfPageImageCache = new Map();
const pdfPageRenderQueue = new Map();

const renderPdfPageToImage = (src, pageNum, targetWidth = 960) => {
  if (!src || !pageNum || pageNum < 1) return Promise.resolve(null);
  const key = `${src}::${pageNum}::${targetWidth}`;
  if (pdfPageImageCache.has(key)) {
    return Promise.resolve(pdfPageImageCache.get(key));
  }
  if (pdfPageRenderQueue.has(key)) {
    return pdfPageRenderQueue.get(key);
  }

  let detectedTotalPages = 1;
  const job = getCachedPdfDocument(src)
    .then((pdfDoc) => {
      detectedTotalPages = pdfDoc.numPages || 1;
      if (pageNum > detectedTotalPages) return null;
      return pdfDoc.getPage(pageNum);
    })
    .then((page) => {
      if (!page) return null;
      const baseVp = page.getViewport({ scale: 1 });
      const dpr = Math.min(
        typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
        1.75
      );
      const scale = (targetWidth / Math.max(baseVp.width, 1)) * dpr;
      const viewport = page.getViewport({ scale });

      const offscreen = document.createElement('canvas');
      offscreen.width = Math.max(1, Math.floor(viewport.width));
      offscreen.height = Math.max(1, Math.floor(viewport.height));
      const ctx = offscreen.getContext('2d', { alpha: false });
      if (!ctx) return null;

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, offscreen.width, offscreen.height);

      return page
        .render({
          canvasContext: ctx,
          viewport,
        })
        .promise.then(() => {
          const dataUrl = offscreen.toDataURL('image/jpeg', 0.93);
          const result = {
            url: dataUrl,
            width: baseVp.width,
            height: baseVp.height,
            aspectRatio: baseVp.width / Math.max(baseVp.height, 1),
            numPages: detectedTotalPages,
          };
          pdfPageImageCache.set(key, result);
          pdfPageRenderQueue.delete(key);
          return result;
        });
    })
    .catch((err) => {
      pdfPageRenderQueue.delete(key);
      throw err;
    });

  pdfPageRenderQueue.set(key, job);
  return job;
};

// ============================================================================
// 5D-2A. INTERACTIVE 3D FLIPBOOK HANDBOOK SHOWCASE
// Strictly renders 1 full PDF page per book face (never splits 1 PDF page in 2),
// auto-matches real PDF page aspect ratio, and pauses smoothly when frozen
// ============================================================================

const InteractiveHandbookShowcase = ({ asset, project, isPaused = false }) => {
  const isCompact = useCompactTouchViewport();
  const [totalPages, setTotalPages] = useState(asset.pageCount || 30);
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [isCoverHovered, setIsCoverHovered] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [flipState, setFlipState] = useState(null); // { direction: 'next' | 'prev', fromStep, toStep }
  // Mobile/Tablet single-page state
  const [mobilePage, setMobilePage] = useState(1);
  const [mobileTurn, setMobileTurn] = useState(null); // { dir: 'next' | 'prev', fromPage, toPage }
  const [mobileDragX, setMobileDragX] = useState(0);

  const [pageTextures, setPageTextures] = useState({});
  const [pageAspect, setPageAspect] = useState(0.707); // Auto-updated from real PDF page 1
  const [isInView, setIsInView] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const containerRef = useRef(null);
  const isCoverHoveredRef = useRef(false);
  const isHoveringBookRef = useRef(false);
  const lastManualRef = useRef(0);
  const lastAutoFlipRef = useRef(Date.now());
  const flipTimerRef = useRef(null);
  const mobileTurnTimerRef = useRef(null);
  const pointerStartXRef = useRef(null);
  const mobileTouchRef = useRef(null);

  const accentSecondary = project?.accentSecondary || '#FDA4AF';

  // Always pair 2 distinct PDF pages into 1 open spread (Page 1 | Page 2, Page 3 | Page 4...)
  const totalSteps = Math.max(1, Math.ceil(totalPages / 2));
  const openSpreadAspect = pageAspect * 2;
  const renderResolution = 1120;

  useEffect(() => {
    setTotalPages(asset.pageCount || 30);
    setIsBookOpen(false);
    setIsCoverHovered(false);
    setCurrentStep(0);
    setFlipState(null);
    setMobilePage(1);
    setMobileTurn(null);
    setMobileDragX(0);
    setLoadFailed(false);
    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    if (mobileTurnTimerRef.current) clearTimeout(mobileTurnTimerRef.current);
  }, [asset?.src, asset?.pageCount]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    const scroller = el?.closest('.modal-scroll-area');
    if (!scroller) return;
    const onModalScroll = () => {
      if (isCoverHoveredRef.current) {
        isCoverHoveredRef.current = false;
        setIsCoverHovered(false);
      }
    };
    scroller.addEventListener('scroll', onModalScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onModalScroll);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
      if (mobileTurnTimerRef.current) clearTimeout(mobileTurnTimerRef.current);
    };
  }, []);

  const ensurePagesLoaded = useCallback(
    (pages, width = renderResolution) => {
      if (!asset?.src) return;
      pages.forEach((p) => {
        if (p < 1 || p > totalPages) return;
        renderPdfPageToImage(asset.src, p, width)
          .then((res) => {
            if (!res) return;
            if (res.numPages && res.numPages !== totalPages) {
              setTotalPages(res.numPages);
            }
            if (p === 1 && res.aspectRatio) {
              setPageAspect(res.aspectRatio);
            }
            setPageTextures((prev) =>
              prev[p] === res.url ? prev : { ...prev, [p]: res.url }
            );
          })
          .catch(() => {
            if (p === 1) setLoadFailed(true);
          });
      });
    },
    [asset?.src, totalPages]
  );

  // Preload first 4 pages immediately so opening the book feels instant
  useEffect(() => {
    ensurePagesLoaded([1, 2, 3, 4], renderResolution);
  }, [asset?.src]);

  // Preload current + adjacent pages/spreads for zero-stutter turns (desktop & mobile)
  useEffect(() => {
    if (!isBookOpen) return;
    if (isCompact) {
      ensurePagesLoaded(
        [
          mobilePage,
          Math.min(totalPages, mobilePage + 1),
          Math.min(totalPages, mobilePage + 2),
          Math.max(1, mobilePage - 1),
          Math.max(1, mobilePage - 2),
        ],
        960
      );
      return;
    }
    const next1 = (currentStep + 1) % totalSteps;
    const next2 = (currentStep + 2) % totalSteps;
    const prev1 = (currentStep - 1 + totalSteps) % totalSteps;

    ensurePagesLoaded(
      [
        currentStep * 2 + 1,
        currentStep * 2 + 2,
        next1 * 2 + 1,
        next1 * 2 + 2,
        next2 * 2 + 1,
        next2 * 2 + 2,
        prev1 * 2 + 1,
        prev1 * 2 + 2,
      ],
      renderResolution
    );
  }, [isBookOpen, isCompact, mobilePage, totalPages, currentStep, totalSteps, ensurePagesLoaded]);

  const triggerFlip = useCallback(
    (direction, isAuto = false) => {
      if (flipState || totalSteps <= 1) return;
      if (!isAuto) {
        lastManualRef.current = Date.now();
      }
      const targetStep =
        direction === 'next'
          ? (currentStep + 1) % totalSteps
          : (currentStep - 1 + totalSteps) % totalSteps;

      ensurePagesLoaded(
        [targetStep * 2 + 1, targetStep * 2 + 2],
        renderResolution
      );

      setFlipState({
        direction,
        fromStep: currentStep,
        toStep: targetStep,
      });

      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
      flipTimerRef.current = setTimeout(() => {
        setCurrentStep(targetStep);
        setFlipState(null);
      }, 560);
    },
    [flipState, totalSteps, currentStep, ensurePagesLoaded]
  );

  // Smooth auto-flip on desktop only (mobile/tablet readers flip manually at their own pace)
  useEffect(() => {
    if (isCompact || !isBookOpen || !isInView || isPaused || totalSteps <= 1) return;
    const interval = setInterval(() => {
      if (document.hidden || isHoveringBookRef.current || flipState) return;
      const now = Date.now();
      if (now - lastManualRef.current < 3200) return;
      if (now - lastAutoFlipRef.current < 2600) return;

      lastAutoFlipRef.current = now;
      triggerFlip('next', true);
    }, 250);

    return () => clearInterval(interval);
  }, [isBookOpen, isInView, isPaused, totalSteps, flipState, triggerFlip]);

  const handleOpenBook = () => {
    isCoverHoveredRef.current = false;
    setIsCoverHovered(false);
    setCurrentStep(0);
    setMobilePage(1);
    setMobileTurn(null);
    setMobileDragX(0);
    lastManualRef.current = 0;
    lastAutoFlipRef.current = Date.now() - 800;
    setIsBookOpen(true);
  };

  const turnMobilePage = useCallback(
    (delta) => {
      if (mobileTurn || totalPages <= 1) return;
      const target = Math.min(totalPages, Math.max(1, mobilePage + delta));
      if (target === mobilePage) return;
      const dir = target > mobilePage ? 'next' : 'prev';
      ensurePagesLoaded(
        [target, Math.min(totalPages, target + 1), Math.max(1, target - 1)],
        960
      );
      setMobileTurn({ dir, fromPage: mobilePage, toPage: target });
      if (mobileTurnTimerRef.current) clearTimeout(mobileTurnTimerRef.current);
      mobileTurnTimerRef.current = setTimeout(() => {
        setMobilePage(target);
        setMobileTurn(null);
      }, 360);
    },
    [mobileTurn, mobilePage, totalPages, ensurePagesLoaded]
  );

  const jumpMobilePage = useCallback(
    (targetRaw) => {
      const target = Math.min(totalPages, Math.max(1, Number(targetRaw) || 1));
      if (mobileTurnTimerRef.current) clearTimeout(mobileTurnTimerRef.current);
      setMobileTurn(null);
      setMobileDragX(0);
      setMobilePage(target);
      ensurePagesLoaded(
        [target, Math.min(totalPages, target + 1), Math.max(1, target - 1)],
        960
      );
    },
    [totalPages, ensurePagesLoaded]
  );

  // Map each open spread strictly to two whole consecutive PDF pages
  const getPageNum = (stepIdx, side) =>
    side === 'left' ? stepIdx * 2 + 1 : stepIdx * 2 + 2;

  const isFlippingNext = flipState?.direction === 'next';
  const isFlippingPrev = flipState?.direction === 'prev';

  const baseLeftPage = getPageNum(
    isFlippingPrev ? flipState.toStep : currentStep,
    'left'
  );
  const baseRightPage = getPageNum(
    isFlippingNext ? flipState.toStep : currentStep,
    'right'
  );
  const flipFrontPage = flipState
    ? getPageNum(flipState.fromStep, isFlippingNext ? 'right' : 'left')
    : null;
  const flipBackPage = flipState
    ? getPageNum(flipState.toStep, isFlippingNext ? 'left' : 'right')
    : null;

  const displayStep = flipState ? flipState.toStep : currentStep;
  const startPage = displayStep * 2 + 1;
  const endPage = Math.min(totalPages, displayStep * 2 + 2);
  const pageIndicatorLabel =
    startPage === endPage
      ? `Page ${String(startPage).padStart(2, '0')} / ${totalPages}`
      : `Pages ${String(startPage).padStart(2, '0')}-${String(endPage).padStart(
          2,
          '0'
        )} / ${totalPages}`;

  const renderBookFace = (pageNum, side) => {
    if (!pageNum) return null;
    const isLeft = side === 'left';

    // Clean blank paper sheet if total PDF page count is odd
    if (pageNum > totalPages) {
      return (
        <div className="relative w-full h-full bg-[#F5F5F7] select-none">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.04) 6%, transparent 14%)',
            }}
          />
        </div>
      );
    }

    const tex = pageTextures[pageNum];

    return (
      <div className="relative w-full h-full bg-white overflow-hidden select-none">
        {tex ? (
          <img
            src={tex}
            alt={`Page ${pageNum}`}
            draggable={false}
            className="w-full h-full object-contain bg-white"
          />
        ) : loadFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#121218] text-white/75">
            <BookOpen className="w-7 h-7 mb-2 text-[#FDA4AF]" />
            <p className="font-syne text-sm font-bold">{asset.title}</p>
            <p className="font-mono-tech text-[10px] text-white/50 mt-1">
              Page {pageNum} / {totalPages}
            </p>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#F4F4F6] text-[#6B7280]">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        )}

        {/* Realistic Subtle Paper Fold & Spine Curvature Lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isLeft
              ? 'linear-gradient(270deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.05) 3.5%, transparent 11%)'
              : 'linear-gradient(90deg, rgba(0,0,0,0.22) 0%, rgba(255,255,255,0.28) 2.5%, rgba(0,0,0,0.05) 6%, transparent 12%)',
          }}
        />
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative rounded-[24px] border border-white/12 bg-[#08090E] px-3 sm:px-6 py-6 sm:py-8 shadow-[0_24px_64px_rgba(0,0,0,0.65)] select-none ${
        isPaused || !isInView ? 'stage-paused' : ''
      }`}
      style={{
        backgroundImage: `
          radial-gradient(ellipse 64% 52% at 50% 48%, rgba(225,29,72,0.18) 0%, transparent 68%),
          radial-gradient(ellipse 84% 26% at 50% 95%, rgba(255,255,255,0.05) 0%, transparent 72%)
        `,
      }}
    >
      {!isBookOpen ? (
        <div className="flex flex-col items-center justify-center min-h-[380px] sm:min-h-[470px] lg:min-h-[540px]">
          <button
            type="button"
            onPointerEnter={(e) => {
              if (e?.pointerType === 'touch' || isCompact) return;
              updatePointerFromEvent(e);
              if (!isCoverHoveredRef.current) {
                isCoverHoveredRef.current = true;
                setIsCoverHovered(true);
              }
            }}
            onPointerMove={(e) => {
              if (e?.pointerType === 'touch' || isCompact) return;
              updatePointerFromEvent(e);
              if (!isCoverHoveredRef.current) {
                isCoverHoveredRef.current = true;
                setIsCoverHovered(true);
              }
            }}
            onPointerLeave={() => {
              if (isCoverHoveredRef.current) {
                isCoverHoveredRef.current = false;
                setIsCoverHovered(false);
              }
            }}
            onFocus={(e) => {
              if (isCompact) return;
              updatePointerFromElement(e.currentTarget);
              isCoverHoveredRef.current = true;
              setIsCoverHovered(true);
            }}
            onBlur={() => {
              isCoverHoveredRef.current = false;
              setIsCoverHovered(false);
            }}
            {...createHapticTouchProps(
              () => ({
                theme: 'dark',
                eyebrow: project?.title || 'Editorial Print',
                title: asset.title,
                badge: `${totalPages} pages · View only`,
                image: pageTextures[1] || project?.coverSrc,
                imageFit: 'contain',
                imageAspect: 'aspect-[4/3]',
                description: asset.caption,
                accent: project?.accent,
                accentSecondary,
                actions: [
                  {
                    label: `Open Handbook (${totalPages} pages)`,
                    onAction: handleOpenBook,
                  },
                ],
              }),
              { onClick: handleOpenBook }
            )}
            aria-label={`Open ${asset.title}`}
            className="haptic-target group relative flex flex-col items-center w-full bg-transparent border-0 p-1 sm:p-2 cursor-pointer focus:outline-none"
          >

            <div className="relative transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2 group-hover:scale-[1.03]">
              <div
                aria-hidden="true"
                className="absolute top-[5px] bottom-[5px] -right-[9px] w-[10px] rounded-r-[4px] border-y border-r border-black/30 shadow-md"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, #F9FAFB 0px, #F9FAFB 1.5px, #D1D5DB 1.5px, #D1D5DB 3px)',
                }}
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-[5px] left-[6px] right-[-6px] h-[6px] rounded-b-[4px] bg-gradient-to-b from-[#D1D5DB] to-[#9CA3AF] opacity-85"
              />

              <div
                style={{
                  aspectRatio: `${pageAspect}`,
                  width: isCompact
                    ? `min(72vw, 340px, calc(50dvh * ${pageAspect}))`
                    : `min(82vw, 680px, calc(68dvh * ${pageAspect}))`,
                }}
                className="relative rounded-r-[12px] rounded-l-[4px] overflow-hidden bg-white shadow-[0_28px_68px_rgba(0,0,0,0.85)] ring-1 ring-white/25"
              >
                {pageTextures[1] ? (
                  <img
                    src={pageTextures[1]}
                    alt={asset.title}
                    className="w-full h-full object-contain bg-white"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#13131A] text-white">
                    <Loader2 className="w-6 h-6 animate-spin text-[#FDA4AF] mb-2" />
                    <span className="font-mono-tech text-[10px] text-white/60">
                      Loading handbook...
                    </span>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(0,0,0,0.42) 0%, rgba(255,255,255,0.28) 2.5%, rgba(0,0,0,0.2) 5%, rgba(255,255,255,0.08) 7%, transparent 14%)',
                  }}
                />
              </div>
            </div>

            <span className="mt-6 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/[0.08] group-hover:bg-white group-hover:text-[#08080A] border border-white/15 font-mono-tech text-[11px] font-semibold text-white/90 transition-colors">
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                {isCompact
                  ? `Tap to read (${totalPages} pages · 1-page view)`
                  : `Open handbook (${totalPages} pages · 2-page spread)`}
              </span>
            </span>
          </button>

          <CursorFollowTooltip
            visible={isCoverHovered && !isBookOpen && !isPaused}
            badge={`${totalPages} pages · View only`}
            actionLabel="Click to open"
            title={asset.title}
            caption={asset.caption}
            accentSecondary={accentSecondary}
          />
        </div>
      ) : isCompact ? (
        /* MOBILE / TABLET: Consistently LARGER than closed cover, right-anchored with bound left spine */
        <div className="flex flex-col items-center justify-between w-full min-h-[460px] sm:min-h-[540px] anim-book-mobile-open">
          {/* Top Reader Header Bar */}
          <div className="w-full flex items-center justify-between gap-2 mb-3 px-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/12 font-mono-tech text-[10.5px] font-semibold text-white">
              <span>
                Page {String(mobileTurn ? mobileTurn.toPage : mobilePage).padStart(2, '0')} / {totalPages}
              </span>
            </span>
            <span className="font-mono-tech text-[10px] text-white/55">
              Swipe left/right to flip
            </span>
          </div>

          {/* Right-Anchored Expanded Single-Page Book Frame (always wider & clearer than closed cover) */}
          <div className="w-full flex justify-end pl-3 sm:pl-5">
            <div
              onTouchStart={(e) => {
                const t = e.touches?.[0];
                if (!t) return;
                mobileTouchRef.current = {
                  x: t.clientX,
                  y: t.clientY,
                  time: Date.now(),
                  locked: null,
                };
              }}
              onTouchMove={(e) => {
                const st = mobileTouchRef.current;
                const t = e.touches?.[0];
                if (!st || !t) return;
                const dx = t.clientX - st.x;
                const dy = t.clientY - st.y;
                if (st.locked === null) {
                  if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
                    st.locked = 'x';
                  } else if (Math.abs(dy) > 10) {
                    st.locked = 'y';
                  }
                }
                if (st.locked === 'x') {
                  const clamped = Math.max(-130, Math.min(130, dx));
                  setMobileDragX(clamped);
                }
              }}
              onTouchEnd={(e) => {
                const st = mobileTouchRef.current;
                mobileTouchRef.current = null;
                setMobileDragX(0);
                if (!st || st.locked !== 'x') return;
                const t = e.changedTouches?.[0];
                if (!t) return;
                const dx = t.clientX - st.x;
                const dt = Math.max(1, Date.now() - st.time);
                const velocity = Math.abs(dx) / dt;
                if (Math.abs(dx) > 34 || (Math.abs(dx) > 18 && velocity > 0.35)) {
                  turnMobilePage(dx < 0 ? 1 : -1);
                }
              }}
              onTouchCancel={() => {
                mobileTouchRef.current = null;
                setMobileDragX(0);
              }}
              style={{
                aspectRatio: `${pageAspect}`,
                width: `min(96%, 540px, calc(74dvh * ${pageAspect}))`,
              }}
              className="book-stage-perspective relative rounded-r-[14px] rounded-l-[5px] bg-gradient-to-b from-[#23252E] via-[#15161D] to-[#0E0F14] p-[5px] pl-[7px] shadow-[0_28px_72px_rgba(0,0,0,0.88)] ring-1 ring-white/18 touch-pan-y"
            >
              {/* Left Turned-Page Stack Peek (gives realistic open-book right-page depth) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[6px] bottom-[6px] -left-[10px] w-[10px] rounded-l-[4px] border-y border-l border-white/15 shadow-lg"
                style={{
                  background:
                    mobilePage > 1
                      ? 'repeating-linear-gradient(90deg, #4B5563 0px, #D1D5DB 1.5px, #9CA3AF 3px)'
                      : 'linear-gradient(90deg, #1E202B 0%, #2D3040 100%)',
                }}
              />
              {/* Right Remaining-Page Stack Edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[6px] bottom-[6px] -right-[7px] w-[7px] rounded-r-[3px] border-y border-r border-black/30"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, #F9FAFB 0px, #E5E7EB 1.5px, #D1D5DB 3px)',
                }}
              />

              {/* Single Crisp Full-Size Page Stage */}
              <div className="relative w-full h-full rounded-r-[9px] rounded-l-[3px] overflow-hidden bg-white">
                {/* Base / Destination Page */}
                <div className="absolute inset-0">
                  {renderBookFace(
                    mobileTurn?.dir === 'next' ? mobileTurn.toPage : mobilePage,
                    'right'
                  )}
                </div>

                {/* Live Interactive Drag Curl Overlay (follows finger while swiping) */}
                {!mobileTurn && mobileDragX !== 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20"
                    style={{
                      transformOrigin: 'left center',
                      transform: `rotateY(${Math.max(
                        -28,
                        Math.min(18, mobileDragX * 0.22)
                      ).toFixed(1)}deg)`,
                      boxShadow:
                        mobileDragX < 0
                          ? 'inset -18px 0 28px rgba(0,0,0,0.16)'
                          : 'inset 18px 0 28px rgba(0,0,0,0.14)',
                    }}
                  />
                )}

                {/* Animated Turning Page Leaf */}
                {mobileTurn && (
                  <div
                    key={`${mobileTurn.dir}-${mobileTurn.fromPage}-${mobileTurn.toPage}`}
                    className={`pointer-events-none absolute inset-0 z-20 shadow-[0_14px_34px_rgba(0,0,0,0.45)] ${
                      mobileTurn.dir === 'next'
                        ? 'anim-single-turn-next'
                        : 'anim-single-turn-prev'
                    }`}
                  >
                    {renderBookFace(
                      mobileTurn.dir === 'next'
                        ? mobileTurn.fromPage
                        : mobileTurn.toPage,
                      'right'
                    )}
                  </div>
                )}

                {/* Subtle Tap Zones: Left 28% = Prev Page, Right 72% = Next Page */}
                <button
                  type="button"
                  onClick={() => turnMobilePage(-1)}
                  disabled={mobilePage <= 1}
                  aria-label="Previous page"
                  className="absolute inset-y-0 left-0 w-[28%] z-30 bg-transparent border-0 cursor-pointer disabled:cursor-default focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => turnMobilePage(1)}
                  disabled={mobilePage >= totalPages}
                  aria-label="Next page"
                  className="absolute inset-y-0 right-0 w-[72%] z-30 bg-transparent border-0 cursor-pointer disabled:cursor-default focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Thumb Page Scrubber + Navigation Controls */}
          <div className="w-full mt-4 space-y-3 px-1">
            <div className="flex items-center gap-3">
              <span className="font-mono-tech text-[10px] text-white/50 shrink-0">01</span>
              <input
                type="range"
                min={1}
                max={totalPages}
                value={mobileTurn ? mobileTurn.toPage : mobilePage}
                onChange={(e) => jumpMobilePage(e.target.value)}
                aria-label="Flip through handbook pages"
                className="handbook-scrubber flex-1"
              />
              <span className="font-mono-tech text-[10px] text-white/50 shrink-0">
                {String(totalPages).padStart(2, '0')}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => turnMobilePage(-1)}
                disabled={mobilePage <= 1}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white/[0.08] active:bg-white/20 disabled:opacity-35 border border-white/12 font-mono-tech text-xs text-white cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsBookOpen(false);
                  setMobileTurn(null);
                  setMobileDragX(0);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.05] active:bg-white/15 border border-white/10 font-mono-tech text-[11px] text-white/75 cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Close</span>
              </button>

              <button
                type="button"
                onClick={() => turnMobilePage(1)}
                disabled={mobilePage >= totalPages}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white/[0.08] active:bg-white/20 disabled:opacity-35 border border-white/12 font-mono-tech text-xs text-white cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onMouseEnter={() => {
            isHoveringBookRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveringBookRef.current = false;
            lastAutoFlipRef.current = Date.now() - 1200;
          }}
          className="flex flex-col items-center anim-book-open"
        >
          <div
            onPointerDown={(e) => {
              pointerStartXRef.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (pointerStartXRef.current === null) return;
              const dx = e.clientX - pointerStartXRef.current;
              pointerStartXRef.current = null;
              if (Math.abs(dx) > 45) {
                triggerFlip(dx < 0 ? 'next' : 'prev', false);
              }
            }}
            style={{
              aspectRatio: `${openSpreadAspect}`,
              width: `min(100%, 1520px, calc(78dvh * ${openSpreadAspect}))`,
            }}
            className="book-stage-perspective relative rounded-[14px] bg-gradient-to-b from-[#23252E] via-[#15161D] to-[#0E0F14] p-[6px] sm:p-[9px] shadow-[0_34px_92px_rgba(0,0,0,0.9)] ring-1 ring-white/15"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[10px] bottom-[10px] left-[2px] w-[5px] rounded-l-sm"
              style={{
                background:
                  'repeating-linear-gradient(90deg, #9CA3AF 0px, #E5E7EB 1.5px, #D1D5DB 3px)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[10px] bottom-[10px] right-[2px] w-[5px] rounded-r-sm"
              style={{
                background:
                  'repeating-linear-gradient(90deg, #D1D5DB 0px, #E5E7EB 1.5px, #9CA3AF 3px)',
              }}
            />

            <div className="relative w-full h-full grid grid-cols-2 rounded-[9px] overflow-hidden bg-white">
              <div
                role="button"
                tabIndex={0}
                onClick={() => triggerFlip('prev', false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerFlip('prev', false);
                  }
                }}
                aria-label="Turn to previous spread"
                className="relative w-full h-full cursor-pointer group/left"
              >
                {renderBookFace(baseLeftPage, 'left')}

                {isFlippingPrev && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/55 via-black/20 to-transparent anim-book-under-reveal"
                  />
                )}

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 w-10 h-10 opacity-0 group-hover/left:opacity-100 transition-opacity duration-200"
                  style={{
                    background:
                      'linear-gradient(45deg, rgba(0,0,0,0.18) 0%, rgba(255,255,255,0.85) 45%, transparent 52%)',
                  }}
                />
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => triggerFlip('next', false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerFlip('next', false);
                  }
                }}
                aria-label="Turn to next spread"
                className="relative w-full h-full cursor-pointer group/right"
              >
                {renderBookFace(baseRightPage, 'right')}

                {isFlippingNext && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent anim-book-under-reveal"
                  />
                )}

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 w-10 h-10 opacity-0 group-hover/right:opacity-100 transition-opacity duration-200"
                  style={{
                    background:
                      'linear-gradient(315deg, rgba(0,0,0,0.18) 0%, rgba(255,255,255,0.85) 45%, transparent 52%)',
                  }}
                />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[10px] z-20"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.16) 45%, rgba(0,0,0,0.28) 50%, rgba(0,0,0,0.12) 56%, transparent 100%)',
                }}
              />

              {flipState && (
                <div
                  className={`book-leaf-3d pointer-events-none absolute inset-y-0 w-1/2 z-30 shadow-[0_14px_38px_rgba(0,0,0,0.48)] ${
                    isFlippingNext
                      ? 'left-1/2 anim-book-flip-next'
                      : 'left-0 anim-book-flip-prev'
                  }`}
                >
                  <div className="book-face-front absolute inset-0 overflow-hidden">
                    {renderBookFace(
                      flipFrontPage,
                      isFlippingNext ? 'right' : 'left'
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 anim-book-front-shade"
                      style={{
                        background: isFlippingNext
                          ? 'linear-gradient(90deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.06) 35%, rgba(0,0,0,0.34) 100%)'
                          : 'linear-gradient(270deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.06) 35%, rgba(0,0,0,0.34) 100%)',
                      }}
                    />
                  </div>

                  <div className="book-face-back absolute inset-0 overflow-hidden">
                    {renderBookFace(
                      flipBackPage,
                      isFlippingNext ? 'left' : 'right'
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 anim-book-back-shade"
                      style={{
                        background: isFlippingNext
                          ? 'linear-gradient(270deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.18) 22%, rgba(0,0,0,0.14) 100%)'
                          : 'linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.18) 22%, rgba(0,0,0,0.14) 100%)',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => triggerFlip('prev', false)}
              aria-label="Previous spread"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/18 border border-white/12 font-mono-tech text-xs text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>

            <span className="px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10 font-mono-tech text-xs text-white/85">
              {pageIndicatorLabel}
            </span>

            <button
              type="button"
              onClick={() => triggerFlip('next', false)}
              aria-label="Next spread"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/18 border border-white/12 font-mono-tech text-xs text-white transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsBookOpen(false);
                setFlipState(null);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/12 border border-white/10 font-mono-tech text-[11px] text-white/65 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Close book</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 5D-2B. STAGE LED SCREEN PRESENTATION DECK SHOWCASE
// Balanced stage LED display scale, snappy auto-advance + manual swipe/arrows
// ============================================================================

const LedStageDeckShowcase = ({ asset, project, isPaused = false }) => {
  const isCompact = useCompactTouchViewport();
  const [totalSlides, setTotalSlides] = useState(asset.pageCount || 6);
  const [currentSlide, setCurrentSlide] = useState(1);
  const [slideDir, setSlideDir] = useState('next');
  const [slideTextures, setSlideTextures] = useState({});
  const [slideAspect, setSlideAspect] = useState(16 / 9);
  const [isInView, setIsInView] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const stageRef = useRef(null);
  const mobileRailRef = useRef(null);
  const isHoveringRef = useRef(false);
  const lastManualRef = useRef(0);
  const lastAutoStepRef = useRef(Date.now());
  const touchStartXRef = useRef(null);

  const accent = project?.accent || '#EE0033';
  const accentSecondary = project?.accentSecondary || '#FDA4AF';

  useEffect(() => {
    setTotalSlides(asset.pageCount || 6);
    setCurrentSlide(1);
    setSlideDir('next');
    setSlideAspect(16 / 9);
    setLoadFailed(false);
  }, [asset?.src, asset?.pageCount]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ensureSlidesLoaded = useCallback(
    (slides) => {
      if (!asset?.src) return;
      slides.forEach((s) => {
        if (s < 1 || s > totalSlides) return;
        renderPdfPageToImage(asset.src, s, 1180)
          .then((res) => {
            if (!res) return;
            if (res.numPages && res.numPages !== totalSlides) {
              setTotalSlides(res.numPages);
            }
            if (s === 1 && res.aspectRatio) {
              setSlideAspect(res.aspectRatio);
            }
            setSlideTextures((prev) =>
              prev[s] === res.url ? prev : { ...prev, [s]: res.url }
            );
          })
          .catch(() => {
            if (s === 1) setLoadFailed(true);
          });
      });
    },
    [asset?.src, totalSlides]
  );

  // Preload active slide + adjacent slides (and all slides for short mobile decks)
  useEffect(() => {
    if (isCompact && totalSlides <= 10) {
      ensureSlidesLoaded(Array.from({ length: totalSlides }, (_, i) => i + 1));
      return;
    }
    const nextSlide = (currentSlide % totalSlides) + 1;
    const next2 = ((currentSlide + 1) % totalSlides) + 1;
    const prevSlide = ((currentSlide - 2 + totalSlides) % totalSlides) + 1;
    ensureSlidesLoaded([1, currentSlide, nextSlide, next2, prevSlide]);
  }, [isCompact, currentSlide, totalSlides, ensureSlidesLoaded]);

  const goSlide = useCallback(
    (delta, isAuto = false) => {
      if (totalSlides <= 1) return;
      if (!isAuto) {
        lastManualRef.current = Date.now();
      }
      setSlideDir(delta >= 0 ? 'next' : 'prev');
      setCurrentSlide((prev) => ((prev - 1 + delta + totalSlides) % totalSlides) + 1);
    },
    [totalSlides]
  );

  const jumpToSlide = useCallback(
    (target) => {
      if (target === currentSlide) return;
      lastManualRef.current = Date.now();
      setSlideDir(target > currentSlide ? 'next' : 'prev');
      setCurrentSlide(target);
    },
    [currentSlide]
  );

  // Snappy auto-advance slides on desktop only (mobile uses smooth native swipe rail)
  useEffect(() => {
    if (isCompact || !isInView || isPaused || totalSlides <= 1) return;
    const timer = setInterval(() => {
      if (document.hidden || isHoveringRef.current) return;
      const now = Date.now();
      if (now - lastManualRef.current < 3200) return;
      if (now - lastAutoStepRef.current < 2600) return;

      lastAutoStepRef.current = now;
      goSlide(1, true);
    }, 250);

    return () => clearInterval(timer);
  }, [isInView, isPaused, totalSlides, goSlide]);

  const scrollMobileSlideTo = useCallback((slideNum) => {
    const rail = mobileRailRef.current;
    if (!rail) return;
    const targetCard = rail.children[slideNum - 1];
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    setCurrentSlide(slideNum);
  }, []);

  const handleMobileRailScroll = useCallback(() => {
    const rail = mobileRailRef.current;
    if (!rail || totalSlides <= 1) return;
    const center = rail.scrollLeft + rail.clientWidth / 2;
    let best = 1;
    let bestDist = Infinity;
    Array.from(rail.children).forEach((child, idx) => {
      const mid = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(mid - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = idx + 1;
      }
    });
    if (best !== currentSlide) setCurrentSlide(best);
  }, [currentSlide, totalSlides]);

  if (isCompact) {
    return (
      <div
        ref={stageRef}
        onContextMenu={(e) => e.preventDefault()}
        className="space-y-3 select-none"
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <span
            className="px-2.5 py-0.5 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A]"
            style={{ backgroundColor: accentSecondary }}
          >
            Slide {String(currentSlide).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
          </span>
          <span className="font-mono-tech text-[10px] text-white/55">
            Swipe slides ↔ · View only
          </span>
        </div>

        <div
          ref={mobileRailRef}
          onScroll={handleMobileRailScroll}
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar touch-pan-x pb-1 -mx-1 px-1"
        >
          {Array.from({ length: totalSlides }, (_, idx) => {
            const sNum = idx + 1;
            const tex = slideTextures[sNum];
            return (
              <div
                key={sNum}
                style={{ aspectRatio: `${slideAspect}` }}
                className="w-[92%] sm:w-[84%] shrink-0 snap-center rounded-2xl overflow-hidden bg-black border border-white/14 shadow-[0_12px_32px_rgba(0,0,0,0.55)] relative"
              >
                {tex ? (
                  <img
                    src={tex}
                    alt={`${asset.title} - Slide ${sNum}`}
                    draggable={false}
                    className="w-full h-full object-contain bg-black"
                  />
                ) : loadFailed ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-white/75">
                    <FileText className="w-6 h-6 mb-1.5 text-[#FDA4AF]" />
                    <p className="font-mono-tech text-[11px]">Slide {sNum} / {totalSlides}</p>
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/60">
                    <Loader2 className="w-5 h-5 animate-spin text-[#F4EF81]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {totalSlides > 1 && (
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => scrollMobileSlideTo(currentSlide <= 1 ? totalSlides : currentSlide - 1)}
              aria-label="Previous slide"
              className="w-8 h-8 rounded-full bg-white/[0.08] active:bg-white/20 border border-white/12 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalSlides }, (_, idx) => {
                const sNum = idx + 1;
                return (
                  <button
                    key={sNum}
                    type="button"
                    onClick={() => scrollMobileSlideTo(sNum)}
                    aria-label={`Slide ${sNum}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      currentSlide === sNum ? 'w-5 bg-white' : 'w-1.5 bg-white/25'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollMobileSlideTo(currentSlide >= totalSlides ? 1 : currentSlide + 1)}
              aria-label="Next slide"
              className="w-8 h-8 rounded-full bg-white/[0.08] active:bg-white/20 border border-white/12 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  const activeTex = slideTextures[currentSlide];

  return (
    <div
      ref={stageRef}
      onContextMenu={(e) => e.preventDefault()}
      onMouseEnter={() => {
        isHoveringRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveringRef.current = false;
        lastAutoStepRef.current = Date.now() - 1200;
      }}
      className="relative max-w-[1380px] mx-auto rounded-[24px] border border-white/12 bg-[#07070B] px-4 sm:px-7 pt-5 pb-5 sm:pt-7 sm:pb-6 shadow-[0_22px_58px_rgba(0,0,0,0.68)] select-none overflow-hidden"
      style={{
        backgroundImage: `
          radial-gradient(ellipse 72% 42% at 50% 6%, ${accent}2E 0%, transparent 66%),
          radial-gradient(ellipse 84% 28% at 50% 96%, ${accent}22 0%, transparent 72%)
        `,
      }}
    >
      {/* Compact Well-Proportioned Stage LED Screen Assembly */}
      <div
        className="relative mx-auto"
        style={{
          width: `min(100%, 1260px, calc(72dvh * ${slideAspect}))`,
        }}
      >
        {/* Overhead Stage Truss Rigging Mounts */}
        <div
          aria-hidden="true"
          className="flex items-center justify-between px-10 sm:px-20"
        >
          <span className="w-7 sm:w-10 h-2 rounded-t-md bg-gradient-to-b from-[#2A2C36] to-[#14151B] border-x border-t border-white/15" />
          <span className="w-7 sm:w-10 h-2 rounded-t-md bg-gradient-to-b from-[#2A2C36] to-[#14151B] border-x border-t border-white/15" />
        </div>

        {/* Anodized LED Cabinet Bezel */}
        <div
          className="rounded-[15px] p-[5px] sm:p-[8px] bg-gradient-to-b from-[#272933] via-[#13141A] to-[#0B0C10] border border-white/15"
          style={{
            boxShadow: `0 20px 60px rgba(0,0,0,0.85), 0 0 40px ${accent}22`,
          }}
        >
          {/* Illuminated Auto-Ratio LED Screen Viewport */}
          <div
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const endX =
                e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
              const dx = endX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(dx) > 40) {
                goSlide(dx < 0 ? 1 : -1, false);
              }
            }}
            style={{ aspectRatio: `${slideAspect}` }}
            className="group/led relative w-full rounded-[9px] overflow-hidden bg-black ring-1 ring-white/10"
          >
            {activeTex ? (
              <img
                key={`${asset.src}-${currentSlide}`}
                src={activeTex}
                alt={`${asset.title} - Slide ${currentSlide}`}
                draggable={false}
                className={`w-full h-full object-contain bg-black ${
                  slideDir === 'next' ? 'anim-led-next' : 'anim-led-prev'
                }`}
              />
            ) : loadFailed ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/75">
                <FileText className="w-7 h-7 mb-2 text-[#FDA4AF]" />
                <p className="font-syne text-sm font-bold">{asset.title}</p>
                <p className="font-mono-tech text-xs text-white/50 mt-1">
                  Slide {currentSlide} / {totalSlides}
                </p>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/65">
                <Loader2 className="w-5 h-5 animate-spin text-[#F4EF81]" />
                <span className="font-mono-tech text-[11px]">
                  Loading stage screen...
                </span>
              </div>
            )}

            {/* Subtle LED Diode Pixel-Grid Texture Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255,255,255,0.22) 0.6px, transparent 0.6px)',
                backgroundSize: '4px 4px',
              }}
            />

            {/* Top Stage Status Pills */}
            <div className="pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
              <span
                className="px-2.5 py-0.5 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A]"
                style={{ backgroundColor: accentSecondary }}
              >
                Slide {String(currentSlide).padStart(2, '0')} /{' '}
                {String(totalSlides).padStart(2, '0')}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/75 border border-white/15 font-mono-tech text-[10px] text-white/80">
                <Lock className="w-2.5 h-2.5" />
                <span>View only</span>
              </span>
            </div>

            {/* Manual Prev / Next Stage Controls */}
            {totalSlides > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => goSlide(-1, false)}
                  aria-label="Previous slide"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/70 hover:bg-white hover:text-[#08080A] border border-white/20 text-white flex items-center justify-center opacity-85 sm:opacity-0 group-hover/led:opacity-100 transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goSlide(1, false)}
                  aria-label="Next slide"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/70 hover:bg-white hover:text-[#08080A] border border-white/20 text-white flex items-center justify-center opacity-85 sm:opacity-0 group-hover/led:opacity-100 transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Stage Floor Reflection Glow */}
        <div
          aria-hidden="true"
          className="mx-auto w-[84%] h-2 rounded-b-full opacity-45"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${accent} 50%, transparent 100%)`,
          }}
        />
      </div>

      {/* Stage Deck Slide Selector Strip */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 max-w-[1260px] mx-auto px-1">
        <p className="font-syne text-xs sm:text-sm font-bold text-white/85 truncate">
          {asset.title}
        </p>

        {totalSlides > 1 && (
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalSlides }, (_, idx) => {
              const sNum = idx + 1;
              const isActive = currentSlide === sNum;
              return (
                <button
                  key={sNum}
                  type="button"
                  onClick={() => jumpToSlide(sNum)}
                  aria-label={`Slide ${sNum}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    isActive
                      ? 'w-6 bg-white'
                      : 'w-1.5 bg-white/25 hover:bg-white/55'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// Dispatcher choosing between 3D Flipbook Handbook vs Stage LED Deck
const DesignPdfDeckCard = ({ asset, project, isPaused = false }) => {
  if (asset.renderMode === 'handbook') {
    return (
      <div className={asset.span || 'sm:col-span-2'}>
        <InteractiveHandbookShowcase
          asset={asset}
          project={project}
          isPaused={isPaused}
        />
      </div>
    );
  }
  return (
    <div className={asset.span || 'sm:col-span-2'}>
      <LedStageDeckShowcase
        asset={asset}
        project={project}
        isPaused={isPaused}
      />
    </div>
  );
};

const PdfDocumentModal = ({ docState, project, onClose }) => {
  const asset = docState?.asset || null;
  const isOpen = Boolean(asset);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [renderStatus, setRenderStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const pdfDocRef = useRef(null);
  const touchStartXRef = useRef(null);

  const bookmarks = useMemo(() => asset?.bookmarks || [], [asset]);

  const activeBookmark = useMemo(() => {
    if (!bookmarks.length) return null;
    let found = bookmarks[0];
    for (let i = 0; i < bookmarks.length; i += 1) {
      if (bookmarks[i].page <= currentPage) {
        found = bookmarks[i];
      }
    }
    return found;
  }, [bookmarks, currentPage]);

  // Load PDF document when modal opens
  useEffect(() => {
    if (!isOpen || !asset?.src) return;
    let cancelled = false;
    setCurrentPage(docState?.initialPage || 1);
    setTotalPages(asset.pageCount || 1);
    setZoom(1);
    setRenderStatus('loading');
    setErrorMessage('');
    pdfDocRef.current = null;

    getCachedPdfDocument(asset.src)
      .then((pdfDoc) => {
        if (cancelled) return;
        pdfDocRef.current = pdfDoc;
        setTotalPages(pdfDoc.numPages || asset.pageCount || 1);
        setCurrentPage((prev) =>
          Math.min(Math.max(1, prev), pdfDoc.numPages || 1)
        );
        setRenderStatus('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setRenderStatus('error');
        setErrorMessage(
          'Unable to render this PDF in the current preview environment. Deploy with public/viettel/ files to inspect every page.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, asset?.src, docState?.initialPage]);

  // Render active page onto protected view-only <canvas>
  useEffect(() => {
    if (!isOpen || renderStatus !== 'ready' || !pdfDocRef.current) return;
    let cancelled = false;
    let renderTask = null;

    const renderPage = async () => {
      try {
        const page = await pdfDocRef.current.getPage(currentPage);
        if (cancelled || !canvasRef.current || !stageRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        const baseVp = page.getViewport({ scale: 1 });
        const containerW = Math.max(300, stageRef.current.clientWidth - 36);
        const containerH = Math.max(260, stageRef.current.clientHeight - 36);
        const fitScale = Math.min(
          containerW / baseVp.width,
          containerH / baseVp.height,
          2.2
        );
        const displayScale = Math.max(0.35, fitScale * zoom);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const cssW = Math.floor(baseVp.width * displayScale);
        const cssH = Math.floor(baseVp.height * displayScale);
        const renderVp = page.getViewport({ scale: displayScale * dpr });

        canvas.width = Math.floor(renderVp.width);
        canvas.height = Math.floor(renderVp.height);
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;

        renderTask = page.render({
          canvasContext: ctx,
          viewport: renderVp,
        });
        await renderTask.promise;
      } catch (err) {
        if (!cancelled && err?.name !== 'RenderingCancelledException') {
          setErrorMessage('Could not render this page.');
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTask && typeof renderTask.cancel === 'function') {
        try {
          renderTask.cancel();
        } catch {
          // Ignore cancellation error
        }
      }
    };
  }, [isOpen, renderStatus, currentPage, zoom]);

  const goPage = useCallback(
    (delta) => {
      setCurrentPage((prev) =>
        Math.min(Math.max(1, prev + delta), Math.max(1, totalPages))
      );
    },
    [totalPages]
  );

  // Keyboard navigation + block save/print shortcuts while viewing protected decks
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 's' || e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        return;
      }
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goPage(1);
      if (e.key === 'ArrowLeft') goPage(-1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, goPage]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex flex-col bg-[#07070B]/98 text-white animate-modal-in select-none"
      role="dialog"
      aria-modal="true"
      aria-label={asset.title}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top Toolbar (View-Only: No Download / No Print / No Raw File Link) */}
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#0D0D12] shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A] shrink-0"
            style={{ backgroundColor: project?.accentSecondary || '#F4EF81' }}
          >
            <Lock className="w-3 h-3" />
            <span>View only</span>
          </span>
          <div className="min-w-0">
            <p className="font-syne text-sm sm:text-base font-bold text-white truncate">
              {asset.title}
            </p>
            <p className="font-mono-tech text-[10px] text-white/50 truncate">
              {project?.title} · Page {currentPage} of {totalPages}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
            aria-label="Zoom out"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="font-mono-tech text-[11px] text-white/75 w-11 text-center hidden sm:inline">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2)))}
            aria-label="Zoom in"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close document reader"
            className="ml-1 w-9 h-9 rounded-full bg-white/12 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Reader Body: Optional Bookmarks Sidebar + Canvas Stage */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {bookmarks.length > 0 && (
          <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-white/10 bg-[#0B0B10] overflow-y-auto p-4 space-y-2">
            <p className="font-mono-tech text-[10px] tracking-wide text-white/45 px-2 pb-1">
              Sections
            </p>
            {bookmarks.map((bm) => {
              const isActive = activeBookmark?.page === bm.page;
              return (
                <button
                  key={`${bm.page}-${bm.label}`}
                  type="button"
                  onClick={() => setCurrentPage(bm.page)}
                  className={`w-full text-left rounded-xl p-2.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white/12 border border-white/20 text-white'
                      : 'hover:bg-white/[0.06] border border-transparent text-white/65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px]">
                    <span
                      style={
                        isActive
                          ? { color: project?.accentSecondary || '#F4EF81' }
                          : undefined
                      }
                    >
                      P.{String(bm.page).padStart(2, '0')}
                    </span>
                  </div>
                  <p className="text-xs font-semibold mt-0.5">{bm.label}</p>
                  {bm.note && (
                    <p className="text-[11px] text-white/50 mt-0.5 line-clamp-2 leading-snug">
                      {bm.note}
                    </p>
                  )}
                </button>
              );
            })}
          </aside>
        )}

        {/* Canvas Viewport with Touch Swipe Support */}
        <div
          ref={stageRef}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
            const dx = endX - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(dx) > 48) {
              goPage(dx < 0 ? 1 : -1);
            }
          }}
          className="relative flex-1 overflow-auto flex items-center justify-center p-4 sm:p-6 bg-[#060609]"
        >
          {renderStatus === 'loading' && (
            <div className="flex flex-col items-center gap-3 text-white/70">
              <Loader2 className="w-7 h-7 animate-spin text-[#F4EF81]" />
              <p className="font-mono-tech text-xs">Loading pages...</p>
            </div>
          )}

          {renderStatus === 'error' && (
            <div className="max-w-md rounded-2xl bg-[#111118] border border-white/15 p-6 text-center space-y-3">
              <FileText className="w-8 h-8 mx-auto text-[#F4EF81]" />
              <p className="font-syne text-base font-bold text-white">
                {asset.title}
              </p>
              <p className="text-xs text-white/65 leading-relaxed">
                {errorMessage}
              </p>
            </div>
          )}

          <canvas
            ref={canvasRef}
            className={`rounded-lg shadow-[0_24px_70px_rgba(0,0,0,0.85)] bg-white ${
              renderStatus === 'ready' ? 'block' : 'hidden'
            }`}
          />
        </div>
      </div>

      {/* Bottom Page Navigation Bar */}
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-t border-white/10 bg-[#0D0D12] shrink-0">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => goPage(-1)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-xs font-mono-tech text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Prev</span>
        </button>

        <div className="text-center min-w-0">
          <p className="font-mono-tech text-xs font-semibold text-white">
            {currentPage} / {totalPages}
          </p>
          {activeBookmark?.note && (
            <p className="text-[11px] text-white/55 truncate max-w-md hidden sm:block">
              {activeBookmark.label}: {activeBookmark.note}
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => goPage(1)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full disabled:opacity-35 text-xs font-mono-tech font-bold text-[#08080A] transition-all hover:brightness-110 cursor-pointer"
          style={{ backgroundColor: project?.accentSecondary || '#F4EF81' }}
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// 5D-3. VIDEO PRODUCTION CARD & CINEMA MODAL (ZERO-LAG YOUTUBE EMBED)
// ============================================================================

const DesignVideoCard = ({ video, indexLabel, compact = false, onPlay, onCopyLink }) => {
  const ytId = useMemo(() => extractYouTubeId(video?.url), [video?.url]);
  const thumbCandidates = useMemo(
    () =>
      ytId
        ? [
            `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`,
            `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
            `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`,
          ]
        : [],
    [ytId]
  );

  const [thumbIdx, setThumbIdx] = useState(0);
  const activeThumb = thumbCandidates[thumbIdx];
  const isVertical = video?.orientation === 'vertical';
  const safeYoutubeUrl = isSafeHttpUrl(video?.url) ? video.url : '';

  useEffect(() => {
    setThumbIdx(0);
  }, [ytId]);

  if (!video) return null;

  const trackVideoPlay = () => {
    portfolioTracker.trackEvent('video_play', {
      targetId: video.id,
      targetLabel: video.title,
    });
  };

  const hapticVideoProps = createHapticTouchProps(
    () => ({
      theme: 'dark',
      eyebrow: video.program || video.orgBadge || 'Video Production',
      title: video.title,
      subtitle: video.role,
      badge: video.ownershipBadge || 'YouTube Video',
      metaRight: video.year || 'YouTube',
      image: activeThumb || null,
      description: video.caption,
      tags: video.deliverables || [],
      accent: video.accent,
      accentSecondary: video.accentSecondary,
      actions: [
        safeYoutubeUrl
          ? {
              label: 'Watch on YouTube',
              href: safeYoutubeUrl,
              onAction: trackVideoPlay,
            }
          : null,
        safeYoutubeUrl && onCopyLink
          ? {
              label: 'Copy YouTube Link',
              icon: 'copy',
              onAction: () => onCopyLink(safeYoutubeUrl, 'YouTube link', `yt-${video.id}`),
            }
          : null,
      ].filter(Boolean),
    }),
    {
      onClick: () => {
        trackVideoPlay();
        if (!safeYoutubeUrl && onPlay) {
          onPlay();
        }
      },
    }
  );

  const CardTag = safeYoutubeUrl ? 'a' : 'article';
  const linkAttrs = safeYoutubeUrl
    ? {
        href: safeYoutubeUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
      }
    : {
        role: 'button',
        tabIndex: 0,
        onKeyDown: (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            trackVideoPlay();
            if (onPlay) onPlay();
          }
        },
      };

  return (
    <CardTag
      {...linkAttrs}
      {...hapticVideoProps}
      aria-label={`Watch ${video.title} on YouTube`}
      className="perf-card haptic-target group relative rounded-[24px] bg-[#161924] border border-[#FAF8F5]/[0.09] hover:border-[#FF7A45]/50 overflow-hidden flex flex-col justify-between transition-[transform,border-color] duration-200 hover:-translate-y-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFD147]"
    >
      <div
        className={`${
          compact ? '' : 'design-shine-surface'
        } relative w-full overflow-hidden bg-black ${
          isVertical ? 'aspect-[9/16]' : 'aspect-[16/9]'
        }`}
      >
        {activeThumb ? (
          <img
            src={activeThumb}
            alt={video.title}
            loading="lazy"
            decoding="async"
            onError={() => setThumbIdx((prev) => prev + 1)}
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${
                video.accent || '#EE0033'
              }38 0%, #09090D 75%)`,
            }}
          >
            <Film className="w-10 h-10 text-white/40" />
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/35"
        />

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5">
          {indexLabel && (
            <span
              className="px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold text-[#08080A]"
              style={{ backgroundColor: video.accentSecondary || '#F4EF81' }}
            >
              {indexLabel}
            </span>
          )}
          {video.ownershipBadge && (
            <span className="px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/15 font-mono-tech text-[10px] font-semibold text-white">
              {video.ownershipBadge}
            </span>
          )}
        </div>

        {/* Center Play Trigger */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="w-14 h-14 rounded-full flex items-center justify-center text-[#08080A] shadow-[0_12px_32px_rgba(0,0,0,0.6)] transition-transform duration-300 group-hover:scale-110"
            style={{ backgroundColor: video.accentSecondary || '#F4EF81' }}
          >
            <Play className="w-5 h-5 fill-current translate-x-0.5" />
          </span>
        </div>

        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#09090E]/85 border border-white/15 font-mono-tech text-[10px] font-semibold text-white/90">
            <span>YouTube</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </span>
          {video.year && (
            <span className="px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/15 font-mono-tech text-[10px] text-white/85">
              {video.year}
            </span>
          )}
        </div>
      </div>

      {/* Video Metadata */}
      <div className="p-5 flex flex-col justify-between gap-3 flex-1">
        <div>
          <p className="font-mono-tech text-[11px] text-[#949BB2] truncate">
            {video.program || video.orgBadge} · {video.role}
          </p>
          <h3 className="mt-1 font-syne text-lg sm:text-xl font-bold tracking-tight text-[#FAF8F5] group-hover:text-[#FFD147] transition-colors text-balance">
            {video.title}
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-[#CBD0E0] leading-relaxed line-clamp-2 text-pretty">
            {video.caption}
          </p>
        </div>

        {video.deliverables && video.deliverables.length > 0 && (
          <div className="pt-3 border-t border-[#FAF8F5]/[0.08] flex flex-wrap gap-1.5">
            {video.deliverables.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full bg-[#FAF8F5]/[0.07] text-[10.5px] font-mono-tech text-[#DDE2F0]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </CardTag>
  );
};

const VideoCinemaModal = ({
  videos,
  currentIndex,
  contextLabel = 'Video Production',
  onClose,
  onNavigate,
}) => {
  const swipeStartRef = useRef(null);
  const isOpen =
    currentIndex !== null && Boolean(videos && videos[currentIndex]);
  const video = isOpen ? videos[currentIndex] : null;
  const ytId = useMemo(() => extractYouTubeId(video?.url), [video?.url]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && videos.length > 1) onNavigate(1);
      if (e.key === 'ArrowLeft' && videos.length > 1) onNavigate(-1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, videos?.length, onClose, onNavigate]);

  if (!isOpen || !video) return null;

  const isVertical = video.orientation === 'vertical';
  const embedUrl = ytId
    ? `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`
    : '';

  return (
    <div
      className="fixed inset-0 z-[85] flex flex-col bg-black/96 text-white animate-modal-in"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-2.5 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <p className="font-mono-tech text-[11px] text-white/55 truncate">
            {contextLabel} · {video.ownershipBadge || video.role}
          </p>
          <p className="font-syne text-sm sm:text-base font-bold text-white truncate">
            {video.title}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isSafeHttpUrl(video.url) && (
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 font-mono-tech text-[11px] text-white transition-colors"
            >
              <span>YouTube</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cinema Video Stage */}
      <div
        onTouchStart={(e) => {
          const t = e.touches?.[0];
          if (t) swipeStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!swipeStartRef.current) return;
          const t = e.changedTouches?.[0];
          if (!t) {
            swipeStartRef.current = null;
            return;
          }
          const dx = t.clientX - swipeStartRef.current.x;
          const dy = t.clientY - swipeStartRef.current.y;
          swipeStartRef.current = null;
          if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.2 && videos.length > 1) {
            onNavigate(dx < 0 ? 1 : -1);
          }
        }}
        className="relative flex-1 flex items-center justify-center p-2 sm:p-4 min-h-0"
      >
        {videos.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous video"
            className="absolute left-3 sm:left-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          className={`w-full rounded-2xl overflow-hidden border border-white/15 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.85)] ${
            isVertical
              ? 'max-w-[440px] aspect-[9/16] max-h-[84dvh]'
              : 'max-w-[min(95vw,1480px)] aspect-[16/9] max-h-[84dvh]'
          }`}
        >
          {embedUrl ? (
            <iframe
              key={ytId}
              src={embedUrl}
              title={video.title}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
              <Film className="w-8 h-8 text-white/50" />
              <p className="text-sm text-white/75">
                Video link could not be embedded.
              </p>
            </div>
          )}
        </div>

        {videos.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next video"
            className="absolute right-3 sm:right-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom Caption */}
      <div className="px-4 sm:px-6 py-2.5 border-t border-white/10 bg-black/80 text-center shrink-0">
        <p className="text-xs sm:text-sm text-white/75 max-w-2xl mx-auto text-pretty">
          {video.caption}
        </p>
      </div>
    </div>
  );
};

// ============================================================================
// 5D-4. INTERACTIVE NARRATIVE KV STAGE (NO FREEZE ON HOVER + INLINE TOOLTIPS)
// ============================================================================

const SelectedBeacon = ({ color = '#F4EF81', className = '' }) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute z-30 flex h-3.5 w-3.5 items-center justify-center ${className}`}
  >
    <span
      className="anim-beacon-ring absolute inline-flex h-full w-full rounded-full opacity-75"
      style={{ backgroundColor: color }}
    />
    <span
      className="relative inline-flex h-2 w-2 rounded-full ring-2 ring-[#08080A]"
      style={{ backgroundColor: color }}
    />
  </span>
);

const SmartLayerImg = ({ src, alt, priority = false, className = '' }) => {
  const candidates = useMemo(() => getImageCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const activeSrc = candidates[candidateIdx];
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(() =>
    Boolean(activeSrc && loadedImageUrls.has(activeSrc))
  );

  useEffect(() => {
    setCandidateIdx(0);
  }, [src]);

  useEffect(() => {
    if (
      activeSrc &&
      (loadedImageUrls.has(activeSrc) || imgRef.current?.complete)
    ) {
      loadedImageUrls.add(activeSrc);
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [activeSrc]);

  useEffect(() => {
    if (priority && imgRef.current) {
      imgRef.current.setAttribute('fetchpriority', 'high');
    }
  }, [priority, activeSrc]);

  if (!activeSrc) return null;

  return (
    <img
      ref={imgRef}
      src={activeSrc}
      alt={alt}
      loading="eager"
      decoding="async"
      onLoad={() => {
        loadedImageUrls.add(activeSrc);
        setLoaded(true);
      }}
      onError={() => setCandidateIdx((prev) => prev + 1)}
      className={`${
        loaded ? 'opacity-100' : 'opacity-0 transition-opacity duration-200'
      } ${className}`}
    />
  );
};

const AdjacentLayerTooltip = ({
  asset,
  accentSecondary = '#F4EF81',
}) => (
  <CursorFollowTooltip
    visible={Boolean(asset)}
    badge={asset?.creditBadge}
    actionLabel="Click to view"
    title={asset?.title}
    caption={asset?.caption}
    accentSecondary={accentSecondary}
  />
);

const NarrativeKVStage = ({ chapter, project, onInspectAsset, isPaused = false }) => {
  const isCompact = useCompactTouchViewport();
  const [hoveredSlot, setHoveredSlot] = useState(null);
  const [isInView, setIsInView] = useState(true);
  const stageRef = useRef(null);
  const hoveredSlotRef = useRef(null);

  const setActiveLayer = useCallback((nextSlot) => {
    if (hoveredSlotRef.current === nextSlot) return;
    hoveredSlotRef.current = nextSlot;
    setHoveredSlot(nextSlot);
  }, []);

  // Auto-pause offscreen animations to guarantee smooth scrolling
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Dismiss desktop tooltip while scrolling
  useEffect(() => {
    const el = stageRef.current;
    const scroller = el?.closest('.modal-scroll-area');
    if (!scroller) return;
    const onModalScroll = () => {
      if (hoveredSlotRef.current !== null) {
        hoveredSlotRef.current = null;
        setHoveredSlot(null);
      }
    };
    scroller.addEventListener('scroll', onModalScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onModalScroll);
    };
  }, []);

  const bySlot = useMemo(() => {
    const map = {};
    (chapter.assets || []).forEach((item) => {
      if (item.slot) map[item.slot] = item;
    });
    return map;
  }, [chapter.assets]);

  const accentSecondary = project?.accentSecondary || '#FFD147';

  const getLayerProps = (slot) => {
    const target = bySlot[slot];
    const haptic = createHapticTouchProps(
      () =>
        target
          ? {
              theme: 'dark',
              eyebrow: project?.title || 'Key Visual Layer',
              title: target.title,
              badge: target.creditBadge || 'Layer',
              image: target.src,
              imageFit: 'contain',
              description: target.caption,
              accent: project?.accent,
              accentSecondary,
              actions: [
                {
                  label: 'Zoom Fullscreen',
                  icon: 'zoom',
                  onAction: () => onInspectAsset(target.src),
                },
              ],
            }
          : null,
      {
        onClick: () => {
          setActiveLayer(null);
          if (target) onInspectAsset(target.src);
        },
      }
    );

    return {
      ...haptic,
      onPointerEnter: (e) => {
        if (e?.pointerType === 'touch' || isCompact) return;
        updatePointerFromEvent(e);
        setActiveLayer(slot);
      },
      onPointerMove: (e) => {
        if (e?.pointerType === 'touch' || isCompact) return;
        updatePointerFromEvent(e);
        if (hoveredSlotRef.current !== slot) {
          setActiveLayer(slot);
        }
      },
      onPointerLeave: () => {
        if (isCompact) return;
        if (hoveredSlotRef.current === slot) {
          setActiveLayer(null);
        }
      },
      onFocus: (e) => {
        if (isCompact) return;
        updatePointerFromElement(e.currentTarget);
        setActiveLayer(slot);
      },
      onBlur: () => {
        if (isCompact) return;
        if (hoveredSlotRef.current === slot) {
          setActiveLayer(null);
        }
      },
    };
  };

  // GPU-only pure opacity dimming (desktop hover only; mobile stays clean)
  const dimClass = (slot) => {
    if (isCompact || !hoveredSlot) return 'opacity-100';
    if (hoveredSlot === slot) return 'opacity-100 z-30';
    return 'opacity-40';
  };

  const renderMobileSmartInfo = () => null;

  // Locks the stage strictly to 16:9 across every viewport height so height-based layers never clip
  const locked16x9Style = {
    width: 'min(100%, 1440px, calc(76dvh * 16 / 9))',
  };

  // --------------------------------------------------------------------------
  // SCENE 1: BULLSEYE IN S19HT — MECHA LAUNCHING MISSILE DART INTO DARTBOARD
  // --------------------------------------------------------------------------
  if (chapter.sceneType === 'bullseye-throw') {
    return (
      <div
        ref={stageRef}
        style={locked16x9Style}
        className={`relative mx-auto aspect-[16/9] rounded-[24px] overflow-hidden border border-white/15 bg-[#090B11] shadow-[0_24px_64px_rgba(0,0,0,0.72)] select-none ${
          isInView && !isPaused ? '' : 'stage-paused'
        }`}
      >
        <div className="relative w-full h-full">
          {/* Authentic Brushed-Steel KV Backdrop */}
          {chapter.bgSrc && (
            <SmartLayerImg
              src={chapter.bgSrc}
              alt="Bullseye brushed-steel backdrop"
              priority
              className="pointer-events-none absolute inset-0 w-full h-full object-cover"
            />
          )}

          {/* Subtle Metallic Gleam Sweep */}
          <div
            aria-hidden="true"
            className="anim-steel-gleam pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/12 to-transparent"
          />

          {/* Bottom-Left Shattered Dartboard (Trimmed & Anchored Past Corner to Hide Crop Edge) */}
          {bySlot.dartboard && (
            <button
              type="button"
              {...getLayerProps('dartboard')}
              aria-label={bySlot.dartboard.title}
              className={`absolute left-[-3.5%] bottom-[-5%] h-[54%] z-10 bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'dartboard'
              )}`}
            >
              <div className="anim-board-recoil origin-bottom-left relative h-full">
                {hoveredSlot === 'dartboard' && (
                  <SelectedBeacon
                    color={accentSecondary}
                    className="top-[24%] left-[48%]"
                  />
                )}
                <TrimmedLayerImg
                  src={bySlot.dartboard.src}
                  alt={bySlot.dartboard.title}
                  className="h-full w-auto block object-contain"
                />
                {/* Perspective Shockwave Ring & Smoke Locked Directly on Red Bullseye */}
                <span
                  aria-hidden="true"
                  className="anim-impact-ring pointer-events-none absolute left-[41.5%] top-[64%] z-20 w-24 h-24 rounded-full border-2 border-[#F4EF81]"
                />
                <span
                  aria-hidden="true"
                  className="anim-impact-smoke pointer-events-none absolute left-[41.5%] top-[64%] z-20 w-28 h-28 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,255,255,0.48) 0%, rgba(231,16,36,0.24) 45%, transparent 72%)',
                  }}
                />
              </div>
            </button>
          )}

          {/* Upper-Left Event Wordmark (Height-Locked Clean Proportion) */}
          {bySlot.title && (
            <button
              type="button"
              {...getLayerProps('title')}
              aria-label={bySlot.title.title}
              className={`absolute left-[8%] top-[7%] h-[33%] z-20 bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'title'
              )}`}
            >
              <div className="animate-typo-float relative h-full">
                {hoveredSlot === 'title' && (
                  <SelectedBeacon
                    color={accentSecondary}
                    className="top-1 right-2"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.title.src}
                  alt={bySlot.title.title}
                  priority
                  className="h-full w-auto block object-contain"
                />
              </div>
            </button>
          )}

          {/* Right Mecha Mascot Character (Height-Locked h-[86%] so Head Never Clips) */}
          {bySlot.mecha && (
            <button
              type="button"
              {...getLayerProps('mecha')}
              aria-label={bySlot.mecha.title}
              className={`absolute right-[6%] bottom-[3%] h-[86%] z-20 bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'mecha'
              )}`}
            >
              <div className="anim-mecha-throw relative h-full">
                {hoveredSlot === 'mecha' && (
                  <SelectedBeacon
                    color={accentSecondary}
                    className="top-[14%] left-[22%]"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.mecha.src}
                  alt={bySlot.mecha.title}
                  priority
                  className="h-full w-auto block object-contain"
                />
              </div>
            </button>
          )}

          {/* Foreground Missile Dart Launching Directly Into Center Bullseye */}
          {bySlot.dart && (
            <button
              type="button"
              {...getLayerProps('dart')}
              aria-label={bySlot.dart.title}
              className={`absolute left-[12.5%] bottom-[9.5%] h-[36%] z-[25] bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'dart'
              )}`}
            >
              <div className="anim-dart-launch relative h-full">
                {hoveredSlot === 'dart' && (
                  <SelectedBeacon
                    color={accentSecondary}
                    className="top-[32%] left-[44%]"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.dart.src}
                  alt={bySlot.dart.title}
                  priority
                  className="h-full w-auto block object-contain"
                />
              </div>
            </button>
          )}

          {/* Cursor-Following Hover Tooltip (Desktop) + Scroll-Stop Smart Info Box (Mobile/Tablet) */}
          {!isPaused && !isCompact && hoveredSlot && bySlot[hoveredSlot] && (
            <AdjacentLayerTooltip
              asset={bySlot[hoveredSlot]}
              accentSecondary={accentSecondary}
            />
          )}
          {renderMobileSmartInfo()}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // SCENE 2: FTU OPEN DAY 2025 — MAJESTIC VOYAGE TO THE OPEN SEA
  // --------------------------------------------------------------------------
  if (chapter.sceneType === 'nhts-voyage') {
    return (
      <div
        ref={stageRef}
        style={locked16x9Style}
        className={`relative mx-auto aspect-[16/9] rounded-[24px] overflow-hidden border border-white/15 bg-[#9AD7FF] shadow-[0_24px_64px_rgba(0,0,0,0.65)] select-none ${
          isInView && !isPaused ? '' : 'stage-paused'
        }`}
      >
        <div className="relative w-full h-full">
          {/* Official Sunlit Bridge, City & Ocean Backdrop */}
          {chapter.bgSrc && (
            <SmartLayerImg
              src={chapter.bgSrc}
              alt="FTU Open Day 2025 ocean horizon backdrop"
              priority
              className="anim-nhts-sky pointer-events-none absolute inset-0 w-full h-full object-cover"
            />
          )}

          {/* Prismatic Sunlight God-Rays */}
          <div
            aria-hidden="true"
            className="anim-nhts-prism pointer-events-none absolute -top-12 left-[22%] w-[46%] h-[125%]"
            style={{
              background:
                'linear-gradient(125deg, transparent 15%, rgba(255,255,255,0.42) 45%, rgba(253,224,71,0.18) 58%, transparent 82%)',
            }}
          />

          {/* High-Altitude Sea Wind Ribbons */}
          <span
            aria-hidden="true"
            className="anim-nhts-wind pointer-events-none absolute top-[24%] left-0 w-44 h-[2px] rounded-full bg-gradient-to-r from-transparent via-white/80 to-transparent"
          />
          <span
            aria-hidden="true"
            className="anim-nhts-wind pointer-events-none absolute top-[38%] left-0 w-32 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white/65 to-transparent"
            style={{ animationDelay: '2.4s' }}
          />

          {/* Illuminated Water Wake Beneath the Hull */}
          <div
            aria-hidden="true"
            className="anim-water-wake pointer-events-none absolute left-[10%] bottom-[6%] w-[44%] h-[12%] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255,255,255,0.75) 0%, rgba(56,189,248,0.35) 55%, transparent 78%)',
            }}
          />

          {/* Hero Crimson Container Ship Surging Forward */}
          {bySlot.ship && (
            <button
              type="button"
              {...getLayerProps('ship')}
              aria-label={bySlot.ship.title}
              className={`absolute left-[6%] bottom-[4%] w-[50%] z-20 bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'ship'
              )}`}
            >
              <div className="anim-ship-sail relative w-full">
                {hoveredSlot === 'ship' && (
                  <SelectedBeacon
                    color="#F97316"
                    className="top-[20%] right-[22%]"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.ship.src}
                  alt={bySlot.ship.title}
                  priority
                  className="w-full h-auto block object-contain"
                />
                {/* Dynamic Bow Splash Sparkle */}
                <span
                  aria-hidden="true"
                  className="anim-bow-spray pointer-events-none absolute left-[12%] bottom-[8%] w-[28%] h-[18%] rounded-full"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(255,255,255,0.85) 0%, rgba(186,230,253,0.4) 55%, transparent 78%)',
                  }}
                />
              </div>
            </button>
          )}

          {/* 3D Crystal Ring Typography Over Right Horizon */}
          {bySlot.title && (
            <button
              type="button"
              {...getLayerProps('title')}
              aria-label={bySlot.title.title}
              className={`absolute right-[5%] top-[16%] w-[44%] z-20 bg-transparent border-0 p-0 cursor-pointer focus:outline-none transition-opacity duration-150 ${dimClass(
                'title'
              )}`}
            >
              <div className="animate-typo-float relative w-full">
                {hoveredSlot === 'title' && (
                  <SelectedBeacon
                    color="#F97316"
                    className="top-1 left-2"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.title.src}
                  alt={bySlot.title.title}
                  priority
                  className="w-full h-auto block object-contain"
                />
              </div>
            </button>
          )}

          {!isPaused && !isCompact && hoveredSlot && bySlot[hoveredSlot] && (
            <AdjacentLayerTooltip
              asset={bySlot[hoveredSlot]}
              accentSecondary={accentSecondary}
            />
          )}
          {renderMobileSmartInfo()}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // SCENE 3: FTU ADMISSIONS BRAND EXPRESSION — BILLBOARD + 3D POP-ART BURST
  // (Billboard stays clean without hover tooltip; only 3D wordmark shows hover note)
  // --------------------------------------------------------------------------
  if (chapter.sceneType === 'ftu-brand-burst') {
    return (
      <div
        ref={stageRef}
        style={locked16x9Style}
        className={`relative mx-auto aspect-[16/9] rounded-[24px] overflow-hidden border border-white/15 bg-[#120607] shadow-[0_24px_64px_rgba(0,0,0,0.7)] select-none ${
          isInView && !isPaused ? '' : 'stage-paused'
        }`}
      >
        <div className="relative w-full h-full">
          {bySlot.billboard && (
            <button
              type="button"
              onClick={() => onInspectAsset(bySlot.billboard.src)}
              aria-label={bySlot.billboard.title}
              className="absolute inset-0 w-full h-full z-10 bg-transparent border-0 p-0 cursor-pointer focus:outline-none"
            >
              <SmartLayerImg
                src={bySlot.billboard.src}
                alt={bySlot.billboard.title}
                priority
                className="w-full h-full object-cover"
              />
            </button>
          )}

          {bySlot.popwordmark && (
            <button
              type="button"
              {...getLayerProps('popwordmark')}
              aria-label={bySlot.popwordmark.title}
              className="absolute right-[5%] bottom-[8%] w-[36%] z-20 bg-transparent border-0 p-0 cursor-pointer focus:outline-none"
            >
              <div className="anim-pop-burst relative w-full">
                {hoveredSlot === 'popwordmark' && (
                  <SelectedBeacon
                    color={accentSecondary}
                    className="top-1 right-2"
                  />
                )}
                <SmartLayerImg
                  src={bySlot.popwordmark.src}
                  alt={bySlot.popwordmark.title}
                  priority
                  className="w-full h-auto block object-contain"
                />
              </div>
            </button>
          )}

          {!isPaused && !isCompact && hoveredSlot === 'popwordmark' && bySlot.popwordmark && (
            <AdjacentLayerTooltip
              asset={bySlot.popwordmark}
              accentSecondary={accentSecondary}
            />
          )}
          {renderMobileSmartInfo()}
        </div>
      </div>
    );
  }

  return null;
};

// ============================================================================
// 5D-5. REALISTIC IPHONE 16 PRO & MACBOOK PRO FACEBOOK FEED MOCKUPS
// Seamless manual scrolling with automatic idle-resume (no Auto/Manual button)
// ============================================================================

const FbVerifiedBadge = () => (
  <svg
    viewBox="0 0 16 16"
    className="w-3.5 h-3.5 shrink-0 inline-block"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="7.5" fill="#1877F2" />
    <path
      d="M5 8.2 7 10.2 11.2 5.8"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const FbGlobeIcon = () => (
  <svg
    viewBox="0 0 16 16"
    className="w-2.5 h-2.5 inline-block shrink-0 text-[#65676B]"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="6" />
    <ellipse cx="8" cy="8" rx="2.8" ry="6" />
    <line x1="2.2" y1="8" x2="13.8" y2="8" />
  </svg>
);

const FbActionIcons = {
  like: (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 10v12" />
      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
    </svg>
  ),
  comment: (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
    </svg>
  ),
  share: (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12v1a8 8 0 0 1 8-8h2" />
      <polyline points="14 2 18 5 14 8" />
      <path d="M18 13v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4" />
    </svg>
  ),
};

const FacebookFeedDevice = ({
  device,
  posts,
  pageInfo,
  project,
  isInView,
  onInspectAsset,
}) => {
  const scrollerRef = useRef(null);
  const postRefs = useRef([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);
  const lastManualRef = useRef(0);
  const lastAutoStepRef = useRef(Date.now());
  const isHoveringRef = useRef(false);
  const isProgrammaticRef = useRef(false);
  const progTimerRef = useRef(null);

  const isMobile = device === 'mobile';
  const idleResumeMs = 3200;
  const autoStepMs = isMobile ? 2100 : 2400;

  useEffect(() => {
    activeIdxRef.current = activeIdx;
  }, [activeIdx]);

  useEffect(() => {
    return () => {
      if (progTimerRef.current) clearTimeout(progTimerRef.current);
    };
  }, []);

  const markManualInteraction = useCallback(() => {
    lastManualRef.current = Date.now();
  }, []);

  const scrollToPost = useCallback((idx, isAuto = false) => {
    const scroller = scrollerRef.current;
    const node = postRefs.current[idx];
    if (!scroller || !node) return;
    if (!isAuto) {
      lastManualRef.current = Date.now();
    } else {
      isProgrammaticRef.current = true;
      if (progTimerRef.current) clearTimeout(progTimerRef.current);
      progTimerRef.current = setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 750);
    }
    const targetTop = Math.max(0, node.offsetTop - 8);
    scroller.scrollTo({ top: targetTop, behavior: 'smooth' });
    setActiveIdx(idx);
    activeIdxRef.current = idx;
  }, []);

  // Smart seamless auto-scroll: yields instantly to user input, pauses on hidden tab or overlay
  useEffect(() => {
    if (!isInView || posts.length <= 1) return;
    const tick = setInterval(() => {
      if (document.hidden || isHoveringRef.current) return;
      const now = Date.now();
      if (now - lastManualRef.current < idleResumeMs) return;
      if (now - lastAutoStepRef.current < autoStepMs) return;

      lastAutoStepRef.current = now;
      const next = (activeIdxRef.current + 1) % posts.length;
      scrollToPost(next, true);
    }, 250);

    return () => clearInterval(tick);
  }, [isInView, posts.length, autoStepMs, scrollToPost]);

  const handleManualScroll = useCallback(() => {
    if (!isProgrammaticRef.current) {
      lastManualRef.current = Date.now();
    }
    const scroller = scrollerRef.current;
    if (!scroller || posts.length <= 1) return;
    const scrollMid = scroller.scrollTop + scroller.clientHeight * 0.34;
    let closest = 0;
    let minDiff = Infinity;
    postRefs.current.forEach((node, idx) => {
      if (!node) return;
      const diff = Math.abs(node.offsetTop - scrollMid);
      if (diff < minDiff) {
        minDiff = diff;
        closest = idx;
      }
    });
    setActiveIdx(closest);
    activeIdxRef.current = closest;
  }, [posts.length]);

  const renderFeedPosts = () => (
    <div
      className={
        isMobile
          ? 'space-y-2 py-2'
          : 'space-y-3.5 py-3.5 px-3 max-w-[465px] mx-auto'
      }
    >
      {posts.map((post, idx) => (
        <article
          key={post.src}
          ref={(el) => {
            postRefs.current[idx] = el;
          }}
          className={`${
            isMobile
              ? 'bg-white border-y border-black/[0.08]'
              : 'rounded-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,0.12)] border border-black/[0.05]'
          } overflow-hidden text-[#050505]`}
        >
          {/* Authentic Facebook Post Header */}
          <div className="flex items-start justify-between gap-2 px-3 pt-2.5 pb-2">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-extrabold text-white shrink-0 ring-2 ring-[#1877F2]/25"
                style={{ backgroundColor: pageInfo?.accent || '#EE0033' }}
              >
                {pageInfo?.badge || 'FB'}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <p className="text-[12.5px] font-semibold leading-tight text-[#050505] truncate">
                    {pageInfo?.name || project?.client}
                  </p>
                  <FbVerifiedBadge />
                </div>
                <div className="flex items-center gap-1 text-[10.5px] text-[#65676B] leading-tight mt-0.5">
                  <span>{(post.fbTime || 'Public').split(' · ')[0]}</span>
                  <span>·</span>
                  <FbGlobeIcon />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[#65676B] pt-0.5 shrink-0">
              <span className="text-xs font-bold tracking-widest leading-none">
                •••
              </span>
              {isMobile && <X className="w-3.5 h-3.5 opacity-70" />}
            </div>
          </div>

          {/* Post Copy */}
          {post.fbText && (
            <p className="px-3 pb-2.5 text-[12px] leading-[1.38] text-[#050505] text-pretty">
              {post.fbText}
            </p>
          )}

          {/* Edge-to-Edge Clickable Post Graphic */}
          <button
            type="button"
            onClick={() => onInspectAsset(post.src)}
            className="group relative block w-full bg-[#F0F2F5] cursor-pointer focus:outline-none overflow-hidden"
            aria-label={`Inspect ${post.title}`}
          >
            <DesignAssetImage
              src={post.src}
              alt={post.title}
              projectId={project?.id}
              accent={project?.accent}
              accentSecondary={project?.accentSecondary}
              fit="natural"
              bg="#F0F2F5"
              eager
            />
            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 text-white font-mono-tech text-[9.5px] opacity-0 group-hover:opacity-100 transition-opacity duration-150">
              <Maximize2 className="w-2.5 h-2.5" />
              <span>Zoom</span>
            </span>
          </button>

          {/* Reactions & Metrics Bar */}
          <div className="mx-3 py-2 flex items-center justify-between text-[11px] text-[#65676B] border-b border-[#CED0D4]/60">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex items-center -space-x-1">
                <span className="w-[17px] h-[17px] rounded-full bg-[#1877F2] ring-1 ring-white flex items-center justify-center">
                  <svg
                    viewBox="0 0 16 16"
                    className="w-2.5 h-2.5 fill-white"
                    aria-hidden="true"
                  >
                    <path d="M5.5 7.5V13h-2V7.5h2Zm1 5.5V7.3l2.2-3.6c.3-.5 1-.4 1.1.2l-.3 2.6h2.7c.7 0 1.2.6 1.1 1.3l-.7 3.9c-.1.7-.7 1.3-1.4 1.3H6.5Z" />
                  </svg>
                </span>
                <span className="w-[17px] h-[17px] rounded-full bg-[#F33E58] ring-1 ring-white flex items-center justify-center">
                  <svg
                    viewBox="0 0 16 16"
                    className="w-2.5 h-2.5 fill-white"
                    aria-hidden="true"
                  >
                    <path d="M8 13.4s-4.7-3-4.7-6.3A2.7 2.7 0 0 1 8 5.2a2.7 2.7 0 0 1 4.7 1.9c0 3.3-4.7 6.3-4.7 6.3Z" />
                  </svg>
                </span>
              </span>
              <span>{post.fbStats?.likes || '1.2K'}</span>
            </span>
            <span>
              {post.fbStats?.comments || '84'} comments ·{' '}
              {post.fbStats?.shares || '150'} shares
            </span>
          </div>

          {/* Authentic Like / Comment / Share Action Row */}
          <div className="grid grid-cols-3 px-2 py-1 text-[11.5px] font-semibold text-[#65676B]">
            <span className="flex items-center justify-center gap-1.5 py-1.5 rounded-md">
              {FbActionIcons.like}
              <span>Like</span>
            </span>
            <span className="flex items-center justify-center gap-1.5 py-1.5 rounded-md">
              {FbActionIcons.comment}
              <span>Comment</span>
            </span>
            <span className="flex items-center justify-center gap-1.5 py-1.5 rounded-md">
              {FbActionIcons.share}
              <span>Share</span>
            </span>
          </div>
        </article>
      ))}
    </div>
  );

  // Clean Minimal Pagination Strip (No Auto/Manual toggle button)
  const renderPagination = () => (
    <div className="mt-3.5 flex items-center justify-center gap-3">
      <button
        type="button"
        onClick={() =>
          scrollToPost((activeIdx - 1 + posts.length) % posts.length, false)
        }
        aria-label="Previous post"
        className="w-6 h-6 rounded-full bg-white/[0.07] hover:bg-white/18 border border-white/12 flex items-center justify-center text-white transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
      </button>

      <div className="flex items-center gap-1.5">
        {posts.map((post, idx) => (
          <button
            key={post.src}
            type="button"
            onClick={() => scrollToPost(idx, false)}
            aria-label={`Jump to post ${idx + 1}: ${post.title}`}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              activeIdx === idx
                ? 'w-5 bg-white'
                : 'w-1.5 bg-white/25 hover:bg-white/55'
            }`}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollToPost((activeIdx + 1) % posts.length, false)}
        aria-label="Next post"
        className="w-6 h-6 rounded-full bg-white/[0.07] hover:bg-white/18 border border-white/12 flex items-center justify-center text-white transition-colors cursor-pointer"
      >
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  // --------------------------------------------------------------------------
  // REALISTIC IPHONE 16 PRO (NATURAL TITANIUM) + FACEBOOK IOS APP
  // --------------------------------------------------------------------------
  if (isMobile) {
    return (
      <div
        onMouseEnter={() => {
          isHoveringRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveringRef.current = false;
          lastAutoStepRef.current = Date.now() - Math.floor(autoStepMs * 0.6);
        }}
        className="flex flex-col items-center w-full"
      >
        <div className="w-full max-w-[336px]">
          <p className="font-mono-tech text-[10.5px] text-white/60 mb-2.5 text-center">
            {pageInfo?.mobileLabel || 'Mobile Feed'}
          </p>

          {/* Precision Titanium iPhone 16 Pro Frame with Physical Hardware Buttons */}
          <div className="relative mx-auto px-[3px]">
            {/* Left Side Buttons: Action + Volume Up + Volume Down */}
            <span
              aria-hidden="true"
              className="absolute left-0 top-[92px] w-[3px] h-6 rounded-l-sm bg-gradient-to-b from-[#9A9AA6] via-[#5C5C66] to-[#3A3A44]"
            />
            <span
              aria-hidden="true"
              className="absolute left-0 top-[132px] w-[3px] h-11 rounded-l-sm bg-gradient-to-b from-[#9A9AA6] via-[#5C5C66] to-[#3A3A44]"
            />
            <span
              aria-hidden="true"
              className="absolute left-0 top-[186px] w-[3px] h-11 rounded-l-sm bg-gradient-to-b from-[#9A9AA6] via-[#5C5C66] to-[#3A3A44]"
            />
            {/* Right Side Power Button */}
            <span
              aria-hidden="true"
              className="absolute right-0 top-[148px] w-[3px] h-16 rounded-r-sm bg-gradient-to-b from-[#9A9AA6] via-[#5C5C66] to-[#3A3A44]"
            />

            {/* Outer Brushed Titanium Bezel */}
            <div className="rounded-[48px] p-[3px] bg-gradient-to-br from-[#8E8E98] via-[#3A3A42] to-[#6A6A74] shadow-[0_28px_70px_rgba(0,0,0,0.8)]">
              {/* Inner Deep Black OLED Glass Border */}
              <div className="rounded-[45px] p-[8px] bg-[#070709] ring-1 ring-inset ring-white/10">
                <div className="rounded-[38px] bg-[#E4E6EB] overflow-hidden flex flex-col h-[548px] sm:h-[580px]">
                  {/* iOS Status Bar + Realistic Dynamic Island */}
                  <div className="relative bg-white px-6 pt-2.5 pb-1.5 flex items-center justify-between text-[11px] font-semibold tracking-tight text-[#050505] shrink-0">
                    <span>9:41</span>
                    <div className="w-[92px] h-[24px] rounded-full bg-[#050507] flex items-center justify-end pr-2 shadow-inner">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          background:
                            'radial-gradient(circle at 35% 35%, #2C3E75 0%, #0D1224 55%, #000000 100%)',
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 text-[#050505]">
                      {/* Cellular Signal Bars */}
                      <svg viewBox="0 0 16 11" className="w-3.5 h-2.5 fill-current" aria-hidden="true">
                        <rect x="0.5" y="7" width="2.4" height="4" rx="0.6" />
                        <rect x="4.5" y="5" width="2.4" height="6" rx="0.6" />
                        <rect x="8.5" y="2.8" width="2.4" height="8.2" rx="0.6" />
                        <rect x="12.5" y="0.5" width="2.4" height="10.5" rx="0.6" />
                      </svg>
                      {/* Wi-Fi Arcs */}
                      <svg viewBox="0 0 16 12" className="w-3.5 h-2.5 fill-current" aria-hidden="true">
                        <path d="M8 9.2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm-3.1-1.9a4.7 4.7 0 0 1 6.2 0 .7.7 0 0 1-.95 1.03 3.3 3.3 0 0 0-4.3 0 .7.7 0 0 1-.95-1.03Zm-2.5-2.5a8.2 8.2 0 0 1 11.2 0 .7.7 0 0 1-.96 1.02 6.8 6.8 0 0 0-9.28 0 .7.7 0 0 1-.96-1.02Z" />
                      </svg>
                      {/* Battery */}
                      <span className="inline-flex items-center">
                        <span className="w-[20px] h-[10px] rounded-[3px] border border-[#050505]/70 p-[1.5px] flex items-center">
                          <span className="w-[82%] h-full rounded-[1.5px] bg-[#050505]" />
                        </span>
                        <span className="w-[1.5px] h-1 rounded-r-sm bg-[#050505]/60 ml-[1px]" />
                      </span>
                    </div>
                  </div>

                  {/* Authentic Facebook iOS Header */}
                  <div className="bg-white px-3.5 pt-1 pb-2 flex items-center justify-between shrink-0">
                    <span className="text-[21px] font-extrabold tracking-[-0.04em] leading-none text-[#1877F2]">
                      facebook
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-7 h-7 rounded-full bg-[#E4E6EB] flex items-center justify-center text-[#050505] text-base font-semibold leading-none">
                        +
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#E4E6EB] flex items-center justify-center text-[#050505]">
                        <Search className="w-3.5 h-3.5" />
                      </span>
                      <span className="relative w-7 h-7 rounded-full bg-[#E4E6EB] flex items-center justify-center text-[#050505]">
                        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                          <path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.9 1.44 5.49 3.7 7.18V22l3.4-1.87c.91.25 1.88.39 2.9.39 5.52 0 10-4.14 10-9.25S17.52 2 12 2Zm1.02 12.45-2.55-2.72-4.97 2.72 5.47-5.8 2.61 2.72 4.91-2.72-5.47 5.8Z" />
                        </svg>
                        <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#E41E3F] text-white text-[8px] font-bold flex items-center justify-center">
                          2
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Facebook iOS 5-Tab Navigation Bar */}
                  <div className="bg-white border-b border-[#CED0D4]/80 grid grid-cols-5 px-2 shrink-0">
                    {/* Home (Active) */}
                    <div className="py-2 flex justify-center border-b-[2.5px] border-[#1877F2] text-[#1877F2]">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                        <path d="M12 3 3 10.5V21h6v-6h6v6h6V10.5L12 3Z" />
                      </svg>
                    </div>
                    {/* Video */}
                    <div className="py-2 flex justify-center text-[#65676B]">
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                        <rect x="3" y="5" width="18" height="14" rx="3" />
                        <polygon points="10 9 15 12 10 15 10 9" fill="currentColor" stroke="none" />
                      </svg>
                    </div>
                    {/* Friends */}
                    <div className="py-2 flex justify-center text-[#65676B]">
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                        <circle cx="9" cy="8" r="3" />
                        <path d="M3 19a6 6 0 0 1 12 0" />
                        <circle cx="17" cy="9" r="2.2" />
                        <path d="M15.5 19a4.5 4.5 0 0 1 6 0" />
                      </svg>
                    </div>
                    {/* Notifications */}
                    <div className="py-2 flex justify-center text-[#65676B]">
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                      </svg>
                    </div>
                    {/* Menu */}
                    <div className="py-2 flex justify-center items-center">
                      <span
                        className="w-4 h-4 rounded-full text-[7px] font-bold text-white flex items-center justify-center"
                        style={{ backgroundColor: pageInfo?.accent || '#EE0033' }}
                      >
                        {pageInfo?.badge?.slice(0, 1) || 'N'}
                      </span>
                    </div>
                  </div>

                  {/* Real Scrollable Mobile Feed Viewport */}
                  <div
                    ref={scrollerRef}
                    onScroll={handleManualScroll}
                    onWheel={markManualInteraction}
                    onTouchStart={markManualInteraction}
                    onPointerDown={markManualInteraction}
                    className="modal-scroll-area flex-1 overflow-y-auto bg-[#C9CCD1]"
                  >
                    {renderFeedPosts()}
                  </div>

                  {/* iOS Home Indicator */}
                  <div className="bg-white py-2 flex justify-center border-t border-black/[0.05] shrink-0">
                    <span className="w-28 h-[4px] rounded-full bg-[#050505]/85" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {renderPagination()}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // REALISTIC MACBOOK PRO (SPACE BLACK ALUMINUM) + FACEBOOK DESKTOP WEB
  // --------------------------------------------------------------------------
  return (
    <div
      onMouseEnter={() => {
        isHoveringRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveringRef.current = false;
        lastAutoStepRef.current = Date.now() - Math.floor(autoStepMs * 0.6);
      }}
      className="flex flex-col w-full"
    >
      <p className="font-mono-tech text-[10.5px] text-white/60 mb-2.5 text-center">
        {pageInfo?.desktopLabel || 'MacBook Feed'}
      </p>

      {/* MacBook Pro Display Assembly (Slightly narrower than Aluminum Base) */}
      <div className="w-[94%] mx-auto">
        <div className="rounded-t-[18px] rounded-b-[4px] p-[2px] bg-gradient-to-b from-[#6B6E7A] via-[#2C2D34] to-[#1A1B20] shadow-[0_24px_65px_rgba(0,0,0,0.75)]">
          <div className="rounded-t-[16px] rounded-b-[3px] p-[8px] pb-[10px] bg-[#060608] relative">
            {/* Authentic MacBook Pro Top Notch + Camera Lens */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 z-30 w-24 h-4 rounded-b-[9px] bg-[#060608] flex items-center justify-center">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 35% 35%, #3B82F6 0%, #0F172A 60%, #000000 100%)',
                }}
              />
            </div>

            {/* macOS Display Screen */}
            <div className="rounded-[8px] bg-[#F0F2F5] overflow-hidden flex flex-col h-[495px] sm:h-[530px]">
              {/* macOS Safari Browser Chrome */}
              <div className="bg-[#EFEFF2] px-3 pt-4 pb-2 border-b border-black/[0.09] flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] ring-1 ring-black/10" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] ring-1 ring-black/10" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F] ring-1 ring-black/10" />
                </div>

                <div className="hidden sm:flex items-center gap-1 text-[#6B7280] shrink-0">
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <ChevronRight className="w-3.5 h-3.5 opacity-45" />
                </div>

                {/* Safari Unified URL Pill */}
                <div className="flex-1 max-w-sm mx-auto px-3 py-1 rounded-md bg-white/95 border border-black/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.03)] flex items-center justify-center gap-1.5 text-[10.5px] text-[#374151] truncate">
                  <Lock className="w-2.5 h-2.5 text-[#6B7280] shrink-0" />
                  <span className="truncate font-medium">
                    {pageInfo?.urlPath || 'facebook.com'}
                  </span>
                </div>

                <span className="w-10 hidden sm:inline-block shrink-0" />
              </div>

              {/* Authentic Facebook Desktop Top Navbar */}
              <div className="bg-white px-3.5 h-11 border-b border-[#DDDFE2] shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex items-center justify-between gap-2 shrink-0">
                {/* Left: Iconic Blue f + Search Pill */}
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-[#1877F2] text-white font-extrabold text-[19px] leading-none flex items-end justify-center pb-0.5 shrink-0">
                    f
                  </span>
                  <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F0F2F5] text-[11px] text-[#65676B] w-36">
                    <Search className="w-3 h-3 shrink-0" />
                    <span className="truncate">Search Facebook</span>
                  </div>
                </div>

                {/* Center: 4 Facebook Desktop Nav Tabs */}
                <div className="flex items-stretch h-full gap-1 sm:gap-2">
                  <div className="px-3 sm:px-5 flex items-center border-b-[3px] border-[#1877F2] text-[#1877F2]">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                      <path d="M12 3 3 10.5V21h6v-6h6v6h6V10.5L12 3Z" />
                    </svg>
                  </div>
                  <div className="px-3 sm:px-5 flex items-center text-[#65676B]">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="3" />
                      <polygon points="10 9 15 12 10 15 10 9" fill="currentColor" stroke="none" />
                    </svg>
                  </div>
                  <div className="px-3 sm:px-5 flex items-center text-[#65676B]">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <circle cx="9" cy="8" r="3" />
                      <path d="M3 19a6 6 0 0 1 12 0" />
                      <circle cx="17" cy="9" r="2.2" />
                    </svg>
                  </div>
                </div>

                {/* Right: Utility Action Circles */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-7 h-7 rounded-full bg-[#E4E6EB] flex items-center justify-center text-[#050505]">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                      <path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.9 1.44 5.49 3.7 7.18V22l3.4-1.87c.91.25 1.88.39 2.9.39 5.52 0 10-4.14 10-9.25S17.52 2 12 2Zm1.02 12.45-2.55-2.72-4.97 2.72 5.47-5.8 2.61 2.72 4.91-2.72-5.47 5.8Z" />
                    </svg>
                  </span>
                  <span className="relative w-7 h-7 rounded-full bg-[#E4E6EB] flex items-center justify-center text-[#050505]">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9Zm-4.27 13a2 2 0 0 1-3.46 0" />
                    </svg>
                    <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#E41E3F] text-white text-[8px] font-bold flex items-center justify-center">
                      3
                    </span>
                  </span>
                  <span
                    className="w-7 h-7 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
                    style={{ backgroundColor: pageInfo?.accent || '#EE0033' }}
                  >
                    {pageInfo?.badge || 'FB'}
                  </span>
                </div>
              </div>

              {/* Authentic Facebook Desktop Workspace (Left Rail + Centered Feed) */}
              <div className="flex-1 flex min-h-0 bg-[#F0F2F5]">
                {/* Compact Facebook Left Navigation Rail */}
                <aside className="hidden md:flex w-[156px] shrink-0 flex-col gap-1 p-2.5 border-r border-black/[0.04] text-[#050505] select-none">
                  <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-black/[0.04]">
                    <span
                      className="w-6 h-6 rounded-full text-[8px] font-extrabold text-white flex items-center justify-center shrink-0"
                      style={{ backgroundColor: pageInfo?.accent || '#EE0033' }}
                    >
                      {pageInfo?.badge || 'FB'}
                    </span>
                    <span className="text-[11px] font-semibold truncate">
                      {pageInfo?.name}
                    </span>
                  </div>
                  {['Feeds', 'Events', 'Groups', 'Videos', 'Saved'].map(
                    (label) => (
                      <div
                        key={label}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-[11px] font-medium text-[#4B5563]"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#1877F2]/12 text-[#1877F2] flex items-center justify-center text-[9px] font-bold shrink-0">
                          •
                        </span>
                        <span className="truncate">{label}</span>
                      </div>
                    )
                  )}
                </aside>

                {/* Scrollable Desktop News Feed */}
                <div
                  ref={scrollerRef}
                  onScroll={handleManualScroll}
                  onWheel={markManualInteraction}
                  onTouchStart={markManualInteraction}
                  onPointerDown={markManualInteraction}
                  className="modal-scroll-area flex-1 overflow-y-auto"
                >
                  {renderFeedPosts()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Realistic Tapered Aluminum MacBook Pro Unibody Base + Thumb Scoop */}
      <div className="relative w-full">
        {/* Top Metallic Specular Rim */}
        <div className="h-[3px] w-full rounded-t-[2px] bg-gradient-to-r from-[#3D3F4A] via-[#8E91A0] to-[#3D3F4A]" />
        {/* Main Machined Aluminum Chassis */}
        <div className="relative w-full h-[14px] rounded-b-[14px] bg-gradient-to-b from-[#555866] via-[#2C2E37] to-[#17181E] border-x border-b border-white/15 shadow-[0_18px_36px_rgba(0,0,0,0.75)]">
          {/* Precision Center Thumb Opening Notch */}
          <span className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-[6px] rounded-b-lg bg-gradient-to-b from-[#17181E] to-[#262832] border-x border-b border-white/10" />
        </div>
        {/* Subtle Rubber Feet */}
        <div className="flex justify-between px-10">
          <span className="w-8 h-[2.5px] rounded-b-full bg-[#09090D]" />
          <span className="w-8 h-[2.5px] rounded-b-full bg-[#09090D]" />
        </div>
      </div>

      {renderPagination()}
    </div>
  );
};

const FacebookMockupShowcase = ({ chapter, project, onInspectAsset, isPaused = false }) => {
  const isCompact = useCompactTouchViewport();
  const containerRef = useRef(null);
  const carouselRef = useRef(null);
  const [isInView, setIsInView] = useState(true);
  const [mobileFilter, setMobileFilter] = useState('all'); // all | mobile | desktop
  const [mobileIdx, setMobileIdx] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const mobilePosts = useMemo(
    () => (chapter.assets || []).filter((a) => a.device === 'mobile'),
    [chapter.assets]
  );
  const desktopPosts = useMemo(
    () => (chapter.assets || []).filter((a) => a.device === 'desktop'),
    [chapter.assets]
  );

  const compactPosts = useMemo(() => {
    const all = chapter.assets || [];
    if (mobileFilter === 'mobile') return mobilePosts;
    if (mobileFilter === 'desktop') return desktopPosts;
    return all;
  }, [chapter.assets, mobileFilter, mobilePosts, desktopPosts]);

  useEffect(() => {
    setMobileIdx(0);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [mobileFilter, chapter.index]);

  const scrollCompactTo = useCallback((idx) => {
    const rail = carouselRef.current;
    if (!rail) return;
    const target = rail.children[idx];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    setMobileIdx(idx);
  }, []);

  const handleCompactScroll = useCallback(() => {
    const rail = carouselRef.current;
    if (!rail || compactPosts.length <= 1) return;
    const center = rail.scrollLeft + rail.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(rail.children).forEach((child, idx) => {
      const mid = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(mid - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = idx;
      }
    });
    if (best !== mobileIdx) setMobileIdx(best);
  }, [mobileIdx, compactPosts.length]);

  if (isCompact) {
    const accentSecondary = project?.accentSecondary || '#FFD147';
    const hasBothFormats = mobilePosts.length > 0 && desktopPosts.length > 0;
    return (
      <div ref={containerRef} className="space-y-3 select-none">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5">
            {hasBothFormats ? (
              [
                { id: 'all', label: `All (${(chapter.assets || []).length})` },
                { id: 'mobile', label: `Square (${mobilePosts.length})` },
                { id: 'desktop', label: `Wide (${desktopPosts.length})` },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMobileFilter(opt.id)}
                  className={`px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-semibold transition-colors cursor-pointer ${
                    mobileFilter === opt.id
                      ? 'text-[#0E1017]'
                      : 'bg-white/[0.08] text-white/75'
                  }`}
                  style={
                    mobileFilter === opt.id
                      ? { backgroundColor: accentSecondary }
                      : undefined
                  }
                >
                  {opt.label}
                </button>
              ))
            ) : (
              <span className="font-mono-tech text-[10.5px] text-white/65">
                {chapter.fbPage?.name || 'Social Posts'}
              </span>
            )}
          </div>

          <span className="font-mono-tech text-[10px] text-white/55">
            {Math.min(mobileIdx + 1, compactPosts.length)} / {compactPosts.length} · Swipe ↔
          </span>
        </div>

        <div
          ref={carouselRef}
          onScroll={handleCompactScroll}
          className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar touch-pan-x pb-1 -mx-1 px-1"
        >
          {compactPosts.map((post) => (
            <article
              key={post.src}
              className="w-[86%] sm:w-[66%] shrink-0 snap-center rounded-2xl overflow-hidden bg-[#141722] border border-white/12 flex flex-col justify-between shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
            >
              <button
                type="button"
                {...createHapticTouchProps(
                  () => ({
                    theme: 'dark',
                    eyebrow: chapter.fbPage?.name || project?.title,
                    title: post.title,
                    badge: post.device === 'desktop' ? '16:9 Notice' : '1:1 Post',
                    metaRight: post.fbStats?.likes ? `${post.fbStats.likes} likes` : undefined,
                    image: post.src,
                    imageFit: 'contain',
                    description: post.fbText || post.caption,
                    accent: project?.accent,
                    accentSecondary,
                    actions: [
                      {
                        label: 'Zoom Fullscreen',
                        icon: 'zoom',
                        onAction: () => onInspectAsset(post.src),
                      },
                    ],
                  }),
                  { onClick: () => onInspectAsset(post.src) }
                )}
                aria-label={`Inspect ${post.title}`}
                className="haptic-target relative block w-full bg-[#090B11] text-left focus:outline-none cursor-pointer"
              >
                <DesignAssetImage
                  src={post.src}
                  alt={post.title}
                  projectId={project?.id}
                  accent={project?.accent}
                  accentSecondary={project?.accentSecondary}
                  fit="natural"
                  bg="#090B11"
                  eager
                />
                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 font-mono-tech text-[9.5px] text-white/90">
                  <Maximize2 className="w-2.5 h-2.5" />
                  <span>Zoom</span>
                </span>
              </button>

              <div className="p-3.5 border-t border-white/[0.08] space-y-1">
                <p className="font-syne text-xs sm:text-sm font-bold text-[#FAF8F5] leading-snug text-balance">
                  {post.title}
                </p>
                {post.caption && (
                  <p className="text-[11px] text-[#CBD0E0] leading-relaxed line-clamp-2 text-pretty">
                    {post.caption}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>

        {compactPosts.length > 1 && (
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() =>
                scrollCompactTo(
                  (mobileIdx - 1 + compactPosts.length) % compactPosts.length
                )
              }
              aria-label="Previous post"
              className="w-8 h-8 rounded-full bg-white/[0.08] active:bg-white/20 border border-white/12 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {compactPosts.map((post, idx) => (
                <button
                  key={post.src}
                  type="button"
                  onClick={() => scrollCompactTo(idx)}
                  aria-label={`Post ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    mobileIdx === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/25'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollCompactTo((mobileIdx + 1) % compactPosts.length)}
              aria-label="Next post"
              className="w-8 h-8 rounded-full bg-white/[0.08] active:bg-white/20 border border-white/12 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative rounded-[26px] border border-white/12 bg-[#0A0A0F] p-5 sm:p-8 overflow-hidden"
      style={{
        backgroundImage: `radial-gradient(ellipse 65% 45% at 22% 18%, ${
          project?.accent || '#EE0033'
        }18 0%, transparent 65%), radial-gradient(ellipse 55% 45% at 82% 80%, rgba(24,119,242,0.12) 0%, transparent 65%)`,
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-9 items-start">
        {mobilePosts.length > 0 && (
          <div className="lg:col-span-5 flex justify-center">
            <FacebookFeedDevice
              device="mobile"
              posts={mobilePosts}
              pageInfo={chapter.fbPage}
              project={project}
              isInView={isInView && !isPaused}
              onInspectAsset={onInspectAsset}
            />
          </div>
        )}

        {desktopPosts.length > 0 && (
          <div
            className={
              mobilePosts.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
            }
          >
            <FacebookFeedDevice
              device="desktop"
              posts={desktopPosts}
              pageInfo={chapter.fbPage}
              project={project}
              isInView={isInView && !isPaused}
              onInspectAsset={onInspectAsset}
            />
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 5D-6. UNIFIED OPEN-SPACE COLLECTIBLE ITEM SHOWCASE (AUTO-TRIMMED REAL SCALE)
// Zero shining inside modal, zero bottom explanation dock, inline hover tooltip
// ============================================================================

const TrimmedLayerImg = ({ src, alt, className = '' }) => {
  const candidates = useMemo(() => getImageCandidates(src), [src]);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const rawSrc = candidates[candidateIdx];
  const [displaySrc, setDisplaySrc] = useState(
    () => (rawSrc && trimmedImageUrlCache.get(rawSrc)) || rawSrc
  );
  const [loaded, setLoaded] = useState(() =>
    Boolean(displaySrc && loadedImageUrls.has(displaySrc))
  );

  useEffect(() => {
    setCandidateIdx(0);
  }, [src]);

  useEffect(() => {
    if (!rawSrc) return;
    let cancelled = false;

    if (trimmedImageUrlCache.has(rawSrc)) {
      const cached = trimmedImageUrlCache.get(rawSrc);
      setDisplaySrc(cached);
      setLoaded(loadedImageUrls.has(cached));
      return;
    }

    setDisplaySrc(rawSrc);
    getAutoTrimmedImageUrl(rawSrc).then((trimmed) => {
      if (!cancelled && trimmed) {
        setDisplaySrc(trimmed);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [rawSrc]);

  if (!displaySrc) return null;

  return (
    <img
      src={displaySrc}
      alt={alt}
      loading="eager"
      decoding="async"
      onLoad={() => {
        loadedImageUrls.add(displaySrc);
        setLoaded(true);
      }}
      onError={() => {
        if (displaySrc !== rawSrc && rawSrc) {
          setDisplaySrc(rawSrc);
        } else {
          setCandidateIdx((prev) => prev + 1);
        }
      }}
      className={`${
        loaded ? 'opacity-100' : 'opacity-0 transition-opacity duration-200'
      } ${className}`}
    />
  );
};

const ItemShowcaseStage = ({ chapter, project, onInspectAsset, isPaused = false }) => {
  const isCompact = useCompactTouchViewport();
  const [activeSlot, setActiveSlot] = useState(null);
  const [isInView, setIsInView] = useState(true);
  const containerRef = useRef(null);
  const itemNodesRef = useRef({});
  const activeSlotRef = useRef(null);

  const setHoveredItem = useCallback((nextSlot) => {
    if (activeSlotRef.current === nextSlot) return;
    activeSlotRef.current = nextSlot;
    setActiveSlot(nextSlot);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    const scroller = el?.closest('.modal-scroll-area');
    if (!scroller) return;
    const onModalScroll = () => {
      if (activeSlotRef.current !== null) {
        activeSlotRef.current = null;
        setActiveSlot(null);
      }
    };
    scroller.addEventListener('scroll', onModalScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onModalScroll);
    };
  }, []);

  const assets = chapter.assets || [];
  const bySlot = useMemo(() => {
    const map = {};
    assets.forEach((item) => {
      if (item.slot) map[item.slot] = item;
    });
    return map;
  }, [assets]);

  const accent = project?.accent || '#FF5E3A';
  const accentSecondary = project?.accentSecondary || '#FFD147';
  const highlightedSlot = isCompact ? null : activeSlot;

  const getItemHandlers = (slot) => {
    const target = bySlot[slot];
    const haptic = createHapticTouchProps(
      () =>
        target
          ? {
              theme: 'dark',
              eyebrow: project?.title || 'POSM & Merch',
              title: target.title,
              badge: target.scaleTag || target.creditBadge || 'Item',
              image: target.src,
              imageFit: 'contain',
              description: target.caption,
              accent,
              accentSecondary,
              actions: [
                {
                  label: 'Zoom Fullscreen',
                  icon: 'zoom',
                  onAction: () => onInspectAsset(target.src),
                },
              ],
            }
          : null,
      {
        onClick: () => {
          setHoveredItem(null);
          if (target) onInspectAsset(target.src);
        },
      }
    );

    return {
      ...haptic,
      onPointerEnter: (e) => {
        if (e?.pointerType === 'touch' || isCompact) return;
        updatePointerFromEvent(e);
        setHoveredItem(slot);
      },
      onPointerMove: (e) => {
        if (e?.pointerType === 'touch' || isCompact) return;
        updatePointerFromEvent(e);
        if (activeSlotRef.current !== slot) {
          setHoveredItem(slot);
        }
      },
      onPointerLeave: () => {
        if (isCompact) return;
        if (activeSlotRef.current === slot) {
          setHoveredItem(null);
        }
      },
      onFocus: (e) => {
        if (isCompact) return;
        updatePointerFromElement(e.currentTarget);
        setHoveredItem(slot);
      },
      onBlur: () => {
        if (isCompact) return;
        if (activeSlotRef.current === slot) {
          setHoveredItem(null);
        }
      },
    };
  };

  const getDimClass = (slot) => {
    if (isCompact || !highlightedSlot) return 'opacity-100';
    if (highlightedSlot === slot) return 'opacity-100 z-30';
    return 'opacity-40';
  };

  const renderMobileItemInfo = () => null;

  // Floating Collectible Object (Auto-Trimmed to Real Object Bounds, Zero Shine, Inline Tooltip)
  const renderCollectibleItem = ({
    slot,
    wrapperClass = '',
    imgSizeClass = '',
    fullWidth = false,
    floatVariant = 'a',
    floatDelay = '0s',
    floorWidth = 'w-[68%]',
    tooltipAlign = 'left-1/2 -translate-x-1/2',
  }) => {
    const item = bySlot[slot];
    if (!item) return null;
    const isSelected = highlightedSlot === slot;

    return (
      <button
        key={slot}
        ref={(el) => {
          if (el) itemNodesRef.current[slot] = el;
          else delete itemNodesRef.current[slot];
        }}
        type="button"
        {...getItemHandlers(slot)}
        aria-label={`${item.title} - ${item.scaleTag || 'Inspect item'}`}
        className={`haptic-target group relative flex flex-col items-center justify-end bg-transparent border-0 p-1.5 cursor-pointer focus:outline-none transition-opacity duration-150 ${getDimClass(
          slot
        )} ${wrapperClass}`}
      >
        {/* Auto-Trimmed Levitating Object (Pure Scale Lift, Zero Shine) */}
        <div
          className={`relative flex items-end justify-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            fullWidth ? 'w-full' : ''
          } ${
            isSelected
              ? '-translate-y-2 scale-[1.04]'
              : 'group-hover:-translate-y-1.5 group-hover:scale-[1.03]'
          }`}
        >
          <div
            className={`relative flex items-end justify-center ${
              fullWidth ? 'w-full' : ''
            } ${
              floatVariant === 'a' ? 'anim-collectible-a' : 'anim-collectible-b'
            }`}
            style={{ animationDelay: floatDelay }}
          >
            {isSelected && (
              <SelectedBeacon color={accentSecondary} className="-top-1 -right-1" />
            )}
            <TrimmedLayerImg
              src={item.src}
              alt={item.title}
              className={`${
                fullWidth ? 'w-full' : 'w-auto'
              } object-contain select-none ${imgSizeClass}`}
            />
          </div>
        </div>

        {/* Soft Ground Contact Shadow */}
        {/* Minimal Floating Item Name (Fixed 2-Line Slot Keeps All Ground Baselines Aligned) */}
        <span
          className={`mt-2 min-h-[2.35rem] w-full ${
            fullWidth ? 'max-w-[320px]' : 'max-w-[168px]'
          } flex items-start justify-center font-syne text-xs font-bold leading-snug text-center text-balance transition-colors duration-200 pointer-events-none ${
            isSelected ? 'text-[#F4EF81]' : 'text-white/85'
          }`}
        >
          {item.title}
        </span>
      </button>
    );
  };

  // --------------------------------------------------------------------------
  // SHOWCASE A: BULLSEYE IN S19HT - OFFLINE PRINT & MERCH (SINGLE BASELINE)
  // Auto-trimmed real scale: Tri-Fold Flyer (A4) > Sticker Pack > 5cm Keychains
  // --------------------------------------------------------------------------
  if (chapter.sceneType === 'bullseye-armory') {
    return (
      <div
        ref={containerRef}
        className={`relative rounded-[26px] border border-white/12 bg-[#07080C] shadow-[0_24px_64px_rgba(0,0,0,0.65)] ${
          isInView && !isPaused ? '' : 'stage-paused'
        }`}
      >
        <div
          className="relative rounded-[26px] px-5 sm:px-10 pt-10 pb-8 sm:pt-12 sm:pb-10"
          style={{
            backgroundImage: `
              radial-gradient(ellipse 66% 52% at 32% 48%, rgba(56,189,248,0.14) 0%, transparent 68%),
              radial-gradient(ellipse 50% 48% at 76% 48%, rgba(231,16,36,0.2) 0%, transparent 66%),
              radial-gradient(ellipse 88% 28% at 50% 95%, rgba(255,255,255,0.06) 0%, transparent 72%)
            `,
          }}
        >
          {/* Single Grounded Display Floor */}
          <div className="relative z-20 flex flex-col md:flex-row items-center md:items-end justify-center gap-8 sm:gap-12 lg:gap-16 min-h-[340px] sm:min-h-[400px]">
            {/* 1. Tri-Fold Flyer — Largest Real-World Print Piece */}
            {renderCollectibleItem({
              slot: 'flyer',
              wrapperClass: 'min-w-[210px]',
              imgSizeClass: 'h-[260px] sm:h-[350px] max-w-[520px]',
              floatVariant: 'a',
              floatDelay: '0s',
              floorWidth: 'w-[78%]',
              tooltipAlign: 'left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0',
            })}

            {/* 2. Die-Cut Sticker Pack — Medium Pouch Scale */}
            {renderCollectibleItem({
              slot: 'sticker',
              wrapperClass: 'min-w-[185px]',
              imgSizeClass: 'h-[195px] sm:h-[255px] max-w-[300px]',
              floatVariant: 'b',
              floatDelay: '0.7s',
              floorWidth: 'w-[62%]',
            })}

            {/* 3. Acrylic Dart Keychains — Realistic Compact 5cm Scale */}
            {renderCollectibleItem({
              slot: 'keychain',
              wrapperClass: 'min-w-[165px]',
              imgSizeClass: 'h-[130px] sm:h-[168px] max-w-[205px]',
              floatVariant: 'a',
              floatDelay: '1.4s',
              floorWidth: 'w-[56%]',
            })}
          </div>
        </div>

        <CursorFollowTooltip
          visible={!isPaused && !isCompact && Boolean(activeSlot && bySlot[activeSlot])}
          badge={
            activeSlot && bySlot[activeSlot]
              ? bySlot[activeSlot].scaleTag ||
                bySlot[activeSlot].creditBadge ||
                'Item'
              : ''
          }
          actionLabel="Click to view"
          title={activeSlot && bySlot[activeSlot]?.title}
          caption={activeSlot && bySlot[activeSlot]?.caption}
          accentSecondary={accentSecondary}
        />
        {renderMobileItemInfo()}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // SHOWCASE B: FTU OPEN DAY 2025 - OFFLINE VENUE & TABLETOP (REAL SCALE)
  // Auto-trimmed true object bounds:
  //   Tier 1 (Venue Meters): Overhead Banner + Check-In Wall + Tall Pole Flags
  //   Tier 2 (Tabletop cm): Printed Handbook Trio + Handheld Paper Gift Bags
  //   Tier 3 (Grounded Kit): Complete POSM & Stationery Flatlay
  // --------------------------------------------------------------------------
  if (chapter.sceneType === 'nhts-ecosystem') {
    return (
      <div
        ref={containerRef}
        className={`relative rounded-[26px] border border-white/12 bg-[#060912] shadow-[0_24px_64px_rgba(0,0,0,0.65)] ${
          isInView && !isPaused ? '' : 'stage-paused'
        }`}
      >
        <div
          className="relative rounded-[26px] px-5 sm:px-9 pt-9 pb-8 sm:pt-11 sm:pb-10 space-y-12"
          style={{
            backgroundImage: `
              radial-gradient(ellipse 75% 38% at 50% 8%, rgba(56,189,248,0.2) 0%, transparent 66%),
              radial-gradient(ellipse 52% 38% at 24% 52%, rgba(59,130,246,0.14) 0%, transparent 68%),
              radial-gradient(ellipse 48% 36% at 80% 74%, rgba(249,115,22,0.12) 0%, transparent 68%)
            `,
          }}
        >
          {/* TIER 1: LARGE-FORMAT VENUE SIGNAGE (METERS SCALE) */}
          <div className="relative z-20 space-y-10">
            {/* Suspended Overhead Venue Banner — Bold Full-Span Scale */}
            <div className="flex justify-center">
              {renderCollectibleItem({
                slot: 'banner',
                fullWidth: true,
                wrapperClass: 'w-full max-w-[1260px]',
                imgSizeClass: 'max-h-[300px] sm:max-h-[430px]',
                floatVariant: 'a',
                floatDelay: '0s',
                floorWidth: 'w-[80%]',
              })}
            </div>

            {/* Grounded Campus Structures: Check-In Backdrop + Tall Street Pole Flags */}
            <div className="flex flex-col md:flex-row items-center md:items-end justify-center gap-8 lg:gap-14">
              {renderCollectibleItem({
                slot: 'backdrop',
                wrapperClass: 'min-w-[210px]',
                imgSizeClass: 'h-[260px] sm:h-[335px] max-w-[600px]',
                floatVariant: 'b',
                floatDelay: '0.6s',
                floorWidth: 'w-[76%]',
                tooltipAlign:
                  'left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0',
              })}

              {renderCollectibleItem({
                slot: 'flagbanner',
                wrapperClass: 'min-w-[200px]',
                imgSizeClass: 'h-[280px] sm:h-[365px] max-w-[450px]',
                floatVariant: 'a',
                floatDelay: '1.1s',
                floorWidth: 'w-[58%]',
                tooltipAlign:
                  'left-1/2 -translate-x-1/2 md:left-auto md:right-0 md:translate-x-0',
              })}
            </div>
          </div>

          {/* Subtle Horizon Divider Between Campus Architecture & Tabletop Merch */}
          <div
            aria-hidden="true"
            className="h-px w-full bg-gradient-to-r from-transparent via-white/14 to-transparent"
          />

          {/* TIER 2: PRINTED HANDBOOK & HANDHELD GIFT BAGS (PAIRED SIDE-BY-SIDE ON MOBILE/TABLET) */}
          <div className="relative z-20 flex flex-col lg:flex-row lg:flex-wrap items-center lg:items-end justify-center gap-8 sm:gap-10">
            {/* Handbook Trio: Front & Back paired cleanly + Interior Spread */}
            <div className="w-full lg:w-auto flex flex-col lg:flex-row items-center lg:items-end justify-center gap-6 lg:gap-9">
              <div className="grid grid-cols-2 lg:contents gap-4 sm:gap-6 items-end justify-items-center w-full max-w-[420px] lg:max-w-none">
                {renderCollectibleItem({
                  slot: 'brochure_front',
                  wrapperClass: 'w-full lg:w-auto lg:min-w-[160px]',
                  imgSizeClass: 'h-[155px] sm:h-[210px] lg:h-[225px] max-w-full lg:max-w-[215px]',
                  floatVariant: 'a',
                  floatDelay: '0.2s',
                  floorWidth: 'w-[66%]',
                  tooltipAlign:
                    'left-1/2 -translate-x-1/2 lg:left-0 lg:translate-x-0',
                })}

                <div className="hidden lg:block">
                  {renderCollectibleItem({
                    slot: 'brochure_open',
                    wrapperClass: 'min-w-[210px]',
                    imgSizeClass: 'h-[240px] max-w-[420px]',
                    floatVariant: 'b',
                    floatDelay: '0.8s',
                    floorWidth: 'w-[76%]',
                  })}
                </div>

                {renderCollectibleItem({
                  slot: 'brochure_back',
                  wrapperClass: 'w-full lg:w-auto lg:min-w-[160px]',
                  imgSizeClass: 'h-[155px] sm:h-[210px] lg:h-[225px] max-w-full lg:max-w-[215px]',
                  floatVariant: 'a',
                  floatDelay: '1.3s',
                  floorWidth: 'w-[66%]',
                })}
              </div>

              <div className="lg:hidden flex justify-center w-full">
                {renderCollectibleItem({
                  slot: 'brochure_open',
                  wrapperClass: 'w-full max-w-[360px]',
                  imgSizeClass: 'h-[168px] sm:h-[220px] max-w-full',
                  floatVariant: 'b',
                  floatDelay: '0.8s',
                  floorWidth: 'w-[76%]',
                })}
              </div>
            </div>

            {/* Paper Gift Bag Pair: Front & Back ALWAYS side-by-side on the exact same row */}
            <div className="grid grid-cols-2 gap-4 sm:gap-7 lg:gap-9 items-end justify-items-center w-full max-w-[420px] lg:w-auto lg:max-w-none lg:flex">
              {renderCollectibleItem({
                slot: 'bag_front',
                wrapperClass: 'w-full lg:w-auto lg:min-w-[165px]',
                imgSizeClass: 'h-[175px] sm:h-[230px] lg:h-[255px] max-w-full lg:max-w-[225px]',
                floatVariant: 'b',
                floatDelay: '0.5s',
                floorWidth: 'w-[60%]',
              })}

              {renderCollectibleItem({
                slot: 'bag_back',
                wrapperClass: 'w-full lg:w-auto lg:min-w-[165px]',
                imgSizeClass: 'h-[175px] sm:h-[230px] lg:h-[255px] max-w-full lg:max-w-[225px]',
                floatVariant: 'a',
                floatDelay: '1.1s',
                floorWidth: 'w-[60%]',
                tooltipAlign:
                  'left-1/2 -translate-x-1/2 lg:left-auto lg:right-0 lg:translate-x-0',
              })}
            </div>
          </div>

          {/* TIER 3: COMPLETE TABLETOP STATIONERY FLATLAY */}
          {bySlot.stationery && (
            <div className="relative z-20 pt-2">
              <button
                type="button"
                {...createHapticTouchProps(
                  () => ({
                    theme: 'dark',
                    eyebrow: project?.title,
                    title: bySlot.stationery.title,
                    badge: bySlot.stationery.scaleTag || 'Flatlay',
                    image: bySlot.stationery.src,
                    description: bySlot.stationery.caption,
                    accent,
                    accentSecondary,
                    actions: [
                      {
                        label: 'Zoom Fullscreen',
                        icon: 'zoom',
                        onAction: () => onInspectAsset(bySlot.stationery.src),
                      },
                    ],
                  }),
                  { onClick: () => onInspectAsset(bySlot.stationery.src) }
                )}
                className="haptic-target group relative block w-full max-w-[1140px] mx-auto rounded-2xl overflow-hidden border border-white/12 hover:border-white/30 bg-[#0A0C12] cursor-pointer text-left focus:outline-none transition-colors"
              >
                <div className="aspect-[16/9] w-full overflow-hidden">
                  <DesignAssetImage
                    src={bySlot.stationery.src}
                    alt={bySlot.stationery.title}
                    projectId={project?.id}
                    accent={accent}
                    accentSecondary={accentSecondary}
                    fit="cover"
                    bg="#E5E7EB"
                    eager
                    className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
                  />
                </div>
                <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/20 font-mono-tech text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <Maximize2 className="w-3 h-3" />
                  <span>Zoom</span>
                </span>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/65 to-transparent opacity-90 sm:opacity-0 sm:translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                  <p className="text-xs sm:text-sm font-semibold text-white">
                    {bySlot.stationery.title}
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-white/75">
                    {bySlot.stationery.caption}
                  </p>
                </div>
              </button>
            </div>
          )}
        </div>

        <CursorFollowTooltip
          visible={!isPaused && !isCompact && Boolean(activeSlot && bySlot[activeSlot])}
          badge={
            activeSlot && bySlot[activeSlot]
              ? bySlot[activeSlot].scaleTag ||
                bySlot[activeSlot].creditBadge ||
                'Item'
              : ''
          }
          actionLabel="Click to view"
          title={activeSlot && bySlot[activeSlot]?.title}
          caption={activeSlot && bySlot[activeSlot]?.caption}
          accentSecondary={accentSecondary}
        />
        {renderMobileItemInfo()}
      </div>
    );
  }

  return null;
};

// ============================================================================
// 5E. AGENCY-GRADE DESIGN CASE STUDY MODAL (WIDESCREEN EXPANDED VIEWPORT)
// ============================================================================

const CreativeProjectModal = ({
  project,
  projectIndex,
  totalProjects,
  onClose,
  onNavigateProject,
  onCopyColor,
  onCopyLink,
}) => {
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const progressBarRef = useRef(null);
  const maxScrollRef = useRef(0);
  const rafIdRef = useRef(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [activePdfState, setActivePdfState] = useState(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState(null);
  // Defer below-the-fold chapters (2+) past the 210ms modal open transition for zero frame-0 hitch
  const [chaptersReady, setChaptersReady] = useState(false);

  const allImageAssets = useMemo(() => {
    if (!project) return [];
    const list = [];
    project.chapters.forEach((chapter) => {
      chapter.assets.forEach((asset) => {
        if (asset.type !== 'pdf' && asset.type !== 'video') {
          list.push({
            ...asset,
            chapterTitle: `${chapter.index} // ${chapter.title}`,
          });
        }
      });
    });
    return list;
  }, [project]);

  const allVideoAssets = useMemo(() => {
    if (!project) return [];
    const list = [];
    project.chapters.forEach((chapter) => {
      chapter.assets.forEach((asset) => {
        if (asset.type === 'video') {
          list.push({
            ...asset,
            chapterTitle: `${chapter.index} // ${chapter.title}`,
          });
        }
      });
    });
    return list;
  }, [project]);

  const totalAssetsCount = useMemo(() => {
    if (!project) return 0;
    return project.chapters.reduce((sum, ch) => sum + ch.assets.length, 0);
  }, [project]);

  const syncScrollMetrics = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    maxScrollRef.current = Math.max(0, el.scrollHeight - el.clientHeight);
    if (progressBarRef.current) {
      const ratio =
        maxScrollRef.current > 0
          ? Math.min(1, Math.max(0, el.scrollTop / maxScrollRef.current))
          : 1;
      progressBarRef.current.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
    }
  }, []);

  // 1. Reset scroll position, defer heavy chapters & preloads past modal open animation
  useEffect(() => {
    if (!project) return;
    setChaptersReady(false);
    setLightboxIndex(null);
    setActivePdfState(null);
    setActiveVideoIndex(null);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'translate3d(0,0,0) scaleX(0)';
    }
    const rafId = window.requestAnimationFrame(syncScrollMetrics);
    const mountTimer = setTimeout(() => {
      setChaptersReady(true);
      preloadProjectImages(project);
    }, 180);
    return () => {
      window.cancelAnimationFrame(rafId);
      clearTimeout(mountTimer);
    };
  }, [project?.id, syncScrollMetrics]);

  // 1b. Cache scrollHeight via ResizeObserver so scrolling NEVER forces synchronous reflow
  useEffect(() => {
    if (!project) return;
    const scroller = scrollRef.current;
    const inner = contentRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncScrollMetrics);
    ro.observe(scroller);
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [project?.id, syncScrollMetrics]);

  // 2. Lock background page scroll while modal is open
  useEffect(() => {
    if (!project) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [Boolean(project)]);

  // 3. Escape key closes modal ONLY when no child overlay (Lightbox / PDF / Video) is active
  useEffect(() => {
    if (!project) return;
    const handleKey = (e) => {
      if (
        lightboxIndex !== null ||
        activePdfState !== null ||
        activeVideoIndex !== null
      ) {
        return;
      }
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    Boolean(project),
    lightboxIndex,
    activePdfState,
    activeVideoIndex,
    onClose,
  ]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  // 4. Zero-lag, zero-reflow GPU scroll progress tracking
  const handleScroll = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      const el = scrollRef.current;
      const bar = progressBarRef.current;
      if (!el || !bar) return;
      const max = maxScrollRef.current || Math.max(0, el.scrollHeight - el.clientHeight);
      const ratio = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 1;
      bar.style.transform = `translate3d(0,0,0) scaleX(${ratio})`;
    });
  }, []);

  if (!project) return null;

  const openAssetInLightbox = (src) => {
    const idx = allImageAssets.findIndex((a) => a.src === src);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const navigateLightbox = (delta) => {
    setLightboxIndex((prev) => {
      if (prev === null || allImageAssets.length <= 1) return prev;
      return (prev + delta + allImageAssets.length) % allImageAssets.length;
    });
  };

  const openVideoInCinema = (videoId) => {
    const idx = allVideoAssets.findIndex((v) => v.id === videoId);
    if (idx >= 0) setActiveVideoIndex(idx);
  };

  const navigateProjectVideo = (delta) => {
    setActiveVideoIndex((prev) => {
      if (prev === null || allVideoAssets.length <= 1) return prev;
      return (prev + delta + allVideoAssets.length) % allVideoAssets.length;
    });
  };

  const isChildOverlayOpen =
    lightboxIndex !== null ||
    activePdfState !== null ||
    activeVideoIndex !== null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-0"
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
      >
        <div className="relative z-10 w-screen h-[100dvh] flex flex-col bg-[#0E1017] text-[#FAF8F5] overflow-hidden animate-modal-in">
          {/* 120fps GPU-Accelerated Accent Reading Progress Bar */}
          <div className="h-[3px] w-full bg-[#FAF8F5]/10 shrink-0 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left will-change-transform"
              style={{
                transform: 'translate3d(0,0,0) scaleX(0)',
                background: `linear-gradient(90deg, ${project.accent}, ${project.accentSecondary})`,
              }}
            />
          </div>

          {/* Slim Compact Sticky Top Bar */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 border-b border-[#FAF8F5]/10 bg-[#151822] shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="px-2.5 py-0.5 rounded-full font-mono-tech text-[11px] font-bold text-[#11131C] shrink-0"
                style={{ backgroundColor: project.accentSecondary }}
              >
                Case {project.number}
              </span>
              <div className="flex items-baseline gap-2.5 truncate">
                <p className="font-syne text-sm sm:text-base font-bold text-[#FAF8F5] truncate">
                  {project.title}
                </p>
                <p className="font-mono-tech text-[10px] sm:text-[11px] text-[#949BB2] truncate hidden sm:inline">
                  {project.client} · {totalAssetsCount} items
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close design case study"
              className="w-8 h-8 rounded-full bg-[#FAF8F5]/10 hover:bg-[#FAF8F5]/20 text-[#FAF8F5] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Fullscreen Scrollable Case Study Body (auto-freezes under child overlays) */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className={`modal-scroll-area flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-8 ${
              isChildOverlayOpen ? 'app-bg-frozen app-bg-hidden' : ''
            }`}
          >
            <div ref={contentRef} className="max-w-[1560px] mx-auto space-y-10">
            {/* Hero Intro + Specs */}
            <div className="space-y-6">
              <div>
                <p
                  className="font-mono-tech text-xs tracking-wide mb-2 text-balance"
                  style={{ color: project.accentSecondary }}
                >
                  {project.subtitle}
                </p>
                <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] text-balance">
                  {project.title}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-white/80 leading-relaxed max-w-3xl text-pretty">
                  {project.summary}
                </p>
              </div>

              {/* Project Metadata Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] tracking-wide text-white/45">
                    Client / Context
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                    {project.client}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] tracking-wide text-white/45">
                    Creative Role
                  </p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-white">
                    {project.role}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <p className="font-mono-tech text-[10px] tracking-wide text-white/45 mb-2">
                    Color Palette (click to copy)
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {project.palette.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onCopyColor(hex)}
                        title={`Copy ${hex}`}
                        className="group inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/60 hover:bg-white/15 border border-white/15 text-[10px] font-mono-tech text-white/85 transition-colors cursor-pointer"
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-white/30"
                          style={{ backgroundColor: hex }}
                        />
                        <span>{hex}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Art Direction Concept Note */}
              <div
                className="rounded-2xl p-5 sm:p-6 border"
                style={{
                  background: `linear-gradient(135deg, ${project.accent}18 0%, rgba(255,255,255,0.03) 100%)`,
                  borderColor: `${project.accent}45`,
                }}
              >
                <p
                  className="font-mono-tech text-[11px] font-semibold tracking-wide mb-2"
                  style={{ color: project.accentSecondary }}
                >
                  Scope &amp; creative note
                </p>
                <p className="text-sm text-white/85 leading-relaxed text-pretty">
                  {project.conceptNote}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.deliverables.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-full bg-black/50 border border-white/12 text-[11px] font-mono-tech text-white/80"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Curated Visual Chapters (Chapter 1 mounts immediately; Chapters 2+ mount right after modal transition) */}
            <div className="space-y-12">
              {project.chapters.map((chapter, chapterIdx) => {
                if (chapterIdx > 0 && !chaptersReady) {
                  return (
                    <section
                      key={chapter.index}
                      className="space-y-4 min-h-[260px]"
                    >
                      <div className="pb-3 border-b border-[#FAF8F5]/10">
                        <p
                          className="font-mono-tech text-[11px] font-semibold tracking-wide"
                          style={{ color: project.accentSecondary }}
                        >
                          Part {chapter.index}
                        </p>
                        <h3 className="font-syne text-xl sm:text-2xl font-bold text-[#FAF8F5] mt-0.5 text-balance">
                          {chapter.title}
                        </h3>
                      </div>
                      <div className="h-44 rounded-2xl bg-[#161924] border border-[#FAF8F5]/[0.07]" />
                    </section>
                  );
                }
                const isNarrative = chapter.layout === 'narrative';
                const isItemShowcase = chapter.layout === 'item-showcase';
                const isFacebookMockups =
                  chapter.layout === 'facebook-mockups';
                const isHoverBleed = chapter.layout === 'hover-bleed';
                const isSocialBleed = chapter.layout === 'social-bleed';
                const gridColsClass = isSocialBleed
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5'
                  : isHoverBleed
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4'
                  : 'grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5';

                return (
                  <section key={chapter.index} className="modal-chapter-contain space-y-4">
                    <div className="pb-3 border-b border-white/10">
                      <p
                        className="font-mono-tech text-[11px] font-semibold tracking-wide"
                        style={{ color: project.accentSecondary }}
                      >
                        Part {chapter.index}
                      </p>
                      <h3 className="font-syne text-xl sm:text-2xl font-bold text-white mt-0.5 text-balance">
                        {chapter.title}
                      </h3>
                    </div>

                    {isNarrative ? (
                      <NarrativeKVStage
                        chapter={chapter}
                        project={project}
                        onInspectAsset={openAssetInLightbox}
                        isPaused={isChildOverlayOpen}
                      />
                    ) : isItemShowcase ? (
                      <ItemShowcaseStage
                        chapter={chapter}
                        project={project}
                        onInspectAsset={openAssetInLightbox}
                        isPaused={isChildOverlayOpen}
                      />
                    ) : isFacebookMockups ? (
                      <FacebookMockupShowcase
                        chapter={chapter}
                        project={project}
                        onInspectAsset={openAssetInLightbox}
                        isPaused={isChildOverlayOpen}
                      />
                    ) : (
                      <div className={`grid ${gridColsClass}`}>
                        {chapter.assets.map((asset) =>
                          asset.type === 'pdf' ? (
                            <DesignPdfDeckCard
                              key={asset.src}
                              asset={asset}
                              project={project}
                              isPaused={isChildOverlayOpen}
                            />
                          ) : asset.type === 'video' ? (
                            <DesignVideoCard
                              key={asset.id || asset.url}
                              video={asset}
                              compact
                              onPlay={() => openVideoInCinema(asset.id)}
                              onCopyLink={onCopyLink}
                            />
                          ) : (
                            <figure
                              key={asset.src}
                              className={`${
                                asset.span || ''
                              } perf-card group relative rounded-2xl overflow-hidden bg-[#060609] border border-white/10 hover:border-white/35 transition-all duration-300 flex flex-col`}
                            >
                              <button
                                type="button"
                                {...createHapticTouchProps(
                                  () => ({
                                    theme: 'dark',
                                    eyebrow: project.title,
                                    title: asset.title,
                                    badge: asset.creditBadge || `Part ${chapter.index}`,
                                    image: asset.src,
                                    imageFit: asset.fit === 'stage' ? 'contain' : 'cover',
                                    description: asset.caption,
                                    accent: project.accent,
                                    accentSecondary: project.accentSecondary,
                                    actions: [
                                      {
                                        label: 'Zoom Fullscreen',
                                        icon: 'zoom',
                                        onAction: () => openAssetInLightbox(asset.src),
                                      },
                                    ],
                                  }),
                                  { onClick: () => openAssetInLightbox(asset.src) }
                                )}
                                className={`haptic-target relative w-full ${
                                  asset.aspect || 'aspect-[16/10]'
                                } overflow-hidden cursor-pointer text-left focus:outline-none flex-1`}
                              >
                                <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
                                  <DesignAssetImage
                                    src={asset.src}
                                    alt={asset.title}
                                    projectId={project.id}
                                    accent={project.accent}
                                    accentSecondary={project.accentSecondary}
                                    fit={asset.fit || 'cover'}
                                    bg={asset.bg || '#000000'}
                                    stageBg={asset.stageBg || ''}
                                    floatMotion={Boolean(asset.floatMotion)}
                                    imgClassName={asset.imgClassName || ''}
                                    eager={chapterIdx === 0}
                                  />
                                </div>

                                {/* Optional Role / Contribution Pill */}
                                {asset.creditBadge && (
                                  <span
                                    className={`absolute top-3 left-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono-tech text-[10px] font-bold tracking-wide shadow-lg ${
                                      asset.creditHighlight
                                        ? 'text-[#08080A]'
                                        : 'bg-[#09090E]/82 border border-white/20 text-white/90'
                                    }`}
                                    style={
                                      asset.creditHighlight
                                        ? {
                                            backgroundColor:
                                              project.accentSecondary || '#F4EF81',
                                          }
                                        : undefined
                                    }
                                  >
                                    {asset.creditBadge}
                                  </span>
                                )}

                                <span className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090E]/82 border border-white/20 font-mono-tech text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                  <Maximize2 className="w-3 h-3" />
                                  <span>Zoom</span>
                                </span>

                                {/* Hover-Reveal Info Overlay (Desktop >= 1024px) */}
                                {(isHoverBleed || isSocialBleed) && (
                                  <div className="hidden lg:block pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 bg-gradient-to-t from-black/92 via-black/72 to-transparent opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
                                    <p className="text-xs sm:text-sm font-semibold text-white leading-snug text-balance">
                                      {asset.title}
                                    </p>
                                    <p className="mt-1 text-[11px] sm:text-xs text-white/75 leading-relaxed text-pretty line-clamp-2">
                                      {asset.caption}
                                    </p>
                                  </div>
                                )}
                              </button>

                              {/* Clean below-image caption on mobile/tablet so artwork is never covered */}
                              {(isHoverBleed || isSocialBleed) ? (
                                <figcaption className="lg:hidden px-3.5 py-3 bg-[#101015] border-t border-white/[0.07]">
                                  <p className="text-xs font-semibold text-white text-balance">
                                    {asset.title}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-white/65 leading-relaxed line-clamp-2 text-pretty">
                                    {asset.caption}
                                  </p>
                                </figcaption>
                              ) : (
                                <figcaption className="px-4 py-3.5 bg-[#101015] border-t border-white/[0.07]">
                                  <p className="text-xs sm:text-sm font-semibold text-white text-balance">
                                    {asset.title}
                                  </p>
                                  <p className="mt-1 text-xs text-white/60 leading-relaxed text-pretty">
                                    {asset.caption}
                                  </p>
                                </figcaption>
                              )}
                            </figure>
                          )
                        )}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
            </div>
          </div>

          {/* Slim Sticky Footer Project Switcher */}
          <div className="safe-bottom flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 border-t border-[#FAF8F5]/10 bg-[#151822] shrink-0">
            <button
              type="button"
              onClick={() => onNavigateProject(-1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.07] hover:bg-white/15 border border-white/12 text-xs font-mono-tech text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev project</span>
            </button>

            <span className="font-mono-tech text-[11px] text-white/45 hidden sm:inline">
              {formatIndex(projectIndex)} / {formatIndex(totalProjects - 1)}
            </span>

            <button
              type="button"
              onClick={() => onNavigateProject(1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono-tech font-bold text-[#08080A] transition-all hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: project.accentSecondary }}
            >
              <span>Next project</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <DesignLightbox
        assets={allImageAssets}
        currentIndex={lightboxIndex}
        project={project}
        onClose={() => setLightboxIndex(null)}
        onNavigate={navigateLightbox}
      />

      <PdfDocumentModal
        docState={activePdfState}
        project={project}
        onClose={() => setActivePdfState(null)}
      />

      <VideoCinemaModal
        videos={allVideoAssets}
        currentIndex={activeVideoIndex}
        contextLabel={project.title}
        onClose={() => setActiveVideoIndex(null)}
        onNavigate={navigateProjectVideo}
      />
    </>
  );
};

// ============================================================================
// 5F. ENERGETIC DESIGN PORTFOLIO VIEW (MODE 2 — CONSISTENT 16:9 FULL-BLEED)
// ============================================================================

const CreativePortfolioView = ({
  onSwitchMode,
  isSwitching,
  onCopy,
  copiedKey,
  isExternalOverlayOpen = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState(null);
  const [otherLightboxIndex, setOtherLightboxIndex] = useState(null);
  const [otherPdfState, setOtherPdfState] = useState(null);
  const [marqueeInView, setMarqueeInView] = useState(true);
  const marqueeRef = useRef(null);
  const preloadTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (preloadTimerRef.current) clearTimeout(preloadTimerRef.current);
    };
  }, []);

  const scheduleProjectPreload = useCallback((project) => {
    if (preloadTimerRef.current) clearTimeout(preloadTimerRef.current);
    preloadTimerRef.current = setTimeout(() => {
      preloadProjectImages(project);
    }, 120);
  }, []);

  const hasFullscreenModalOpen =
    activeProjectId !== null ||
    activeVideoIndex !== null ||
    otherLightboxIndex !== null ||
    otherPdfState !== null;
  const hasAnyModalOpen = hasFullscreenModalOpen || isExternalOverlayOpen;

  // Delay hiding background paint layer until after the 210ms modal open transition to avoid frame-0 hitch
  const [hideBgLayer, setHideBgLayer] = useState(false);
  useEffect(() => {
    if (!hasFullscreenModalOpen) {
      setHideBgLayer(false);
      return;
    }
    const timer = setTimeout(() => setHideBgLayer(true), 230);
    return () => clearTimeout(timer);
  }, [hasFullscreenModalOpen]);

  // Pause marquee automatically when scrolled out of view to keep scrolling 120fps
  useEffect(() => {
    const el = marqueeRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setMarqueeInView(entry.isIntersecting),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const landscapeVideos = useMemo(
    () => CREATIVE_VIDEOS.filter((v) => v.orientation !== 'vertical'),
    []
  );
  const verticalVideos = useMemo(
    () => CREATIVE_VIDEOS.filter((v) => v.orientation === 'vertical'),
    []
  );

  const visibleProjects = useMemo(() => {
    if (selectedCategory === 'all') return CREATIVE_PROJECTS;
    return CREATIVE_PROJECTS.filter((p) =>
      p.categories.includes(selectedCategory)
    );
  }, [selectedCategory]);

  const otherImageAssets = useMemo(
    () =>
      OTHER_CREATIVE_PROJECTS.filter((item) => item.type !== 'pdf').map(
        (item) => ({
          ...item,
          chapterTitle: `${item.orgBadge} // ${item.category}`,
        })
      ),
    []
  );

  const activeProjectIndex = visibleProjects.findIndex(
    (p) => p.id === activeProjectId
  );
  const activeProject =
    activeProjectIndex >= 0 ? visibleProjects[activeProjectIndex] : null;

  const handleNavigateProject = useCallback(
    (delta) => {
      if (visibleProjects.length <= 1) return;
      setActiveProjectId((prevId) => {
        const idx = visibleProjects.findIndex((p) => p.id === prevId);
        if (idx === -1) return visibleProjects[0]?.id ?? null;
        return visibleProjects[
          (idx + delta + visibleProjects.length) % visibleProjects.length
        ].id;
      });
    },
    [visibleProjects]
  );

  const navigateOtherLightbox = useCallback(
    (delta) => {
      setOtherLightboxIndex((prev) => {
        if (prev === null || otherImageAssets.length <= 1) return prev;
        return (prev + delta + otherImageAssets.length) % otherImageAssets.length;
      });
    },
    [otherImageAssets.length]
  );

  useEffect(() => {
    if (!activeProject) return;
    portfolioTracker.startItemTimer('project', {
      targetId: activeProject.id,
      targetLabel: activeProject.title,
      openEvent: 'project_open',
      closeEvent: 'project_close',
    });
    return () => {
      portfolioTracker.endItemTimer('project');
    };
  }, [activeProject?.id]);

  const activeVideoItem =
    activeVideoIndex !== null ? CREATIVE_VIDEOS[activeVideoIndex] || null : null;

  useEffect(() => {
    if (!activeVideoItem) return;
    portfolioTracker.startItemTimer('video', {
      targetId: activeVideoItem.id,
      targetLabel: activeVideoItem.title,
      openEvent: 'video_play',
      closeEvent: 'video_close',
    });
    return () => {
      portfolioTracker.endItemTimer('video');
    };
  }, [activeVideoItem?.id]);

  const activeOtherAsset =
    otherLightboxIndex !== null
      ? otherImageAssets[otherLightboxIndex] || null
      : null;

  useEffect(() => {
    if (!activeOtherAsset) return;
    portfolioTracker.startItemTimer('other_project', {
      targetId: activeOtherAsset.id,
      targetLabel: activeOtherAsset.title,
      openEvent: 'other_project_open',
      closeEvent: 'other_project_close',
    });
    return () => {
      portfolioTracker.endItemTimer('other_project');
    };
  }, [activeOtherAsset?.id]);

  const openVideoById = useCallback((id) => {
    const idx = CREATIVE_VIDEOS.findIndex((v) => v.id === id);
    if (idx >= 0) {
      setActiveVideoIndex(idx);
    }
  }, []);

  const navigateCreativeVideo = useCallback((delta) => {
    setActiveVideoIndex((prev) => {
      if (prev === null || CREATIVE_VIDEOS.length <= 1) return prev;
      return (prev + delta + CREATIVE_VIDEOS.length) % CREATIVE_VIDEOS.length;
    });
  }, []);

  const totalCuratedAssets = useMemo(
    () =>
      CREATIVE_PROJECTS.reduce(
        (sum, p) =>
          sum + p.chapters.reduce((cSum, ch) => cSum + ch.assets.length, 0),
        0
      ) + OTHER_CREATIVE_PROJECTS.length,
    []
  );

  const scrollCreative = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Stagger cover preloading during browser idle so initial entry stays silky smooth on weak devices
  useEffect(() => {
    const urls = [
      ...CREATIVE_PROJECTS.map((p) => p.coverSrc),
      ...OTHER_CREATIVE_PROJECTS.filter((i) => i.type !== 'pdf').map((i) => i.src),
    ].filter(Boolean);
    let idx = 0;
    let cancelled = false;
    const step = () => {
      if (cancelled || idx >= urls.length) return;
      preloadImageUrl(urls[idx]);
      idx += 1;
      if (idx < urls.length) {
        scheduleIdleWork(step, 700);
      }
    };
    scheduleIdleWork(step, 400);
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      id="creative-top"
      className="relative min-h-screen bg-[#0E1017] creative-grid-bg text-[#FAF8F5] selection:bg-[#FFD147] selection:text-[#11131C] overflow-x-clip flex flex-col justify-between"
    >
      <div
        className={`animate-mode-in flex-1 flex flex-col justify-between ${
          hideBgLayer
            ? 'app-bg-frozen app-bg-hidden'
            : hasAnyModalOpen
            ? 'app-bg-frozen'
            : ''
        }`}
      >
      {/* Lightweight Cohesive Ambient Studio Glows clipped cleanly so bottom glow NEVER adds extra page space */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-40 right-[-10%] w-[720px] h-[720px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,94,58,0.16) 0%, rgba(255,209,71,0.07) 40%, transparent 70%)',
          }}
        />
        <div
          className="absolute top-[46%] left-[-14%] w-[640px] h-[640px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.1) 0%, rgba(167,139,250,0.05) 42%, transparent 70%)',
          }}
        />
        <div
          className="absolute bottom-[-180px] right-[-10%] w-[660px] h-[660px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,209,71,0.11) 0%, rgba(255,94,58,0.05) 40%, transparent 70%)',
          }}
        />
      </div>

      {/* FLOATING CREATIVE STUDIO NAVBAR (solid translucent surface — zero GPU blur scroll lag) */}
      <header className="sticky top-4 z-40 px-4 flex justify-center pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center justify-between gap-2.5 sm:gap-6 px-3 sm:px-4 py-2 rounded-full bg-[#151824]/96 border border-[#FAF8F5]/14 shadow-[0_12px_32px_rgba(0,0,0,0.45)] max-w-full">
          <button
            type="button"
            onClick={() => scrollCreative('creative-top')}
            className="flex items-center gap-2 pl-1 shrink-0 cursor-pointer"
          >
            <BrandLogo mode="creative" />
            <span className="font-mono-tech text-[11px] font-semibold tracking-wide text-[#FAF8F5] hidden sm:inline">
              {DESIGN_PROFILE.studioTag}
            </span>
          </button>

          <nav className="flex items-center gap-3 sm:gap-5 font-mono-tech text-[11px] sm:text-xs text-[#CBD0E0]">
            <button
              type="button"
              onClick={() => scrollCreative('creative-works')}
              className="hover:text-[#FFD147] transition-colors cursor-pointer"
            >
              Works
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-videos')}
              className="hover:text-[#FFD147] transition-colors cursor-pointer"
            >
              Videos
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-other')}
              className="hover:text-[#FFD147] transition-colors cursor-pointer hidden sm:inline"
            >
              Other
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-craft')}
              className="hover:text-[#FFD147] transition-colors cursor-pointer hidden md:inline"
            >
              Craft
            </button>
            <button
              type="button"
              onClick={() => scrollCreative('creative-contact')}
              className="hover:text-[#FFD147] transition-colors cursor-pointer"
            >
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="relative group/switch">
              <a
                href="/business"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  if (!isSwitching) onSwitchMode(e);
                }}
                title="Switch back to Business Minimal Resume (/business)"
                className={`switch-sheen group relative overflow-hidden inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#FFD147] hover:bg-[#FFE074] active:scale-[0.96] text-[#11131C] font-mono-tech text-[11px] sm:text-xs font-bold tracking-wider shadow-[0_6px_20px_rgba(255,209,71,0.3)] transition-colors cursor-pointer ${
                  isSwitching ? 'pointer-events-none opacity-75' : ''
                }`}
              >
                <Zap className="w-3.5 h-3.5 fill-current transition-transform duration-200 group-hover:rotate-12" />
                <span>SWITCH</span>
              </a>

              <SwitchHintBubble
                text="Click here to switch to my resume!"
                mode="creative"
                hidden={isSwitching || hasAnyModalOpen}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full">
        {/* ====================================================================
            1. EDITORIAL CREATIVE HERO (ENERGETIC, FUN, HIGH-CONTRAST)
        ==================================================================== */}
        <section id="creative-hero" className="pt-10 sm:pt-20 pb-10 sm:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#161924] border border-[#FF5E3A]/35 font-mono-tech text-[11px] tracking-wide text-[#FAF8F5]">
              <span className="w-2 h-2 rounded-full bg-[#FF5E3A]" />
              <span>Design &amp; Visual Archive · 2024–2026</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#161924] border border-[#FAF8F5]/10 font-mono-tech text-[11px] text-[#CBD0E0]">
              <Layers className="w-3.5 h-3.5 text-[#FFD147]" />
              <span>
                {CREATIVE_PROJECTS.length} projects · {CREATIVE_VIDEOS.length}{' '}
                videos · {totalCuratedAssets} items
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <div className="lg:col-span-8 min-w-0">
              <h1 className="font-syne text-3xl sm:text-5xl lg:text-[54px] xl:text-[62px] font-extrabold tracking-tight leading-[1.1] text-balance">
                <span className="block text-[#FAF8F5]">
                  {DESIGN_PROFILE.philosophyLine1}
                </span>
                <span className="block studio-pop-gradient pb-2 pr-1">
                  {DESIGN_PROFILE.philosophyLine2}
                </span>
              </h1>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollCreative('creative-works')}
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#FF5E3A] to-[#FF8E42] hover:brightness-105 text-[#11131C] font-mono-tech text-xs font-bold tracking-wide shadow-[0_10px_26px_rgba(255,94,58,0.28)] transition-[transform,filter] active:scale-[0.97] cursor-pointer"
                >
                  <span>Explore selected works</span>
                  <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollCreative('creative-videos')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#161924] hover:bg-[#1E2232] border border-[#FAF8F5]/18 text-[#FAF8F5] font-mono-tech text-xs font-semibold tracking-wide transition-colors cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5 text-[#FFD147]" />
                  <span>Watch videos</span>
                </button>
              </div>
            </div>

            <aside className="lg:col-span-4 relative overflow-hidden rounded-[26px] bg-[#161924] border border-[#FAF8F5]/12 p-5 sm:p-6 space-y-4">
              {/* Playful 3-color studio top ribbon */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FFD147] via-[#FF5E3A] to-[#38BDF8]"
              />

              <div className="flex items-center justify-between pt-1">
                <span className="font-mono-tech text-[11px] font-bold tracking-wide text-[#FFD147]">
                  They call me Nam Hoang
                </span>
                <span className="w-7 h-7 rounded-full bg-[#FF5E3A]/15 text-[#FF7A45] flex items-center justify-center">
                  <Flame className="w-3.5 h-3.5" />
                </span>
              </div>

              <p className="text-xs sm:text-[13.5px] text-[#CBD0E0] leading-relaxed">
                {DESIGN_PROFILE.about}
              </p>

              <div className="pt-3 border-t border-[#FAF8F5]/10 flex flex-wrap gap-1.5">
                {DESIGN_PROFILE.attitudes.map((trait, tIdx) => {
                  const pillTones = [
                    'bg-[#FF5E3A]/15 text-[#FFA089] border-[#FF5E3A]/30',
                    'bg-[#FFD147]/15 text-[#FFE27A] border-[#FFD147]/30',
                    'bg-[#38BDF8]/15 text-[#7DD3FC] border-[#38BDF8]/30',
                  ];
                  return (
                    <span
                      key={trait}
                      className={`px-2.5 py-1 rounded-full border font-mono-tech text-[10.5px] font-semibold ${
                        pillTones[tIdx % pillTones.length]
                      }`}
                    >
                      {trait}
                    </span>
                  );
                })}
              </div>
            </aside>
          </div>
        </section>
      </main>

      {/* ENERGETIC SUNNY POP MARQUEE RIBBON (auto-pauses offscreen or when any modal is open) */}
      <div
        ref={marqueeRef}
        className="relative z-10 my-3 bg-[#FFD147] text-[#11131C] py-3 overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.28)]"
      >
        <div
          className={`animate-marquee ${
            hasAnyModalOpen || !marqueeInView ? 'marquee-paused' : ''
          }`}
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8">
              {CREATIVE_DISCIPLINES.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-8 font-syne text-sm sm:text-base font-extrabold tracking-wide whitespace-nowrap text-[#11131C]"
                >
                  <span>{item}</span>
                  <span className="text-[#FF5E3A]">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full">
        {/* ====================================================================
            2. CURATED DESIGN CASE STUDIES (CONSISTENT 2-COL 16:9 FULL-BLEED)
        ==================================================================== */}
        <section
          id="creative-works"
          className="pt-14 sm:pt-20 pb-16 scroll-mt-24 space-y-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 mb-2.5">
                <span className="px-2 py-0.5 rounded-full bg-[#FF5E3A]/18 border border-[#FF5E3A]/35 font-mono-tech text-[10.5px] font-bold text-[#FFA089]">
                  01
                </span>
                <span className="font-mono-tech text-xs tracking-wide text-[#CBD0E0]">
                  Selected case studies
                </span>
              </div>
              <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FAF8F5]">
                Featured Works
              </h2>
            </div>

            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 -mx-1 px-1 pb-1 sm:pb-0">
              {DESIGN_FILTER_CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      if (cat.id !== 'all') {
                        portfolioTracker.trackEvent('category_filter', {
                          targetId: cat.id,
                          targetLabel: cat.label,
                        });
                      }
                    }}
                    className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-full font-mono-tech text-[11px] font-semibold tracking-wide transition-colors active:scale-[0.97] cursor-pointer ${
                      isActive
                        ? 'bg-[#FFD147] text-[#11131C] shadow-[0_6px_18px_rgba(255,209,71,0.28)]'
                        : 'bg-[#161924] hover:bg-[#1E2232] text-[#CBD0E0] border border-[#FAF8F5]/12'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Uniform 2-Column Grid with Identical 16:9 Full-Bleed Preview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {visibleProjects.map((project, idx) => {
              const allProjectAssets = project.chapters.flatMap(
                (ch) => ch.assets
              );
              const pdfCount = allProjectAssets.filter(
                (a) => a.type === 'pdf'
              ).length;
              const videoCount = allProjectAssets.filter(
                (a) => a.type === 'video'
              ).length;
              const imgCount = allProjectAssets.length - pdfCount - videoCount;
              const badgeParts = [];
              if (imgCount > 0) {
                badgeParts.push(
                  `${imgCount} ${imgCount > 1 ? 'visuals' : 'visual'}`
                );
              }
              if (pdfCount > 0) {
                badgeParts.push(`${pdfCount} ${pdfCount > 1 ? 'decks' : 'deck'}`);
              }
              if (videoCount > 0) {
                badgeParts.push(
                  `${videoCount} ${videoCount > 1 ? 'videos' : 'video'}`
                );
              }
              const assetBadgeText =
                badgeParts.length > 1
                  ? badgeParts.join(' · ')
                  : `${allProjectAssets.length} items`;
              const gridSpan =
                visibleProjects.length === 1
                  ? 'md:col-span-12'
                  : 'md:col-span-6';

              return (
                <article
                  key={project.id}
                  role="button"
                  tabIndex={0}
                  onMouseEnter={() => scheduleProjectPreload(project)}
                  onMouseLeave={() => {
                    if (preloadTimerRef.current) {
                      clearTimeout(preloadTimerRef.current);
                      preloadTimerRef.current = null;
                    }
                  }}
                  {...createHapticTouchProps(
                    () => ({
                      theme: 'dark',
                      eyebrow: `${project.client} · ${project.year}`,
                      title: project.title,
                      subtitle: project.subtitle,
                      badge: `Case ${project.number}`,
                      metaRight: assetBadgeText,
                      image: project.coverSrc,
                      description: project.conceptNote || project.summary,
                      tags: project.deliverables,
                      palette: project.palette,
                      accent: project.accent,
                      accentSecondary: project.accentSecondary,
                      actions: [
                        {
                          label: 'Open Case Study',
                          onAction: () => setActiveProjectId(project.id),
                        },
                      ],
                    }),
                    {
                      onClick: () => {
                        setActiveProjectId(project.id);
                      },
                    }
                  )}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveProjectId(project.id);
                    }
                  }}
                  className={`${gridSpan} perf-card haptic-target group relative rounded-[26px] bg-[#161924] border border-[#FAF8F5]/[0.09] hover:border-[#FF7A45]/50 overflow-hidden flex flex-col justify-between transition-[transform,border-color] duration-200 hover:-translate-y-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFD147]`}
                >
                  {/* Uniform 16:9 Full-Bleed Cover Pedestal */}
                  <div className="design-shine-surface relative aspect-[16/9] w-full overflow-hidden bg-[#10131C]">
                    <div className="w-full h-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
                      <DesignAssetImage
                        src={project.coverSrc}
                        alt={project.coverLabel}
                        projectId={project.id}
                        accent={project.accent}
                        accentSecondary={project.accentSecondary}
                        fit="cover"
                        bg={project.coverBg}
                        imgClassName={project.coverImgClass || ''}
                        eager={idx < 2}
                        priority={idx < 2}
                      />
                    </div>

                    <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5">
                      <span
                        className="px-2.5 py-1 rounded-full font-mono-tech text-[11px] font-bold text-[#11131C]"
                        style={{ backgroundColor: project.accentSecondary }}
                      >
                        {formatIndex(idx)}
                      </span>
                      {project.orgBadge && (
                        <span className="px-2.5 py-1 rounded-full bg-[#11131C]/86 border border-white/15 font-mono-tech text-[10px] font-semibold text-[#FAF8F5]">
                          {project.orgBadge}
                        </span>
                      )}
                      <span className="px-2.5 py-1 rounded-full bg-[#11131C]/86 border border-white/15 font-mono-tech text-[10px] text-[#E2E6F3]">
                        {assetBadgeText}
                      </span>
                    </div>

                    <div className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#11131C]/86 border border-white/20 font-mono-tech text-[11px] font-semibold text-[#FAF8F5] transition-colors duration-200 group-hover:bg-[#FFD147] group-hover:text-[#11131C] group-hover:border-[#FFD147]">
                      <span>Details</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Card Details (High-Contrast Readable Hierarchy) */}
                  <div className="p-6 flex flex-col justify-between gap-4 flex-1">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] text-[#949BB2] mb-2">
                        <span className="truncate">{project.role}</span>
                        <span className="shrink-0 text-[#FFD147]/90 font-semibold">
                          {project.year}
                        </span>
                      </div>

                      <h3 className="font-syne text-xl sm:text-2xl font-extrabold tracking-tight text-[#FAF8F5] group-hover:text-[#FFD147] transition-colors text-balance">
                        {project.title}
                      </h3>

                      <p className="text-xs font-medium text-[#A9B0C6] mt-0.5 text-balance">
                        {project.subtitle}
                      </p>

                      <p className="mt-3 text-xs sm:text-sm text-[#CBD0E0] leading-relaxed line-clamp-2 text-pretty">
                        {project.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#FAF8F5]/[0.08] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {project.deliverables.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-full bg-[#FAF8F5]/[0.07] text-[10.5px] font-mono-tech text-[#DDE2F0]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center -space-x-1">
                        {project.palette.slice(0, 4).map((hex) => (
                          <span
                            key={hex}
                            title={hex}
                            className="w-4 h-4 rounded-full border border-[#161924]"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ====================================================================
            2A. MOTION & VIDEO PRODUCTION (YOUTUBE ZERO-LAG CINEMA SHOWCASE)
        ==================================================================== */}
        <section
          id="creative-videos"
          className="py-10 sm:py-14 scroll-mt-24 space-y-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 mb-2.5">
                <span className="px-2 py-0.5 rounded-full bg-[#38BDF8]/18 border border-[#38BDF8]/35 font-mono-tech text-[10.5px] font-bold text-[#7DD3FC]">
                  02
                </span>
                <span className="font-mono-tech text-xs tracking-wide text-[#CBD0E0]">
                  Event recaps &amp; stage screenings
                </span>
              </div>
              <h2 className="font-syne text-2xl sm:text-4xl font-extrabold tracking-tight text-[#FAF8F5]">
                Video Production
              </h2>
            </div>

            <span className="font-mono-tech text-[11px] text-[#949BB2]">
              {CREATIVE_VIDEOS.length}{' '}
              {CREATIVE_VIDEOS.length > 1 ? 'videos' : 'video'} · Click to watch
            </span>
          </div>

          {/* 16:9 Widescreen Videos & Event Recaps */}
          {landscapeVideos.length > 0 && (
            <div
              className={`grid grid-cols-1 ${
                landscapeVideos.length > 1 ? 'md:grid-cols-2' : ''
              } gap-6`}
            >
              {landscapeVideos.map((video, idx) => (
                <DesignVideoCard
                  key={video.id}
                  video={video}
                  indexLabel={formatIndex(idx)}
                  onPlay={() => openVideoById(video.id)}
                  onCopyLink={onCopy}
                />
              ))}
            </div>
          )}

          {/* 9:16 Vertical Shorts & Reels (Renders automatically when vertical clips are added) */}
          {verticalVideos.length > 0 && (
            <div className="space-y-4 pt-2">
              <p className="font-mono-tech text-[11px] tracking-wide text-[#949BB2]">
                Short-form &amp; vertical reels (9:16)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {verticalVideos.map((video, idx) => (
                  <DesignVideoCard
                    key={video.id}
                    video={video}
                    indexLabel={formatIndex(landscapeVideos.length + idx)}
                    onPlay={() => openVideoById(video.id)}
                    onCopyLink={onCopy}
                    compact
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ====================================================================
            2B. OTHER PROJECTS (UNCROPPED FULL IMAGE + 1 SHORT LINE)
        ==================================================================== */}
        <section
          id="creative-other"
          className="py-10 sm:py-14 scroll-mt-24 space-y-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 mb-2.5">
                <span className="px-2 py-0.5 rounded-full bg-[#34D399]/18 border border-[#34D399]/35 font-mono-tech text-[10.5px] font-bold text-[#6EE7B7]">
                  03
                </span>
                <span className="font-mono-tech text-xs tracking-wide text-[#CBD0E0]">
                  Standalone pieces
                </span>
              </div>
              <h2 className="font-syne text-2xl sm:text-4xl font-extrabold tracking-tight text-[#FAF8F5]">
                Other Projects
              </h2>
            </div>

            <span className="font-mono-tech text-[11px] text-[#949BB2]">
              Click any piece to view
            </span>
          </div>

          <div
            className={`grid grid-cols-1 ${
              OTHER_CREATIVE_PROJECTS.length > 1 ? 'md:grid-cols-2' : ''
            } gap-6`}
          >
            {OTHER_CREATIVE_PROJECTS.map((item) => {
              const handleOpenOther = () => {
                if (item.type === 'pdf') {
                  portfolioTracker.trackEvent('other_project_open', {
                    targetId: item.id,
                    targetLabel: item.title,
                  });
                  setOtherPdfState({ asset: item, initialPage: 1 });
                } else {
                  const imgIdx = otherImageAssets.findIndex(
                    (a) => a.id === item.id
                  );
                  if (imgIdx >= 0) setOtherLightboxIndex(imgIdx);
                }
              };

              return (
                <figure
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  {...createHapticTouchProps(
                    () => ({
                      theme: 'dark',
                      eyebrow: `${item.orgBadge} · ${item.category}`,
                      title: item.title,
                      badge: item.year || 'Standalone',
                      image: item.src,
                      imageFit: 'contain',
                      description: item.caption || item.oneLiner,
                      accent: item.accent,
                      accentSecondary: item.accentSecondary,
                      actions: [
                        {
                          label: item.type === 'pdf' ? 'Open PDF' : 'View Fullscreen',
                          icon: 'zoom',
                          onAction: handleOpenOther,
                        },
                      ],
                    }),
                    { onClick: handleOpenOther }
                  )}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenOther();
                    }
                  }}
                  className="perf-card haptic-target group relative rounded-[24px] bg-[#161924] border border-[#FAF8F5]/[0.09] hover:border-[#34D399]/45 overflow-hidden transition-[transform,border-color] duration-200 hover:-translate-y-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFD147]"
                >
                  {/* Full Uncropped Natural Aspect Image */}
                  <div className="design-shine-surface relative w-full overflow-hidden bg-[#10131C]">
                    <div className="w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]">
                      <DesignAssetImage
                        src={item.src}
                        alt={item.title}
                        projectId={item.id}
                        accent={item.accent}
                        accentSecondary={item.accentSecondary}
                        fit="natural"
                        bg={item.bg || '#10131C'}
                      />
                    </div>

                    <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#11131C]/86 border border-white/20 font-mono-tech text-[10px] font-semibold text-[#FAF8F5] opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <Maximize2 className="w-3 h-3" />
                      <span>{item.type === 'pdf' ? 'Open PDF' : 'View'}</span>
                    </span>
                  </div>

                  {/* Single Clean Line Caption */}
                  <figcaption className="px-5 py-3.5 border-t border-[#FAF8F5]/[0.08] bg-[#161924] flex items-center justify-between gap-4">
                    <p className="text-xs sm:text-sm text-[#E2E6F3] truncate">
                      {item.oneLiner || item.title}
                    </p>
                    <ArrowUpRight className="w-4 h-4 text-[#949BB2] group-hover:text-[#FFD147] shrink-0 transition-colors" />
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        {/* ====================================================================
            3. CREATIVE TOOLKIT & CRAFT STACK
        ==================================================================== */}
        <section id="creative-craft" className="py-12 sm:py-16 scroll-mt-24">
          <div className="rounded-[28px] bg-[#161924] border border-[#FAF8F5]/[0.09] p-6 sm:p-9 space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="w-11 h-11 rounded-2xl bg-[#A78BFA]/15 text-[#C4B5FD] flex items-center justify-center border border-[#A78BFA]/30">
                  <Palette className="w-5 h-5" />
                </span>
                <div>
                  <div className="inline-flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full bg-[#A78BFA]/18 border border-[#A78BFA]/35 font-mono-tech text-[10px] font-bold text-[#C4B5FD]">
                      04
                    </span>
                    <span className="font-mono-tech text-[11px] tracking-wide text-[#CBD0E0]">
                      Daily toolkit
                    </span>
                  </div>
                  <h3 className="font-syne text-xl sm:text-2xl font-bold tracking-tight text-[#FAF8F5]">
                    Tools of the trade
                  </h3>
                </div>
              </div>

              <p className="font-mono-tech text-[11px] text-[#949BB2]">
                Vector, photo polish, video editing, and 3D experiments
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {DESIGN_PROFILE.tools.map((tool) => (
                <div
                  key={tool.code}
                  className="rounded-2xl bg-[#1C202E] hover:bg-[#222738] border border-[#FAF8F5]/[0.08] p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-syne text-lg font-extrabold text-[#11131C] shrink-0"
                      style={{ backgroundColor: tool.accent }}
                    >
                      {tool.code}
                    </span>
                    <StarRating rating={tool.rating} accent={tool.accent} />
                  </div>

                  <div>
                    <h4 className="font-syne text-base font-bold text-[#FAF8F5]">
                      {tool.name}
                    </h4>
                    <p className="mt-1 text-xs text-[#CBD0E0] leading-relaxed">
                      {tool.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ====================================================================
            4. STUDIO CONTACT FOOTER
        ==================================================================== */}
        <footer id="creative-contact" className="pt-4 pb-8 sm:pt-6 sm:pb-12 safe-bottom scroll-mt-24">
          <div
            className="rounded-[30px] border border-[#FAF8F5]/14 p-7 sm:p-12 overflow-hidden relative bg-[#161924]"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 60% 70% at 90% 10%, rgba(255,94,58,0.16) 0%, transparent 62%), radial-gradient(ellipse 50% 60% at 10% 95%, rgba(255,209,71,0.12) 0%, transparent 60%)',
            }}
          >
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div>
                <div className="inline-flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 rounded-full bg-[#FFD147]/20 border border-[#FFD147]/40 font-mono-tech text-[10.5px] font-bold text-[#FFD147]">
                    05
                  </span>
                  <span className="font-mono-tech text-xs tracking-wide text-[#CBD0E0]">
                    Say hello
                  </span>
                </div>
                <h2 className="font-syne text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#FAF8F5]">
                  Always up for ideas that are
                  <span className="block studio-pop-gradient pb-1">
                    anything but boring.
                  </span>
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onCopy(PROFILE.contact.email, 'Email', 'creative-email')
                  }
                  className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full bg-[#FFD147] hover:bg-[#FFE074] active:scale-[0.98] text-[#11131C] font-mono-tech text-xs font-bold transition-colors cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>{PROFILE.contact.email}</span>
                  {copiedKey === 'creative-email' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 opacity-75" />
                  )}
                </button>

                <a
                  href="/business"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    if (!isSwitching) onSwitchMode(e);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#FAF8F5]/10 hover:bg-[#FAF8F5]/18 border border-[#FAF8F5]/20 text-[#FAF8F5] font-mono-tech text-xs font-bold tracking-wide transition-colors cursor-pointer"
                >
                  <span>Switch to Resume</span>
                  <ArrowRight className="w-4 h-4 text-[#FFD147]" />
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#FAF8F5]/10 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono-tech text-[11px] text-[#949BB2]">
              <span>
                &copy; {new Date().getFullYear()} {PROFILE.name} · Design Archive
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="/business"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    if (!isSwitching) onSwitchMode(e);
                  }}
                  className="hover:text-[#FAF8F5] transition-colors"
                >
                  /business
                </a>
                <span className="text-[#FAF8F5]/25">·</span>
                <button
                  type="button"
                  onClick={() =>
                    onCopy(
                      `${window.location.origin}/portfolio`,
                      'Portfolio link',
                      'copy-portfolio-url'
                    )
                  }
                  className="inline-flex items-center gap-1 text-[#FFD147] hover:underline cursor-pointer"
                >
                  <Link2 className="w-3 h-3" />
                  <span>/portfolio</span>
                </button>
              </div>
            </div>
          </div>
        </footer>
      </main>
      </div>

      <CreativeProjectModal
        project={activeProject}
        projectIndex={activeProjectIndex >= 0 ? activeProjectIndex : 0}
        totalProjects={visibleProjects.length}
        onClose={() => setActiveProjectId(null)}
        onNavigateProject={handleNavigateProject}
        onCopyColor={(hex) => onCopy(hex, `Color ${hex}`, hex)}
        onCopyLink={onCopy}
      />

      <DesignLightbox
        assets={otherImageAssets}
        currentIndex={otherLightboxIndex}
        project={{
          id: 'other-projects',
          title: 'Other Projects',
          accent: '#EE0033',
          accentSecondary: '#FDA4AF',
        }}
        onClose={() => setOtherLightboxIndex(null)}
        onNavigate={navigateOtherLightbox}
      />

      <PdfDocumentModal
        docState={otherPdfState}
        project={{
          id: 'other-projects',
          title: 'Other Projects',
          accent: '#EE0033',
          accentSecondary: '#FDA4AF',
        }}
        onClose={() => setOtherPdfState(null)}
      />

      <VideoCinemaModal
        videos={CREATIVE_VIDEOS}
        currentIndex={activeVideoIndex}
        contextLabel="Video Production"
        onClose={() => setActiveVideoIndex(null)}
        onNavigate={navigateCreativeVideo}
      />
    </div>
  );
};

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

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [modalExpId, setModalExpId] = useState(null);
  const [cvOpen, setCvOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [toast, setToast] = useState('');
  const [hapticPeek, setHapticPeek] = useState(null);

  useEffect(() => {
    const listener = (payload) => setHapticPeek(payload);
    hapticPeekListeners.add(listener);
    return () => {
      hapticPeekListeners.delete(listener);
    };
  }, []);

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
    const bg = portfolioMode === 'creative' ? '#0E1017' : '#F5F5F7';
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
  }, [portfolioMode, isAdminRoute]);

  // Preload workplace photos on initial mount for instant Business Minimal cards
  useEffect(() => {
    if (isAdminRoute) return;
    EXPERIENCES.forEach((exp) => {
      if (exp.workplaceImage) preloadImageUrl(exp.workplaceImage);
    });
  }, [isAdminRoute]);

  // Sync browser tab title & favicon (/public/logo.svg) with active mode
  useEffect(() => {
    if (isAdminRoute) return;
    document.title =
      portfolioMode === 'creative'
        ? 'Nam Hoang - Design Portfolio'
        : `${PROFILE.name} - Business Portfolio`;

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
      portfolioTracker.stop();
      return;
    }
    const pageName = portfolioMode === 'creative' ? 'portfolio' : 'business';
    portfolioTracker.setPage(pageName);
  }, [portfolioMode, isAdminRoute]);

  useEffect(() => {
    return () => {
      portfolioTracker.stop();
    };
  }, []);

  // Normalize root URL (/) to /business (preserving /admin untouched) & handle Back/Forward
  useEffect(() => {
    const cleanPath = window.location.pathname.replace(/\/+$/, '');
    if (
      !isAdminPath(window.location.pathname, window.location.hash) &&
      (cleanPath === '' ||
        (cleanPath !== '/business' && cleanPath !== '/portfolio'))
    ) {
      syncBrowserUrl(portfolioMode, 'replace');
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
        setHoveredIndex(null);
        return;
      }
      const nextMode = getModeFromPath(
        window.location.pathname,
        window.location.hash,
        window.location.search
      );
      setModalExpId(null);
      setCvOpen(false);
      setHoveredIndex(null);
      setPortfolioMode(nextMode);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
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
        portfolioTracker.trackEvent('contact_copy', {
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
        portfolioTracker.trackEvent('keyword_filter', {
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
    portfolioTracker.startItemTimer('experience', {
      targetId: modalExperience.id,
      targetLabel: `${modalExperience.company} — ${modalExperience.role}`,
      openEvent: 'experience_open',
      closeEvent: 'experience_close',
    });
    return () => {
      portfolioTracker.endItemTimer('experience');
    };
  }, [modalExperience?.id]);

  useEffect(() => {
    if (cvOpen) {
      portfolioTracker.trackEvent('resume_preview', {
        targetId: 'resume-modal',
        targetLabel: 'Resume Preview Modal',
      });
    }
  }, [cvOpen]);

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
      portfolioTracker.trackEvent('mode_switch', {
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
      setHoveredIndex(null);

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

  const hasActiveFilters = selectedTagIds.length > 0;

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
        <CreativePortfolioView
          onSwitchMode={handleSwitchMode}
          isSwitching={Boolean(switchTransition)}
          onCopy={handleCopy}
          copiedKey={copiedKey}
          isExternalOverlayOpen={cvOpen}
        />
      ) : (
        <div
          id="top"
          className="relative min-h-screen bg-[#F5F5F7] text-[#1D1D1F] selection:bg-[#4F46E5] selection:text-white overflow-x-clip flex flex-col justify-between"
        >
          <div
            className={`animate-mode-in flex-1 flex flex-col justify-between ${
              modalExperience || cvOpen ? 'app-bg-frozen' : ''
            }`}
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
                <BrandLogo mode="business" />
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
                <div className="relative group/switch">
                  <a
                    href="/portfolio"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      if (!switchTransition) handleSwitchMode(e);
                    }}
                    title="Switch to Design Portfolio (/portfolio)"
                    className={`switch-sheen group relative overflow-hidden inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#0EA5E9] hover:brightness-110 active:scale-[0.96] text-white text-[11px] sm:text-xs font-semibold tracking-wide shadow-[0_6px_18px_rgba(79,70,229,0.32)] transition-all cursor-pointer ${
                      switchTransition ? 'pointer-events-none opacity-75' : ''
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 fill-current transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
                    <span>SWITCH</span>
                  </a>

                  <SwitchHintBubble
                    text="Click here to switch to my portfolio!"
                    mode="business"
                    hidden={Boolean(switchTransition || modalExperience || cvOpen)}
                  />
                </div>

                <button
                  type="button"
                  {...createHapticTouchProps(
                    () => ({
                      theme: 'light',
                      eyebrow: 'A4 Resume Snapshot',
                      title: PROFILE.name,
                      subtitle: PROFILE.title,
                      badge: 'PDF Ready',
                      description: PROFILE.summary,
                      metrics: [
                        { value: '3.82/4.0', label: 'FTU Digital Marketing' },
                        { value: 'IELTS 8.0', label: 'English Proficiency' },
                        { value: '24.9M+', label: 'Viettel Campaign Views' },
                        { value: '6.24M+', label: 'FTU Forum Organic Views' },
                      ],
                      actions: [
                        {
                          label: 'Open Full Resume & Download PDF',
                          onAction: () => setCvOpen(true),
                        },
                        {
                          label: 'Copy Email Address',
                          icon: 'copy',
                          onAction: () =>
                            handleCopy(PROFILE.contact.email, 'Email', 'haptic-email'),
                        },
                      ],
                    }),
                    { onClick: () => setCvOpen(true) }
                  )}
                  aria-label="Preview and Download PDF Resume"
                  className="haptic-target inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.97] text-white text-xs font-medium shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-all duration-150 cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Resume</span>
                </button>
              </div>
            </div>
          </header>

          <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full">
            {/* ====================================================================
                2. MINIMAL APPLE HERO SECTION
            ==================================================================== */}
            <section id="biz-hero" className="pt-12 sm:pt-24 pb-10 sm:pb-16">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full apple-glass text-xs font-medium text-[#424245] mb-6">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{PROFILE.title}</span>
              </div>

              <h1 className="text-5xl sm:text-6xl md:text-[72px] font-bold tracking-[-0.035em] leading-[1.03] text-[#1D1D1F] max-w-4xl">
                {PROFILE.name}.
                <span className="block text-xl sm:text-2xl md:text-[26px] text-[#6E6E73] font-medium tracking-[-0.015em] leading-snug mt-3">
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
                  <span className="lg:hidden">Tap to open · Press &amp; hold to preview</span>
                  <span className="hidden lg:inline">
                    Hover a card to preview · Click for full 3-part breakdown
                  </span>
                </p>
              </div>

              {/* HIGHLIGHTED COMPETENCY KEYWORDS */}
              <div className="rounded-[26px] apple-glass-card p-5 sm:p-6 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#424245]">
                      Highlighted Keywords
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-black/[0.05] text-[11px] font-mono-tech text-[#515154]">
                      {filteredExperiences.length} / {EXPERIENCES.length} roles
                    </span>
                  </div>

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
                </div>

                {/* Highlighted Selectable Competency Keyword Pills */}
                <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 -mx-1 px-1 pb-0.5 sm:pb-0">
                  {COMPETENCY_TAGS.map((tag) => {
                    const isSelected = selectedTagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleSelectTag(tag.id)}
                        className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium transition-all active:scale-[0.98] cursor-pointer ${
                          isSelected
                            ? 'bg-[#4F46E5] text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)]'
                            : 'bg-indigo-50/70 hover:bg-indigo-50 text-[#1D1D1F] border border-indigo-200/70'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-white' : 'bg-[#4F46E5]'
                          }`}
                        />
                        <span>{tag.label}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono-tech ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-white/90 text-[#4F46E5]'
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
                      onClick={() => setSelectedTagIds([])}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>

              {/* DYNAMIC HOVER-EXPANDING EXPERIENCE CARDS (AUTO RE-NUMBERED 01, 02...) */}
              {filteredExperiences.length > 0 ? (
                <div className="flex flex-col lg:flex-row gap-4 sm:gap-5 items-stretch">
                  {filteredExperiences.map((exp, idx) => {
                    const matchedTags = COMPETENCY_TAGS.filter(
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
                    No role matches all selected keywords simultaneously.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedTagIds([])}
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
                    {...createHapticTouchProps(() => ({
                      theme: 'light',
                      eyebrow: 'Education',
                      title: edu.school,
                      subtitle: edu.degree,
                      badge: edu.period,
                      description: edu.note,
                      metrics: [
                        { value: edu.scoreValue, label: edu.scoreLabel },
                        { value: edu.period.split('–')[0].trim(), label: 'Started' },
                      ],
                      actions: [
                        {
                          label: 'Open Full Resume PDF',
                          onAction: () => setCvOpen(true),
                        },
                      ],
                    }))}
                    className="haptic-target md:col-span-5 rounded-[26px] apple-glass-card p-6 flex flex-col justify-between gap-4"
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

                <div
                  {...createHapticTouchProps(() => ({
                    theme: 'dark',
                    eyebrow: 'Verified Credential',
                    title: 'IELTS Academic 8.0',
                    subtitle: 'English Proficiency',
                    badge: 'Band 8.0',
                    description:
                      'Fluent professional communication for bilingual employer branding, campaign copywriting, and cross-functional presentations.',
                    actions: [
                      {
                        label: 'Open Full Resume PDF',
                        onAction: () => setCvOpen(true),
                      },
                    ],
                  }))}
                  className="haptic-target md:col-span-2 rounded-[26px] bg-[#161619] text-white p-6 flex flex-col justify-between gap-4 shadow-[0_14px_34px_rgba(15,23,42,0.16)]"
                >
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
                5. CLEAN CONTACT FOOTER
            ==================================================================== */}
            <footer id="contact" className="pt-6 pb-10 sm:pt-8 sm:pb-16 safe-bottom scroll-mt-24">
              <div className="rounded-[30px] apple-glass-card p-6 sm:p-10">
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
                      {...createHapticTouchProps(
                        () => ({
                          theme: 'light',
                          eyebrow: 'Direct Contact',
                          title: PROFILE.contact.email,
                          subtitle: PROFILE.name,
                          badge: 'Email',
                          description: `Based in ${PROFILE.contact.address}. Tap below to copy or open your mail app.`,
                          actions: [
                            {
                              label: 'Copy Email Address',
                              icon: 'copy',
                              onAction: () =>
                                handleCopy(PROFILE.contact.email, 'Email', 'email'),
                            },
                            {
                              label: 'Compose Email',
                              onAction: () => {
                                window.location.href = `mailto:${PROFILE.contact.email}`;
                              },
                            },
                          ],
                        }),
                        {
                          onClick: () =>
                            handleCopy(PROFILE.contact.email, 'Email', 'email'),
                        }
                      )}
                      className="haptic-target inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-[#1D1D1F] hover:bg-[#333336] active:scale-[0.98] text-white text-xs sm:text-sm font-medium transition-all cursor-pointer"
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
                      {...createHapticTouchProps(
                        () => ({
                          theme: 'light',
                          eyebrow: 'Direct Contact',
                          title: PROFILE.contact.phone,
                          subtitle: PROFILE.name,
                          badge: 'Phone / Zalo',
                          description: `Tap below to copy phone number or call directly.`,
                          actions: [
                            {
                              label: 'Copy Phone Number',
                              icon: 'copy',
                              onAction: () =>
                                handleCopy(PROFILE.contact.phone, 'Phone', 'phone'),
                            },
                            {
                              label: 'Call Now',
                              onAction: () => {
                                window.location.href = 'tel:+84963276885';
                              },
                            },
                          ],
                        }),
                        {
                          onClick: () =>
                            handleCopy(PROFILE.contact.phone, 'Phone', 'phone'),
                        }
                      )}
                      className="haptic-target inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-white hover:bg-[#FAFAFC] active:scale-[0.98] border border-black/[0.09] text-[#1D1D1F] text-xs sm:text-sm font-medium transition-all cursor-pointer"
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
                  <div className="flex items-center gap-3 font-mono-tech text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `${window.location.origin}/business`,
                          'Business link',
                          'copy-business-url'
                        )
                      }
                      className="inline-flex items-center gap-1 text-[#4F46E5] hover:underline cursor-pointer"
                    >
                      <Link2 className="w-3 h-3" />
                      <span>/business</span>
                    </button>
                    <span>·</span>
                    <a
                      href="/portfolio"
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
                          return;
                        e.preventDefault();
                        if (!switchTransition) handleSwitchMode(e);
                      }}
                      className="hover:text-[#1D1D1F] transition-colors"
                    >
                      /portfolio
                    </a>
                  </div>
                </div>
              </div>
            </footer>
          </main>
          </div>
        </div>
      )}

      {/* Case Study Sheet Modal (Outside animated wrapper so fixed stays viewport-centered) */}
      <CaseStudyModal
        experience={modalExperience}
        currentIndex={modalIndex >= 0 ? modalIndex : 0}
        total={activeModalList.length}
        onClose={() => setModalExpId(null)}
        onNavigate={handleModalNavigate}
      />

      {/* Printable Resume Modal (Shared across both modes) */}
      <ResumePreviewModal
        isOpen={cvOpen}
        onClose={() => setCvOpen(false)}
        tags={COMPETENCY_TAGS}
        onNotify={(msg) => showToast(msg, 2400)}
      />

      {/* Copy Toast Feedback (Shared across both modes) */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[60] px-4 py-2.5 rounded-full bg-[#1D1D1F] border border-white/15 text-white text-xs font-medium shadow-lg flex items-center gap-2 animate-toast">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* iPhone Haptic Touch Long-Press Peek & Pop Overlay (Shared across both modes) */}
      <HapticPeekModal
        peek={hapticPeek}
        onClose={() => setHapticPeek(null)}
      />

      {/* Fullscreen Kinetic Radial Portal Transition Overlay */}
      <SwitchPortalOverlay transition={switchTransition} />
    </>
  );
}